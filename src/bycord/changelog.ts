/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Novidades mostradas no Início do Bycord. A mais nova primeiro.
export interface ChangelogEntry {
    date: string;
    title: { pt: string; en: string; };
    items: { pt: string; en: string; }[];
}

export const CHANGELOG: ChangelogEntry[] = [
    {
        date: "2026-11-27",
        title: { pt: "Plugins do Equicord funcionando por inteiro", en: "Equicord plugins, fully working" },
        items: [
            { pt: "Botões na barra do topo e na área do usuário, seções de perfil e ícones no apelido dos plugins do Equicord agora aparecem.", en: "Header bar and user area buttons, profile sections and nickname icons from Equicord plugins now show up." },
            { pt: "47 sites que os plugins do Equicord usam (letras, tradução, fuso horário, Spotify...) liberados no Discord.", en: "47 sites Equicord plugins rely on (lyrics, translation, time zones, Spotify...) are now allowed in Discord." },
            { pt: "Novos plugins: HideServers e KeyboardNavigation.", en: "New plugins: HideServers and KeyboardNavigation." },
            { pt: "Plugins pessoais feitos para o Equicord (userplugins) agora rodam no Bycord, pelo modo Completo do instalador.", en: "Personal plugins made for Equicord (userplugins) now run on Bycord, through the installer's Full mode." },
        ],
    },
    {
        date: "2026-11-27",
        title: { pt: "Central de Plugins, temas e português", en: "Plugin Hub, themes and Portuguese" },
        items: [
            { pt: "Nova Central de Plugins com categorias, busca (Ctrl+K) e painel de detalhes.", en: "New Plugin Hub with categories, search (Ctrl+K) and a details panel." },
            { pt: "Aviso quando um plugin não encaixa numa versão nova do Discord.", en: "Warning when a plugin doesn't fit a new Discord version." },
            { pt: "Modo de segurança: se o Discord falhar ao abrir, os plugins ficam desligados.", en: "Safe mode: if Discord fails to open, plugins stay off." },
            { pt: "4 temas próprios na Galeria: Graphite, Glass, Compact e Terminal.", en: "4 original themes in the Gallery: Graphite, Glass, Compact and Terminal." },
            { pt: "O Bycord e as descrições dos plugins em português.", en: "Bycord and plugin descriptions in Portuguese." },
        ],
    },
    {
        date: "2026-11-27",
        title: { pt: "Quase todos os plugins do Equicord", en: "Almost every Equicord plugin" },
        items: [
            { pt: "194 plugins do Equicord, com selo de origem e créditos aos autores.", en: "194 Equicord plugins, with source badges and author credits." },
            { pt: "Sincronização diária com o Vencord e o Equicord.", en: "Daily sync with Vencord and Equicord." },
        ],
    },
];
