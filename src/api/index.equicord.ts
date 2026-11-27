/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Equicord and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Acréscimos do Equicord para index.ts. Gerado por scripts/syncEquicord.mjs: não edite à mão.
/* eslint-disable */

import * as $AudioPlayer from "./AudioPlayer";
import * as $HeaderBar from "./HeaderBar";
import * as $NicknameIcons from "./NicknameIcons";
import * as $UserArea from "./UserArea";
import * as $ProfileCollections from "./ProfileCollections";
import * as $ProfileSections from "./ProfileSections";
import * as $SurfaceClasses from "./SurfaceClasses";


/**
 * An API allowing plugins to add semantic data attributes and limited props
 * to stable Discord layout surfaces without patching them directly.
 */
export const SurfaceClasses = $SurfaceClasses;

/**
 * An API allowing you to add buttons to the header bar or channel toolbar.
 */
export const HeaderBar = $HeaderBar;

/**
 * An API allowing you to add icons to the nickname, in profiles.
 */
export const NicknameIcons = $NicknameIcons;

/**
 * An API allowing you to play internal Discord audio files or external audio URLs/URIs.
 */
export const AudioPlayer = $AudioPlayer;

/**
 * An API allowing you to add buttons to the user area panel.
 */
export const UserArea = $UserArea;

/**
 * An API allowing you to add other collections where discords game collection is.
 */
export const ProfileCollections = $ProfileCollections;

/**
 * An API allowing you to add sections near the 'Member Since' area of user profile panels.
 */
export const ProfileSections = $ProfileSections;
