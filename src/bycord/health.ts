/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Saúde dos plugins: guarda quando um plugin não encaixou no Discord desta versão.
// Sem imports de propósito: é chamado de dentro do patcher do webpack, bem no começo.

export type IssueKind =
    /** O trecho que o plugin procura existe, mas a troca não mudou nada (o Discord mudou o código). */
    | "noEffect"
    /** A troca deu erro ao ser aplicada. */
    | "error"
    /** O plugin deu erro ao iniciar. */
    | "start";

export interface PluginIssue {
    kind: IssueKind;
    detail: string;
}

const issues = new Map<string, PluginIssue[]>();
const listeners = new Set<() => void>();
let notifyQueued = false;

function notify() {
    if (notifyQueued) return;
    notifyQueued = true;
    setTimeout(() => {
        notifyQueued = false;
        listeners.forEach(fn => {
            try { fn(); } catch { }
        });
    }, 0);
}

export function reportPluginIssue(plugin: string | undefined, kind: IssueKind, detail: unknown) {
    if (!plugin) return;
    const list = issues.get(plugin) ?? [];
    const text = String(detail instanceof Error ? detail.message : detail).slice(0, 240);
    if (list.some(i => i.kind === kind && i.detail === text)) return;
    if (list.length >= 8) return;
    list.push({ kind, detail: text });
    issues.set(plugin, list);
    notify();
}

export function getPluginIssues(plugin: string): PluginIssue[] {
    return issues.get(plugin) ?? [];
}

export function getPluginsWithIssues(): string[] {
    return [...issues.keys()];
}

export function onHealthChange(fn: () => void) {
    listeners.add(fn);
    return () => void listeners.delete(fn);
}
