/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import type { StringKey } from "@bycord/i18n";
import type { IconName } from "@bycord/ui/icons";
import type { Plugin, PluginTag } from "@utils/types";

export interface Category {
    id: string;
    label: StringKey;
    icon: IconName;
    tags: PluginTag[];
}

// As 21 tags dos plugins agrupadas em categorias mais fáceis de navegar.
export const CATEGORIES: Category[] = [
    { id: "chat", label: "cat.chat", icon: "message", tags: ["Chat", "Reactions", "Emotes", "Commands"] },
    { id: "voice", label: "cat.voice", icon: "mic", tags: ["Voice", "Media"] },
    { id: "appearance", label: "cat.appearance", icon: "palette", tags: ["Appearance", "Customisation", "Accessibility"] },
    { id: "privacy", label: "cat.privacy", icon: "shield", tags: ["Privacy"] },
    { id: "servers", label: "cat.servers", icon: "server", tags: ["Servers", "Roles", "Organisation"] },
    { id: "social", label: "cat.social", icon: "users", tags: ["Friends", "Activity", "Notifications"] },
    { id: "utility", label: "cat.utility", icon: "wrench", tags: ["Utility", "Shortcuts"] },
    { id: "fun", label: "cat.fun", icon: "smile", tags: ["Fun"] },
    { id: "developers", label: "cat.developers", icon: "code", tags: ["Developers", "Console"] },
];

export const OTHER_CATEGORY: Category = { id: "other", label: "cat.other", icon: "puzzle", tags: [] };

/** Todas as categorias de um plugin (pela tag). Sem tag conhecida = "Outros". */
export function categoriesOf(plugin: Plugin): Category[] {
    const tags = plugin.tags ?? [];
    const found = CATEGORIES.filter(c => c.tags.some(t => tags.includes(t)));
    return found.length ? found : [OTHER_CATEGORY];
}

/** A categoria principal (a primeira tag), usada para o ícone do cartão. */
export function mainCategoryOf(plugin: Plugin): Category {
    const first = plugin.tags?.[0];
    return CATEGORIES.find(c => first && c.tags.includes(first)) ?? categoriesOf(plugin)[0];
}
