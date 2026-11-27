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

export let ExpandedGuildFolderStore: t.ExpandedGuildFolderStore;

export let AuthSessionsStore: t.AuthSessionsStore;

export let GuildAvailabilityStore: t.GuildAvailabilityStore;

export let BasicGuildStore: t.BasicGuildStore;

export let GuildProfileStore: t.GuildProfileStore;

export let ChannelAffinitiesStore: t.ChannelAffinitiesStore;

export let ActiveThreadsStore: t.ActiveThreadsStore;

export let CategoryCollapseStore: t.CategoryCollapseStore;

export let ChannelMemberCountStore: t.ChannelMemberCountStore;

export let ChannelPinsStore: t.ChannelPinsStore;

export let ChannelStatusStore: t.ChannelStatusStore;

export let ContextMenuStore: t.ContextMenuStore;

export let FavoriteStore: t.FavoriteStore;

export let FriendRequestsStore: t.FriendRequestsStore;

export let FriendRowStore: t.FriendRowStore;

export let GameStore: t.GameStore;

export let IdleStore: t.IdleStore;

export let IncomingCallStore: t.IncomingCallStore;

export let KeybindsStore: t.KeybindsStore;

export let LayerStore: t.LayerStore;

export let MessageReactionsStore: t.MessageReactionsStore;

export let NoteStore: t.NoteStore;

export let RecentMentionsStore: t.RecentMentionsStore;

export let SortedVoiceStateStore: t.SortedVoiceStateStore;

export let SoundpackStore: t.SoundpackStore;

export let SpatialAudioStore: t.SpatialAudioStore;

export let SpeakingStore: t.SpeakingStore;

export let StageInstanceStore: t.StageInstanceStore;

export let StickersPersistedStore: t.StickersPersistedStore;

export let ThreadMembersStore: t.ThreadMembersStore;

export let ThreadMessageStore: t.ThreadMessageStore;

export let TopEmojiStore: t.TopEmojiStore;

export let UnsyncedUserSettingsStore: t.UnsyncedUserSettingsStore;

export let VoiceChannelEffectsStore: t.VoiceChannelEffectsStore;

waitForStore("QuestStore", m => QuestStore = m);

waitForStore("ApplicationStreamingSettingsStore", m => ApplicationStreamingSettingsStore = m);

waitForStore("ExpandedGuildFolderStore", m => ExpandedGuildFolderStore = m);

waitForStore("AuthSessionsStore", m => AuthSessionsStore = m);

waitForStore("GuildAvailabilityStore", m => GuildAvailabilityStore = m);

waitForStore("BasicGuildStore", m => BasicGuildStore = m);

waitForStore("GuildProfileStore", m => GuildProfileStore = m);

waitForStore("ChannelAffinitiesV2Store", m => ChannelAffinitiesStore = m);

waitForStore("ActiveThreadsStore", m => ActiveThreadsStore = m);

waitForStore("CategoryCollapseStore", m => CategoryCollapseStore = m);

waitForStore("ChannelMemberCountStore", m => ChannelMemberCountStore = m);

waitForStore("ChannelPinsStore", m => ChannelPinsStore = m);

waitForStore("ChannelStatusStore", m => ChannelStatusStore = m);

waitForStore("ContextMenuStore", m => ContextMenuStore = m);

waitForStore("FavoriteStore", m => FavoriteStore = m);

waitForStore("FriendRequestsStore", m => FriendRequestsStore = m);

waitForStore("FriendRowStore", m => FriendRowStore = m);

waitForStore("GameStore", m => GameStore = m);

waitForStore("IdleStore", m => IdleStore = m);

waitForStore("IncomingCallStore", m => IncomingCallStore = m);

waitForStore("KeybindsStore", m => KeybindsStore = m);

waitForStore("LayerStore", m => LayerStore = m);

waitForStore("MessageReactionsStore", m => MessageReactionsStore = m);

waitForStore("NoteStore", m => NoteStore = m);

waitForStore("RecentMentionsStore", m => RecentMentionsStore = m);

waitForStore("SortedVoiceStateStore", m => SortedVoiceStateStore = m);

waitForStore("SoundpackStore", m => SoundpackStore = m);

waitForStore("SpatialAudioStore", m => SpatialAudioStore = m);

waitForStore("SpeakingStore", m => SpeakingStore = m);

waitForStore("StageInstanceStore", m => StageInstanceStore = m);

waitForStore("StickersPersistedStore", m => StickersPersistedStore = m);

waitForStore("ThreadMembersStore", m => ThreadMembersStore = m);

waitForStore("ThreadMessageStore", m => ThreadMessageStore = m);

waitForStore("TopEmojiStore", m => TopEmojiStore = m);

waitForStore("UnsyncedUserSettingsStore", m => UnsyncedUserSettingsStore = m);

waitForStore("VoiceChannelEffectsStore", m => VoiceChannelEffectsStore = m);
