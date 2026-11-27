/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Equicord and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Acréscimos do Equicord para MemberListDecorators.tsx. Gerado por scripts/syncEquicord.mjs: não edite à mão.
/* eslint-disable */

import { Channel, User } from "@vencord/discord-types";


export type DecoratorProps = {
    type: "guild" | "dm";
    user: User;
    /** only present when this is a DM list item */
    channel: Channel;
    /** only present when this is a guild list item */
    isOwner: boolean;
};
