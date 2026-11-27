/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Equicord and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Acréscimos do Equicord para discord.tsx. Gerado por scripts/syncEquicord.mjs: não edite à mão.
/* eslint-disable */

import type { CloudUpload, Message } from "@vencord/discord-types";


export interface MessageOptions {
    messageReference: Message["messageReference"];
    allowedMentions: {
        parse: string[];
        replied_user: boolean;
    };
    stickerIds: string[];
    attachmentsToUpload: CloudUpload[];
    poll: {
        allow_multiselect: boolean;
        answers: Array<{
            poll_media: {
                text: string;
                attachment_ids?: unknown;
                emoji?: { name: string; id?: string; };
            };
        }>;
        duration: number;
        layout_type: number;
        question: { text: string; };
    };
}
