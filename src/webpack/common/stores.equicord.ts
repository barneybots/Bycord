/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Equicord and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Acréscimos do Equicord para stores.ts. Gerado por scripts/syncEquicord.mjs: não edite à mão.
/* eslint-disable */

import * as t from "@vencord/discord-types";
import { waitForStore } from "./internal";


export let QuestStore: t.QuestStore;

export let ApplicationStreamingSettingsStore: t.ApplicationStreamingSettingsStore;

export let BasicGuildStore: t.BasicGuildStore;

export let GuildProfileStore: t.GuildProfileStore;

export let SoundpackStore: t.SoundpackStore;

waitForStore("QuestStore", m => QuestStore = m);

waitForStore("ApplicationStreamingSettingsStore", m => ApplicationStreamingSettingsStore = m);

waitForStore("BasicGuildStore", m => BasicGuildStore = m);

waitForStore("GuildProfileStore", m => GuildProfileStore = m);

waitForStore("SoundpackStore", m => SoundpackStore = m);
