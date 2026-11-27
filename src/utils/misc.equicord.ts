/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Equicord and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Acréscimos do Equicord para misc.ts. Gerado por scripts/syncEquicord.mjs: não edite à mão.
/* eslint-disable */

import { User } from "@vencord/discord-types";
import { GuildMemberStore, IconUtils } from "@webpack/common";
import Plugins, { PluginMeta } from "~plugins";
import { EquicordDevsById } from "./constants";
import { isPluginDev, pluralise } from "./misc";


export const isEquicordPluginDev = (id: string) => Object.hasOwn(EquicordDevsById, id) || isPluginDev(id) && Object.values(Plugins).some(p =>
    PluginMeta[p.name]?.folderName.startsWith("src/equicordplugins/")
    && p.authors.some(a => a.id.toString() === id)
);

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
