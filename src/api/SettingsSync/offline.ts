/*
 * Vencord, a Discord client mod
 * Copyright (c) 2025 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Bycord: baseado na versão do Equicord. Lê backups do Vencord, do Equicord e do Bycord (completos ou só
// de uma parte), JUNTA com as configurações atuais em vez de trocar tudo (o que não está no arquivo, como as
// opções do próprio Bycord, fica como está) e também leva os dados que os plugins guardam (DataStore).

import * as DataStore from "@api/DataStore";
import { plugins } from "@api/PluginManager";
import { PlainSettings } from "@api/Settings";
import { t } from "@bycord/i18n";
import { Logger } from "@utils/Logger";
import { chooseFile, saveFile } from "@utils/web";
import { moment, showToast } from "@webpack/common";

export type BackupType = "all" | "plugins" | "css" | "datastore";

/** O que entrou numa importação (para o aviso na tela). */
export interface ImportResult {
    /** Se as configurações vieram no arquivo. */
    settings: boolean;
    /** Plugins ligados no backup que existem no Bycord. */
    plugins: number;
    missingPlugins: string[];
    quickCss: boolean;
    dataStore: number;
}

const toastFailure = (err: any) =>
    showToast({ text: t("vc.backup.importFailed", { error: String(err instanceof Error ? err.message : err) }), variant: "critical" });

function toastSuccess(r: ImportResult) {
    const parts: string[] = [];
    if (r.plugins) parts.push(t("vc.backup.partPlugins", { count: r.plugins }));
    else if (r.settings) parts.push(t("vc.backup.partSettings"));
    if (r.quickCss) parts.push(t("vc.backup.partCss"));
    if (r.dataStore) parts.push(t("vc.backup.partData", { count: r.dataStore }));
    let text = t("vc.backup.imported", { parts: parts.join(", ") });
    if (r.missingPlugins.length) text += " " + t("vc.backup.missing", { count: r.missingPlugins.length });
    showToast({ text, variant: "success" });
}

const logger = new Logger("SettingsSync:Offline", "#39b7e0");

function deepMerge<T extends object>(target: T, source: T): T {
    for (const key in source) {
        const sourceVal = source[key];

        if (sourceVal !== null && typeof sourceVal === "object" && !Array.isArray(sourceVal)) {
            if (target[key] === null || target[key] === undefined || typeof target[key] !== "object" || Array.isArray(target[key])) {
                target[key] = {} as any;
            }
            deepMerge(target[key] as object, sourceVal as object);
        } else {
            target[key] = sourceVal;
        }
    }
    return target;
}

function isSafeObject(obj: any) {
    if (obj == null || typeof obj !== "object") return true;

    for (const key in obj) {
        if (["__proto__", "constructor", "prototype"].includes(key)) {
            return false;
        }
        if (!isSafeObject(obj[key])) {
            return false;
        }
    }

    return true;
}

/**
 * Importa um backup. Com `type` "all" (padrão), traz toda parte que estiver no arquivo; com outro tipo, só aquela.
 * Mesma assinatura do Equicord; `cloud` só relaxa a exigência das configurações (usado pela nuvem).
 */
export async function importSettings(data: string, type: BackupType = "all", cloud = false): Promise<ImportResult> {
    try {
        var parsed = JSON.parse(data);
    } catch (err) {
        throw new Error(t("vc.backup.notJson"));
    }

    if (parsed == null || typeof parsed !== "object" || Array.isArray(parsed) || !isSafeObject(parsed))
        throw new Error(t("vc.backup.invalid"));

    const wants = (part: BackupType) => type === "all" || type === part;
    const settings = wants("plugins") && parsed.settings && typeof parsed.settings === "object" ? parsed.settings : undefined;
    const quickCss = wants("css") && typeof parsed.quickCss === "string" ? parsed.quickCss as string : undefined;
    const dataStore = wants("datastore") && Array.isArray(parsed.dataStore) ? parsed.dataStore as [IDBValidKey, unknown][] : undefined;

    if (!settings && quickCss === undefined && !dataStore) {
        if (cloud && type === "all") return { settings: false, plugins: 0, missingPlugins: [], quickCss: false, dataStore: 0 };
        throw new Error(type === "all" ? t("vc.backup.invalid") : t("vc.backup.partMissing"));
    }

    const result: ImportResult = { settings: false, plugins: 0, missingPlugins: [], quickCss: false, dataStore: 0 };

    if (settings) {
        deepMerge(PlainSettings, settings);
        await VencordNative.settings.set(PlainSettings);
        const enabled = Object.keys(settings.plugins ?? {}).filter(n => settings.plugins[n]?.enabled);
        result.settings = true;
        result.plugins = enabled.filter(n => plugins[n]).length;
        result.missingPlugins = enabled.filter(n => !plugins[n]);
        if (result.missingPlugins.length) logger.info("Plugins ligados no backup que o Bycord não tem:", result.missingPlugins.join(", "));
    }
    if (quickCss !== undefined) {
        await VencordNative.quickCss.set(quickCss);
        result.quickCss = true;
    }
    if (dataStore) {
        const entries = dataStore.filter(e => Array.isArray(e) && e.length === 2);
        await DataStore.setMany(entries);
        result.dataStore = entries.length;
    }

    return result;
}

async function readDataStore(): Promise<[IDBValidKey, unknown][]> {
    const keys = await DataStore.keys<IDBValidKey>();
    const entries = await Promise.all(keys.map(async (key): Promise<[IDBValidKey, unknown] | undefined> => {
        try {
            return [key, await DataStore.get<unknown>(key)];
        } catch (error) {
            logger.warn(`Skipping unreadable DataStore record ${String(key)}:`, error);
            return undefined;
        }
    }));
    return entries.filter((e): e is [IDBValidKey, unknown] => e !== undefined);
}

/**
 * Gera o JSON do backup. Os dados dos plugins (DataStore) só entram com `syncDataStore: true`:
 * a nuvem usa esta função e não deve mandar esses dados.
 */
export async function exportSettings({ syncDataStore = false, type = "all", minify }: { syncDataStore?: boolean; type?: BackupType; minify?: boolean; } = {}) {
    const settings = VencordNative.settings.get();
    const quickCss = await VencordNative.quickCss.get();
    let dataStore: [IDBValidKey, unknown][] | undefined;

    if (syncDataStore && (type === "all" || type === "datastore")) {
        try {
            dataStore = await readDataStore();
        } catch (err) {
            logger.error("Failed to read DataStore entries:", err);
            if (type === "datastore") throw new Error(t("vc.backup.dataTooBig"));
            showToast({ text: t("vc.backup.dataSkipped") });
        }
    }

    const space = minify ? undefined : 4;
    switch (type) {
        case "plugins": return JSON.stringify({ settings }, null, space);
        case "css": return JSON.stringify({ quickCss }, null, space);
        case "datastore": return JSON.stringify({ dataStore }, null, space);
        default: return JSON.stringify({ settings, quickCss, ...(dataStore && { dataStore }) }, null, space);
    }
}

export async function downloadSettingsBackup(type: BackupType = "all", { minify }: { minify?: boolean; } = {}) {
    try {
        const backup = await exportSettings({ minify, type, syncDataStore: type === "all" || type === "datastore" });
        const filename = `bycord-${type}-backup-${moment().format("YYYY-MM-DD")}.json`;
        const data = new TextEncoder().encode(backup);

        if (IS_DISCORD_DESKTOP) {
            DiscordNative.fileManager.saveWithDialog(data, filename);
        } else {
            saveFile(new File([data], filename, { type: "application/json" }));
        }
    } catch (err) {
        logger.error("Failed to export settings:", err);
        showToast({ text: t("vc.backup.exportFailed"), variant: "critical" });
    }
}

/** Escolhe um arquivo e importa. Aceita a forma do Vencord (`showToast`) e a do Equicord (`type, showToast`). */
export async function uploadSettingsBackup(type: BackupType | boolean = "all", showToast = true): Promise<void> {
    if (typeof type === "boolean") {
        showToast = type;
        type = "all";
    }
    const kind = type;

    const run = async (text: string) => {
        try {
            const result = await importSettings(text, kind);
            if (showToast) toastSuccess(result);
        } catch (err) {
            logger.error(err);
            if (showToast) toastFailure(err);
        }
    };

    if (IS_DISCORD_DESKTOP) {
        const [file] = await DiscordNative.fileManager.openFiles({
            filters: [
                { name: t("vc.backup.fileFilter"), extensions: ["json"] },
                { name: "all", extensions: ["*"] }
            ]
        });

        if (file) await run(new TextDecoder().decode(file.data));
    } else {
        const file = await chooseFile("application/json");
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => void run(reader.result as string);
        reader.readAsText(file);
    }
}
