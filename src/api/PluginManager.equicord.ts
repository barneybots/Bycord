/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Campos de plugin que o Equicord registra sozinho ao ligar/desligar um plugin (botões na barra do topo,
// na área do usuário, ícones no apelido, seções de perfil...). O Vencord não conhece esses campos; sem isto,
// plugins feitos para o Equicord ligam mas os botões e seções deles nunca aparecem.
// O PluginManager chama as três funções abaixo, uma linha em cada lugar.

import { addProfileBadge, removeProfileBadge } from "@api/Badges";
import { addChatBarButtonWrapper, removeChatBarButtonWrapper } from "@api/ChatButtons";
import { addNicknameIcon, removeNicknameIcon } from "@api/NicknameIcons";
import type { Plugin, PluginDef } from "@utils/types";

import { addAudioProcessor, removeAudioProcessor } from "./AudioPlayer";
import { addChannelToolbarButton, addHeaderBarButton, removeChannelToolbarButton, removeHeaderBarButton } from "./HeaderBar";
import { addProfileCollection, removeProfileCollection } from "./ProfileCollections";
import { addProfileSection, removeProfileSection } from "./ProfileSections";
import { addUserAreaButton, removeUserAreaButton } from "./UserArea";

/** Funções do plugin que precisam de `this` ligado ao plugin. */
export const equicordKeysToBind = ["renderNicknameIcon"] as const satisfies ReadonlyArray<keyof PluginDef>;

/** APIs que precisam estar ligadas para os campos do Equicord funcionarem. */
export function addNeededEquicordApis(p: Plugin, needed: Set<string>) {
    if (p.userProfileBadges?.length) needed.add("BadgeAPI");
    if (p.renderNicknameIcon) needed.add("NicknameIconsAPI");
    if (p.headerBarButton) needed.add("HeaderBarAPI");
    if (p.audioProcessor) needed.add("AudioPlayerAPI");
    if (p.userAreaButton) needed.add("UserAreaAPI");
    if (p.renderProfileCollection) needed.add("ProfileCollectionsAPI");
    if (p.chatBarButtonWrapper) needed.add("ChatInputButtonAPI");
    if (p.renderProfileSection) needed.add("ProfileSectionsAPI");
}

export function startEquicordFields(p: Plugin) {
    const { name, userProfileBadges, renderNicknameIcon, headerBarButton, audioProcessor, userAreaButton, renderProfileCollection, chatBarButtonWrapper, renderProfileSection } = p;

    userProfileBadges?.forEach(b => addProfileBadge(b));
    if (renderNicknameIcon) addNicknameIcon(name, renderNicknameIcon);
    if (headerBarButton) {
        if (headerBarButton.location === "channeltoolbar") addChannelToolbarButton(name, headerBarButton.render, headerBarButton.priority);
        else addHeaderBarButton(name, headerBarButton.render, headerBarButton.priority);
    }
    if (audioProcessor) addAudioProcessor(name, audioProcessor);
    if (userAreaButton) addUserAreaButton(name, userAreaButton.render, userAreaButton.priority);
    if (renderProfileCollection) addProfileCollection(name, renderProfileCollection.render, renderProfileCollection.priority);
    if (chatBarButtonWrapper) addChatBarButtonWrapper(name, chatBarButtonWrapper.wrapper, chatBarButtonWrapper.priority);
    if (renderProfileSection) addProfileSection(name, renderProfileSection.render, renderProfileSection.priority);
}

export function stopEquicordFields(p: Plugin) {
    const { name, userProfileBadges, renderNicknameIcon, headerBarButton, audioProcessor, userAreaButton, renderProfileCollection, chatBarButtonWrapper, renderProfileSection } = p;

    userProfileBadges?.forEach(b => removeProfileBadge(b));
    if (renderNicknameIcon) removeNicknameIcon(name);
    if (headerBarButton) {
        if (headerBarButton.location === "channeltoolbar") removeChannelToolbarButton(name);
        else removeHeaderBarButton(name);
    }
    if (audioProcessor) removeAudioProcessor(name);
    if (userAreaButton) removeUserAreaButton(name);
    if (renderProfileCollection) removeProfileCollection(name);
    if (chatBarButtonWrapper) removeChatBarButtonWrapper(name);
    if (renderProfileSection) removeProfileSection(name);
}
