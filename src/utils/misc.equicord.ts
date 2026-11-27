/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Equicord and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Acréscimos do Equicord para misc.ts. Gerado por scripts/syncEquicord.mjs: não edite à mão.
/* eslint-disable */

import { User } from "@vencord/discord-types";
import { ChannelStore, GuildMemberStore, IconUtils } from "@webpack/common";
import Plugins, { PluginMeta } from "~plugins";
import { EQUICORD_HELPERS, EquicordDevsById, GUILD_ID, KNOWN_ISSUES_CHANNEL_ID, KNOWN_ISSUES_CHANNEL_IDS, SUPPORT_CHANNEL_ID, SUPPORT_CHANNEL_IDS, VencordDevsById } from "./constants";
import { isPluginDev, pluralise } from "./misc";
export { loadLazyChunks } from "@debug/loadLazyChunks";

export const isEquicordPluginDev = (id: string) => Object.hasOwn(EquicordDevsById, id) || isPluginDev(id) && Object.values(Plugins).some(p =>
    PluginMeta[p.name]?.folderName.startsWith("src/equicordplugins/")
    && p.authors.some(a => a.id.toString() === id)
);

export const shouldShowEquicordContributorBadge = (id: string) => isEquicordPluginDev(id) && (EquicordDevsById[id] ?? VencordDevsById[id]).badge !== false;

export const isAnyPluginDev = (id: string) => Object.hasOwn(VencordDevsById, id) || Object.hasOwn(EquicordDevsById, id);

export function isEquicordGuild(id: string | null | undefined, isGuildId: boolean = false): boolean {
    if (!id) return false;
    if (isGuildId) return id === GUILD_ID;
    const channel = ChannelStore.getChannel(id);
    if (!channel) return false;
    return channel.guild_id === GUILD_ID;
}

export function isSupportChannel(channelId: string | null | undefined, includeVencord: boolean = false): boolean {
    if (!channelId) return false;
    if (includeVencord) return SUPPORT_CHANNEL_IDS.includes(channelId);
    return channelId === SUPPORT_CHANNEL_ID;
}

export function isKnownIssuesCategory(channelId: string | null | undefined, includeVencord: boolean = false): boolean {
    if (!channelId) return false;
    if (includeVencord) return KNOWN_ISSUES_CHANNEL_IDS.includes(channelId);
    return channelId === KNOWN_ISSUES_CHANNEL_ID;
}

export function isEquicordSupport(userId: string | null | undefined): boolean {
    if (!userId) return false;

    const member = GuildMemberStore.getMember(GUILD_ID, userId);
    if (!member) return false;
    return member.roles.includes(EQUICORD_HELPERS) || false;
}

export function getUserAvatarUrl(user: User, guildId?: string, canAnimate?: boolean, size?: number): string {
    const memberAvatar = guildId ? GuildMemberStore.getMember(guildId, user.id)?.avatar || null : null;
    if (memberAvatar) {
        return IconUtils.getGuildMemberAvatarURLSimple({
            guildId: guildId!,
            userId: user.id,
            avatar: memberAvatar,
            canAnimate,
            size
        });
    }

    return IconUtils.getUserAvatarURL(user, canAnimate, size) ?? IconUtils.getDefaultAvatarURL(user.id, user?.discriminator);
}

// this is all the way down here because i dont feel like dealing with conflicts
export const pluralize = pluralise;
