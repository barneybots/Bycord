/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Campos de plugin que só o Equicord tem. Ficam aqui, somados ao PluginDef do Vencord, para não mexer em
// src/utils/types.ts (e não brigar no merge com o Vencord). Quem registra esses campos é o
// src/api/PluginManager.equicord.ts.

import type { AudioProcessor } from "@api/AudioPlayer";
import type { ChatBarButtonWrapperData } from "@api/ChatButtons";
import type { HeaderBarButtonData } from "@api/HeaderBar";
import type { NicknameIconFactory } from "@api/NicknameIcons";
import type { ProfileCollectionData } from "@api/ProfileCollections";
import type { ProfileSectionData } from "@api/ProfileSections";
import type { UserAreaButtonData } from "@api/UserArea";
import type { ProfileBadge } from "@vencord/discord-types";

declare module "@utils/types" {
    interface PluginDef {
        /** Várias insígnias de perfil de uma vez (no Vencord é só uma, em `userProfileBadge`). */
        userProfileBadges?: ProfileBadge[];
        renderNicknameIcon?: NicknameIconFactory;
        headerBarButton?: HeaderBarButtonData;
        audioProcessor?: AudioProcessor;
        userAreaButton?: UserAreaButtonData;
        renderProfileCollection?: ProfileCollectionData;
        chatBarButtonWrapper?: ChatBarButtonWrapperData;
        renderProfileSection?: ProfileSectionData;
        /** Plugin do Vencord que o Equicord modificou. */
        isModified?: boolean;
    }
}

export { };
