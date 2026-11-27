/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Equicord and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Acréscimos do Equicord para MessageEvents.ts. Gerado por scripts/syncEquicord.mjs: não edite à mão.
/* eslint-disable */

import type { CloudUpload } from "@vencord/discord-types";


export interface MessageContentOptions {
    content: string;
    channelId: string;
    command: unknown | null;
    isGif?: boolean;
    stickers?: string[];
    uploads?: CloudUpload[];
    alsoForwardToChannelId?: string;

    // If you end up using these, update their type
    scheduledTimestamp?: unknown;
    mediaMention?: unknown;
}
