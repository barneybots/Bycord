/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { bycordSettings } from "@bycord/settings";

import { pluginTexts } from "./plugins";
import { strings } from "./strings";

export type Lang = "pt" | "en";
export type StringKey = keyof typeof strings;

/** Idioma em uso: o escolhido nas configurações, ou o do Discord quando está em "Automático". */
export function getLang(): Lang {
    let chosen = "auto";
    try {
        chosen = bycordSettings.store.language;
    } catch { }
    if (chosen === "pt" || chosen === "en") return chosen;

    const discordLang = (document.documentElement.lang || navigator.language || "en").toLowerCase();
    return discordLang.startsWith("pt") ? "pt" : "en";
}

/** Igual a getLang, mas faz o componente redesenhar quando o idioma muda. */
export function useLang(): Lang {
    bycordSettings.use(["language"]);
    return getLang();
}

/** Texto da interface do Bycord. `{nome}` no texto é trocado pelo valor em `vars`. */
export function t(key: StringKey, vars?: Record<string, string | number>, lang: Lang = getLang()): string {
    const entry = strings[key];
    let text: string = entry?.[lang] ?? entry?.en ?? key;
    if (vars) {
        for (const [name, value] of Object.entries(vars)) {
            text = text.replaceAll(`{${name}}`, String(value));
        }
    }
    return text;
}

/** Plural simples: escolhe a chave do singular ou do plural. */
export function tn(count: number, one: StringKey, many: StringKey, lang: Lang = getLang()) {
    return t(count === 1 ? one : many, { n: count }, lang);
}

/** Descrição de um plugin no idioma atual (cai para o original quando não há tradução). */
export function pluginDescription(name: string, original: string, lang: Lang = getLang()) {
    if (lang !== "pt") return original;
    return pluginTexts[name]?.description || original;
}

/** Descrição de uma opção de plugin no idioma atual. */
export function settingDescription(pluginName: string, key: string, original: string, lang: Lang = getLang()) {
    if (lang !== "pt") return original;
    return pluginTexts[pluginName]?.settings?.[key] || original;
}
