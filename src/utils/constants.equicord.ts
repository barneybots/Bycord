/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Equicord and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Acréscimos do Equicord para constants.ts. Gerado por scripts/syncEquicord.mjs: não edite à mão.
/* eslint-disable */

import { proxyLazy } from "@utils/lazy";
import { CONTRIB_ROLE_ID, DONOR_ROLE_ID, Dev, Devs, KNOWN_ISSUES_CHANNEL_ID, SUPPORT_CHANNEL_ID } from "./constants";


export const GUILD_ID = "1173279886065029291";

export const EQUICORD_TEAM = "1173520023239786538";

export const EQUICORD_HELPERS = "1509542478905213088";

export const VENCORD_CONTRIB_ROLE_ID = "1173343399470964856";

export const EQUIBOT_USER_ID = "1243063117852835941";

// Vencord
export const VC_SUPPORT_CHANNEL_ID = "1026515880080842772";

export const VC_GUILD_ID = "1015060230222131221";

export const VC_DONOR_ROLE_ID = "1042507929485586532";

export const VC_CONTRIB_ROLE_ID = "1026534353167208489";

export const VC_REGULAR_ROLE_ID = "1026504932959977532";

export const VC_SUPPORT_CATEGORY_ID = "1108135649699180705";

export const VC_KNOWN_ISSUES_CHANNEL_ID = "1257025907625951423";

export const VESKTOP_SUPPORT_CHANNEL_ID = "1345457031426871417";

export const VC_SUPPORT_CHANNEL_IDS = [VC_SUPPORT_CHANNEL_ID, VESKTOP_SUPPORT_CHANNEL_ID];

export const GUILD_IDS = [GUILD_ID, VC_GUILD_ID];

export const SUPPORT_CHANNEL_IDS = proxyLazy(() => [SUPPORT_CHANNEL_ID, VC_SUPPORT_CHANNEL_ID]);

export const DONOR_ROLE_IDS = proxyLazy(() => [DONOR_ROLE_ID, VC_DONOR_ROLE_ID]);

export const CONTRIB_ROLE_IDS = proxyLazy(() => [CONTRIB_ROLE_ID, VENCORD_CONTRIB_ROLE_ID, VC_CONTRIB_ROLE_ID]);

export const KNOWN_ISSUES_CHANNEL_IDS = proxyLazy(() => [KNOWN_ISSUES_CHANNEL_ID, VC_KNOWN_ISSUES_CHANNEL_ID]);

// iife so #__PURE__ works correctly
export const VencordDevsById = /* #__PURE__*/ proxyLazy(() => (() =>
    Object.freeze(Object.fromEntries(
        Object.entries(Devs)
            .filter(d => d[1].id !== 0n)
            .map(([_, v]) => [v.id, v] as const)
    ))
)() as Record<string, Dev>);
