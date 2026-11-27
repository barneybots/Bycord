/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Equicord and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Domínios que o Equicord libera e o Vencord não (ou libera menos). Gerado por scripts/syncEquicord.mjs: não edite à mão.

const EquicordCsp: Record<string, string[]> = {
    "aiapi.serversmp.xyz": ["connect-src"],
    "api.spotify.com": ["connect-src"],
    "api.stats.fm": ["connect-src"],
    "api.thecatapi.com": ["connect-src"],
    "api.thedogapi.com": ["connect-src"],
    "audio-ssl.itunes.apple.com": ["connect-src", "img-src", "media-src"],
    "avatars.githubusercontent.com": ["connect-src", "img-src"],
    "backend.aliucord.com": ["connect-src", "img-src"],
    "cdn.discordapp.com": ["media-src"],
    "dc.songspotlight.nexpid.xyz": ["connect-src"],
    "embed.sammcheese.net": ["connect-src"],
    "embed.tidal.com": ["frame-src"],
    "encrypting.host": ["connect-src"],
    "equicord.org": ["connect-src", "img-src"],
    "*.equicord.org": ["connect-src", "img-src"],
    "file.coffee": ["connect-src", "img-src"],
    "fonts.google.com": ["connect-src"],
    "fonts.googleapis.com": ["connect-src"],
    "fonts.gstatic.com": ["connect-src", "style-src", "font-src"],
    "gb.obamabot.me": ["connect-src", "img-src"],
    "github.com": ["media-src"],
    "*.hf.co": ["connect-src"],
    "huggingface.co": ["connect-src"],
    "*.huggingface.co": ["connect-src"],
    "images-ext-1.discordapp.net": ["connect-src", "img-src"],
    "images-ext-2.discordapp.net": ["connect-src", "img-src"],
    "lyrica.thororen.com": ["connect-src"],
    "*.mzstatic.com": ["connect-src", "img-src"],
    "nekocord.dev": ["connect-src", "img-src"],
    "nekos.best": ["connect-src"],
    "openrouter.ai": ["connect-src"],
    "paicord.llsc12.me": ["connect-src", "img-src"],
    "placeholder.nin0.dev": ["connect-src", "img-src"],
    "raw.githubusercontent.com": ["media-src"],
    "*.scdn.co": ["connect-src", "img-src", "media-src"],
    "shiggy.thororen.com": ["connect-src", "img-src"],
    "*.sndcdn.com": ["connect-src", "img-src", "media-src"],
    "st.ayaka.one": ["connect-src", "img-src"],
    "static.klipy.com": ["connect-src", "img-src", "media-src"],
    "sysspa.alyxia.dev": ["connect-src", "img-src"],
    "*.tidal.com": ["connect-src", "img-src", "media-src"],
    "timezone.creations.works": ["connect-src"],
    "translate.googleapis.com": ["connect-src"],
    "twemoji.maxcdn.com": ["connect-src", "img-src"],
    "ws://127.0.0.1:*": ["connect-src"],
    "ws://localhost:*": ["connect-src"],
    "www.reddit.com": ["connect-src"],
};

/** Soma os domínios do Equicord à lista do Vencord, sem tirar nada dela. */
export function addEquicordCsp(policies: Record<string, string[]>) {
    for (const [host, directives] of Object.entries(EquicordCsp)) {
        policies[host] = [...new Set([...(policies[host] ?? []), ...directives])];
    }
}
