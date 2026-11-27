/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import translations from "./plugins.pt.json";

export interface PluginTexts {
    description?: string;
    /** Descrições das opções, por chave da opção. */
    settings?: Record<string, string>;
}

/** Traduções para português das descrições dos plugins e das opções. Quando falta, usa o original. */
export const pluginTexts = translations as Record<string, PluginTexts>;
