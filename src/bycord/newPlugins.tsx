/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Plugins novos: depois de uma atualização que trouxe plugins, abre uma janela com eles e marca como "Novo" na Central.
// - Guarda no DataStore (não vai para backup nem nuvem) quando cada plugin apareceu pela primeira vez.
// - Na primeira vez que roda (instalação nova, ou quem atualizou para esta versão) só anota o que já existe:
//   senão a janela listaria centenas de plugins.
// - A marca "Novo" dura NEW_FOR_DAYS dias.

import "./newPlugins.css";

import * as DataStore from "@api/DataStore";
import { isPluginEnabled } from "@api/PluginManager";
import { categoriesOf, mainCategoryOf } from "@bycord/hub/categories";
import { togglePlugin } from "@bycord/hub/toggle";
import { pluginDescription, t, tn, useLang } from "@bycord/i18n";
import { BIcon } from "@bycord/ui/icons";
import { Mascot } from "@bycord/ui/kit";
import ErrorBoundary from "@components/ErrorBoundary";
import { SourceBadge } from "@components/settings/PluginBadge";
import { Switch } from "@components/Switch";
import { Plugin } from "@utils/types";
import { Modal, openModal, SettingsRouter, useEffect, useReducer, useState } from "@webpack/common";

import Plugins, { PluginMeta } from "~plugins";

const KEY = "Bycord_knownPlugins";
const NEW_FOR_DAYS = 14;

/** Plugins que aparecem na Central: sem os escondidos, os obrigatórios e as APIs internas sem ajustes. */
export function listablePlugins(): Plugin[] {
    return Object.values(Plugins)
        .filter(p => !p.hidden && !p.required && !(p.name.endsWith("API") && !p.settings))
        .sort((a, b) => a.name.localeCompare(b.name));
}

/** Nome do plugin → quando apareceu pela primeira vez (0 = já existia quando o Bycord começou a anotar). */
let known: Record<string, number> | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(l => l());

function loadKnown() {
    return loading ??= DataStore.get<Record<string, number>>(KEY).then(v => {
        if (v && typeof v === "object") known = v;
        notify();
    }).catch(() => { });
}

export function isNewPlugin(name: string) {
    const seen = known?.[name];
    return !!seen && Date.now() - seen < NEW_FOR_DAYS * 864e5;
}

/** Re-renderiza quando a lista de plugins novos é carregada. */
export function useNewPlugins() {
    const [, rerender] = useReducer((n: number) => n + 1, 0);
    useEffect(() => {
        listeners.add(rerender);
        void loadKnown();
        return () => void listeners.delete(rerender);
    }, []);
}

/** Confere quais plugins chegaram desde a última vez. Devolve os novos (vazio na primeira vez). */
export async function checkNewPlugins(): Promise<string[]> {
    const stored = await DataStore.get<Record<string, number>>(KEY);
    const names = listablePlugins().map(p => p.name);
    const now = Date.now();

    if (!stored || typeof stored !== "object") {
        known = Object.fromEntries(names.map(n => [n, 0]));
        await DataStore.set(KEY, known);
        notify();
        return [];
    }

    const fresh = names.filter(n => !(n in stored));
    known = { ...stored };
    for (const n of fresh) known[n] = now;
    if (fresh.length) await DataStore.set(KEY, known);
    notify();
    return fresh;
}

/** Filtro que a Central abre na próxima vez (usado pelo botão "Ver na Central"). */
let nextHubShow: "new" | null = null;
export function takeHubShow() {
    const s = nextHubShow;
    nextHubShow = null;
    return s;
}

function openHubNew() {
    nextHubShow = "new";
    try { SettingsRouter.openUserSettings("vencord_plugins_panel"); } catch { }
}

function NewPluginRow({ plugin, onRestartNeeded }: { plugin: Plugin; onRestartNeeded: (name: string) => void; }) {
    const lang = useLang();
    const [on, setOn] = useState(() => isPluginEnabled(plugin.name));
    const category = mainCategoryOf(plugin);
    const tags = categoriesOf(plugin).filter(c => c.id !== category.id).slice(0, 2);

    return (
        <li className="by-np-row">
            <span className="by-icon-tile"><BIcon name={category.icon} /></span>
            <div className="by-np-main">
                <div className="by-np-name">
                    <strong>{plugin.name}</strong>
                    <SourceBadge source={PluginMeta[plugin.name]?.source} />
                </div>
                <p>{pluginDescription(plugin.name, plugin.description, lang)}</p>
                <div className="by-chips">
                    <span className="by-chip">{t(category.label)}</span>
                    {tags.map(c => <span key={c.id} className="by-chip">{t(c.label)}</span>)}
                </div>
            </div>
            <Switch checked={on} onChange={() => setOn(togglePlugin(plugin, onRestartNeeded))} />
        </li>
    );
}

function NewPluginsModal({ names, ...props }: { names: string[]; transitionState: number; onClose(): void; }) {
    const plugins = names.map(n => Plugins[n]).filter(Boolean);
    const [restart, setRestart] = useState<string[]>([]);
    const onRestartNeeded = (name: string) => setRestart(r => r.includes(name) ? r : [...r, name]);

    return (
        <Modal
            {...props}
            size="md"
            title={tn(plugins.length, "np.title.one", "np.title.many")}
            actions={[
                restart.length
                    ? { text: t("restart.now"), variant: "primary", onClick: () => location.reload() }
                    : { text: t("np.close"), variant: "primary", onClick: props.onClose },
                { text: t("np.openHub"), variant: "secondary", onClick: () => { props.onClose(); openHubNew(); } },
            ]}
        >
            <div className="by-np">
                <div className="by-np-hero">
                    <Mascot pose="caixa" size={88} />
                    <p>{tn(plugins.length, "np.text.one", "np.text.many")}</p>
                </div>
                {restart.length > 0 && (
                    <div className="by-callout by-callout-warning by-np-restart">
                        <BIcon name="refresh" size={16} />
                        <span>{t("np.restart", { names: restart.join(", ") })}</span>
                    </div>
                )}
                <ul className="by-np-list">
                    {plugins.map(p => (
                        <ErrorBoundary noop key={p.name}>
                            <NewPluginRow plugin={p} onRestartNeeded={onRestartNeeded} />
                        </ErrorBoundary>
                    ))}
                </ul>
            </div>
        </Modal>
    );
}

export function openNewPluginsModal(names: string[]) {
    if (!names.some(n => Plugins[n])) return;
    openModal(props => <NewPluginsModal {...props} names={names} />);
}
