/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Modo de segurança (lado da interface). O nativo decide no começo da abertura; aqui só lemos uma vez.

function readSafeMode(): { active: boolean; failedBoots: number; } {
    try {
        return VencordNative.bycord?.getSafeMode?.() ?? { active: false, failedBoots: 0 };
    } catch {
        return { active: false, failedBoots: 0 };
    }
}

export const safeMode = readSafeMode();

/** Avisa o lado nativo que o Discord abriu direito (zera a contagem de falhas). */
export function confirmBoot() {
    if (safeMode.active) return;
    VencordNative.bycord?.confirmBoot?.().catch(() => { });
}

/** Sai do modo de segurança e recarrega o Discord. */
export async function exitSafeMode() {
    try {
        await VencordNative.bycord?.exitSafeMode?.();
    } catch { }
    location.reload();
}
