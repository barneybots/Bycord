/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Temas próprios do Bycord. Vêm dentro da build (funcionam sem internet) e são ligados como estilos
// gerenciados, então dá para ligar e desligar na hora, sem reiniciar.

import { disableStyle, enableStyle } from "@api/Styles";
import { bycordSettings } from "@bycord/settings";

import compact from "./compact.css?managed";
import glass from "./glass.css?managed";
import graphite from "./graphite.css?managed";
import terminal from "./terminal.css?managed";

export interface BycordTheme {
    id: string;
    name: string;
    description: { pt: string; en: string; };
    /** Cores para a miniatura na galeria: fundo, painel, destaque, texto. */
    preview: [string, string, string, string];
    style: string;
    /** Opções que o tema entende (viram variáveis CSS). */
    options?: ("wallpaper" | "accent")[];
    /** Temas que mudam a paleta inteira brigam entre si: só um desses por vez. */
    palette?: boolean;
}

export const THEMES: BycordTheme[] = [
    {
        id: "graphite",
        name: "Graphite",
        description: {
            pt: "A cara do Bycord: grafite profundo, o roxo da eqp nos detalhes e painéis flutuando com cantos arredondados.",
            en: "Bycord's signature look: deep graphite, eqp violet accents and floating rounded panels.",
        },
        preview: ["#0b0b0d", "#18181b", "#8b5cf6", "#fafafa"],
        style: graphite,
        options: ["accent"],
        palette: true,
    },
    {
        id: "glass",
        name: "Glass",
        description: {
            pt: "Vidro fosco sobre um papel de parede seu. Os painéis ficam translúcidos e o fundo aparece por trás.",
            en: "Frosted glass over your own wallpaper. Panels turn translucent and the background shows through.",
        },
        preview: ["#1e1b4b", "#ffffff22", "#c4b5fd", "#f5f3ff"],
        style: glass,
        options: ["wallpaper", "accent"],
        palette: true,
    },
    {
        id: "compact",
        name: "Compact",
        description: {
            pt: "Menos poluição e mais espaço: tira botões de propaganda, aperta a lista de servidores e as mensagens.",
            en: "Less clutter, more room: hides upsell buttons and tightens the server list and messages.",
        },
        preview: ["#111214", "#1e1f22", "#5865f2", "#dbdee1"],
        style: compact,
    },
    {
        id: "terminal",
        name: "Terminal",
        description: {
            pt: "Monitor antigo: fonte mono, fósforo verde, linhas de varredura e cantos retos.",
            en: "Old monitor: mono font, green phosphor, scanlines and square corners.",
        },
        preview: ["#020702", "#071107", "#39ff7a", "#b6ffcc"],
        style: terminal,
        palette: true,
    },
];

export const getTheme = (id: string) => THEMES.find(th => th.id === id);

function applyVars() {
    const vars = bycordSettings.store.themeVars ?? {};
    const root = document.documentElement;
    const wallpaper = vars.wallpaper?.trim();
    if (wallpaper && /^https:\/\/[^\s"'()]+$/.test(wallpaper)) root.style.setProperty("--bycord-wallpaper", `url("${wallpaper}")`);
    else root.style.removeProperty("--bycord-wallpaper");

    const accent = vars.accent?.trim();
    if (accent && /^#[0-9a-f]{6}$/i.test(accent)) root.style.setProperty("--bycord-accent", accent);
    else root.style.removeProperty("--bycord-accent");
}

/** Liga os estilos dos temas escolhidos e desliga o resto. */
export function applyThemes() {
    const enabled = new Set(bycordSettings.store.themes ?? []);
    for (const theme of THEMES) {
        if (enabled.has(theme.id)) enableStyle(theme.style);
        else disableStyle(theme.style);
    }
    applyVars();
}

export function setThemeEnabled(id: string, on: boolean) {
    const theme = getTheme(id);
    if (!theme) return;
    let list = (bycordSettings.store.themes ?? []).filter(x => x !== id);
    if (on) {
        // Só um tema de paleta por vez.
        if (theme.palette) list = list.filter(x => !getTheme(x)?.palette);
        list.push(id);
    }
    bycordSettings.store.themes = list;
    applyThemes();
}

export function setThemeVar(name: "wallpaper" | "accent", value: string) {
    bycordSettings.store.themeVars = { ...bycordSettings.store.themeVars, [name]: value };
    applyVars();
}

export function disableAllThemes() {
    for (const theme of THEMES) disableStyle(theme.style);
    document.documentElement.style.removeProperty("--bycord-wallpaper");
    document.documentElement.style.removeProperty("--bycord-accent");
}
