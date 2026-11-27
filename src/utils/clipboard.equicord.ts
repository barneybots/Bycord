/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Equicord and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Acréscimos do Equicord para clipboard.ts. Gerado por scripts/syncEquicord.mjs: não edite à mão.
/* eslint-disable */




export function readClipboard(): Promise<string> {
    return IS_DISCORD_DESKTOP ? DiscordNative.clipboard.read() : navigator.clipboard.readText();
}
