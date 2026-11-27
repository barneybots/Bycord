/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Equicord and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Acréscimos do Equicord para utils.ts. Gerado por scripts/syncEquicord.mjs: não edite à mão.
/* eslint-disable */

import * as t from "@vencord/discord-types";
import { filters, findByCodeLazy, findByPropsLazy, findLazy, mapMangledModuleLazy } from "@webpack";


export const useDrag = findByCodeLazy("useDrag::spec.begin was deprecated");

// you cant make a better finder i love that they remove display names sm
export const useDrop = findByCodeLazy(".disconnectDropTarget()", ".dropTargetOptions=");

export const VoiceActions = findByPropsLazy("toggleSelfMute");

export const GuildActions = findByPropsLazy("setServerMute", "setServerDeaf");

export const ChannelActions = findByPropsLazy("selectChannel", "selectVoiceChannel");

export const DraftActions = findByPropsLazy("saveDraft", "changeDraft");

export const PinActions = findByPropsLazy("pinMessage", "unpinMessage");

export const ColorUtils = mapMangledModuleLazy("Invalid hex color format", {
    rgbToHex: filters.byCode(".toString(16).slice(1)"),
    hexToRgba: filters.byCode("`rgba(${"),
    hexToRgb: filters.byCode(".rgb();return"),
    rgbToHsl: filters.byCode("saturation:", "lightness:"),
    mixColors: filters.byCode(".substring(1,3),16)"),
    hexWithAlpha: filters.byCode("Invalid hex color format"),
    getDominantColor: filters.byCode("hex:", "hsv:"),
    generatePalette: filters.byCode("360/("),
});

export const ImageUtils = mapMangledModuleLazy("Input data is not a valid image.", {
    extractColors: filters.byCode('"number"==typeof'),
    fileToDataURL: filters.byCode("Result must be a string"),
    dataURLToFile: filters.byCode("new File(["),
    fitDimensions: filters.byCode("minWidth:", "minHeight:"),
    loadImage: filters.byCode('addEventListener("load"'),
    isAnimatedPNG: filters.byCode("File is not a PNG"),
    base64Size: filters.byCode("Input data is not a valid image."),
});

export const ReadStateUtils = mapMangledModuleLazy('type:"ENABLE_AUTOMATIC_ACK",', {
    ackChannel: filters.byCode(".isForumLikeChannel(")
});

export const fetchApplicationsRPC = findByCodeLazy('"Invalid Origin"', ".application");

export const CloudUploader = findLazy(m => m.prototype?.trackUploadFinished) as typeof t.CloudUpload;

export const URLUtils: t.URLUtils = findByPropsLazy("URL_REGEX", "makeUrl", "isDiscordUrl");

export const Humanize: t.Humanize = findByPropsLazy("filesize", "relativeTime", "ordinal");

export const EmojiUtils: t.EmojiUtils = findByPropsLazy("getEmojiColors", "getURL");
