/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import type { InstalledTheme } from "@bycord/themes";
import { OptionType } from "@utils/types";

// Configurações do próprio Bycord. Ficam no plugin interno "Bycord" (src/plugins/_core/bycord.tsx).
export const bycordSettings = definePluginSettings({
    language: {
        type: OptionType.SELECT,
        description: "Idioma do Bycord / Bycord language",
        options: [
            { label: "Automático (igual ao Discord)", value: "auto", default: true },
            { label: "Português", value: "pt" },
            { label: "English", value: "en" },
        ],
    },
    pluginView: {
        type: OptionType.SELECT,
        description: "Tela de plugins",
        options: [
            { label: "Central de Plugins", value: "hub", default: true },
            { label: "Visual clássico", value: "classic" },
        ],
    },
    hubLayout: {
        type: OptionType.SELECT,
        description: "Layout da Central de Plugins",
        options: [
            { label: "Grade", value: "grid", default: true },
            { label: "Lista", value: "list" },
        ],
    },
    autoDisableBroken: {
        type: OptionType.BOOLEAN,
        description: "Desligar sozinho plugins que quebrarem depois de uma atualização do Discord",
        default: false,
    },
    safeMode: {
        type: OptionType.BOOLEAN,
        description: "Modo de segurança: se o Discord falhar ao abrir 2 vezes seguidas, abrir com os plugins desligados",
        default: true,
    },
    themes: {
        type: OptionType.CUSTOM,
        description: "Temas do Bycord ligados",
        default: [] as string[],
    },
    themeVars: {
        type: OptionType.CUSTOM,
        description: "Ajustes dos temas (variáveis)",
        default: {} as Record<string, string>,
    },
    themeCache: {
        type: OptionType.CUSTOM,
        description: "CSS dos temas ligados, baixado do catálogo (para funcionar sem internet e sem piscar ao abrir)",
        default: {} as Record<string, InstalledTheme>,
    },
    onboardingDone: {
        type: OptionType.CUSTOM,
        description: "Primeira abertura concluída",
        default: false,
    },
    lastEnabledPlugin: {
        type: OptionType.CUSTOM,
        description: "Último plugin ligado (para o modo de segurança)",
        default: "",
    },
    notifiedBroken: {
        type: OptionType.CUSTOM,
        description: "Plugins quebrados já avisados (por versão do Discord)",
        default: {} as Record<string, number>,
    },
});
