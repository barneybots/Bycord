/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Temas do Bycord, vindos do catálogo em eqp.wtf/bycord/catalogo/ (fonte: Bycord-Site/src/catalogo).
// - O catálogo (poucos KB) só é buscado quando precisa: ao abrir a Galeria, ao ligar um tema ou para atualizar.
// - Ligar baixa só o CSS daquele tema, confere o hash publicado no catálogo e guarda nas configurações:
//   funciona sem internet e aparece já na abertura do Discord, sem piscar.
// - Experimentar aplica o tema por alguns segundos sem salvar nada.
// - Quem já tinha um tema ligado de antes (quando os temas vinham na build) ganha o CSS na primeira abertura.

import { isPluginEnabled } from "@api/PluginManager";
import { togglePlugin } from "@bycord/hub/toggle";
import { t } from "@bycord/i18n";
import { bycordSettings } from "@bycord/settings";
import { Logger } from "@utils/Logger";
import { showToast } from "@webpack/common";

import Plugins from "~plugins";

export const CATALOG_BASE = BYCORD_SITE + "catalogo/";
const MAX_CSS = 256 * 1024;
const STYLE_PREFIX = "bycord-theme-";
const TRY_ID = "experimentar";
export const TRY_SECONDS = 15;

const logger = new Logger("BycordThemes", "#a78bfa");

export type ThemeOption = "wallpaper" | "accent";

export interface CatalogTheme {
    id: string;
    name: string;
    author: string;
    version: number;
    description: { pt: string; en: string; };
    tags: string[];
    /** Temas que trocam a paleta inteira brigam entre si: só um desses por vez. */
    palette: boolean;
    options: ThemeOption[];
    /** Cor de destaque padrão do tema (para o seletor de cor). */
    accent: string;
    /** Cores principais: fundo, painel, destaque, texto. */
    colors: string[];
    css: string;
    hash: string;
    size: number;
    previa: string;
    mini: string;
    /** Plugins que o tema precisa (ligados junto com ele). Ex.: Balões usa o ThemeAttributes para saber quais mensagens são suas. */
    requires?: string[];
    /** Feito para o tema Claro do Discord. */
    light?: boolean;
}

export interface Catalog {
    version: number;
    tags: Record<string, { pt: string; en: string; }>;
    themes: CatalogTheme[];
}

/** O que fica guardado de um tema ligado. */
export interface InstalledTheme {
    id: string;
    name: string;
    version: number;
    hash: string;
    palette: boolean;
    options: ThemeOption[];
    accent: string;
    css: string;
    requires?: string[];
    light?: boolean;
}

export const assetUrl = (path: string) => CATALOG_BASE + path;

/* ---------------- Catálogo ---------------- */

let catalogPromise: Promise<Catalog> | null = null;

function isCatalog(x: any): x is Catalog {
    return x && typeof x === "object" && Array.isArray(x.themes) && x.themes.every((th: any) =>
        typeof th?.id === "string" && /^[a-z0-9-]{1,40}$/.test(th.id)
        && typeof th.name === "string" && typeof th.css === "string" && typeof th.hash === "string"
        && typeof th.version === "number" && Array.isArray(th.tags));
}

/** Busca o catálogo (uma vez por sessão; `force` busca de novo). */
export function loadCatalog(force = false): Promise<Catalog> {
    if (force || !catalogPromise) {
        const promise = fetch(assetUrl("catalogo.json"), { cache: "no-cache" })
            .then(r => {
                if (!r.ok) throw new Error(`catálogo respondeu ${r.status}`);
                return r.json();
            })
            .then(json => {
                if (!isCatalog(json)) throw new Error("catálogo em formato inesperado");
                return json;
            });
        catalogPromise = promise;
        promise.catch(() => { if (catalogPromise === promise) catalogPromise = null; });
    }
    return catalogPromise;
}

async function sha256Prefix(text: string) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 16);
}

/** Baixa o CSS de um tema e confere se é o mesmo que o catálogo publicou. */
async function fetchCss(theme: CatalogTheme): Promise<string> {
    const r = await fetch(assetUrl(theme.css), { cache: "no-cache" });
    if (!r.ok) throw new Error(`${theme.id}: o CSS respondeu ${r.status}`);
    const css = await r.text();
    if (css.length > MAX_CSS) throw new Error(`${theme.id}: CSS grande demais`);
    if (await sha256Prefix(css) !== theme.hash) throw new Error(`${theme.id}: o CSS não bate com o catálogo`);
    return css;
}

/* ---------------- Aplicar ---------------- */

function setStyle(id: string, css: string | null) {
    const elId = STYLE_PREFIX + id;
    let el = document.getElementById(elId) as HTMLStyleElement | null;
    if (css == null) {
        el?.remove();
        return;
    }
    if (!el) {
        el = document.createElement("style");
        el.id = elId;
        (document.head ?? document.documentElement).append(el);
    }
    if (el.textContent !== css) el.textContent = css;
}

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

export const enabledThemes = (): string[] => bycordSettings.store.themes ?? [];
export const installedTheme = (id: string): InstalledTheme | undefined => bycordSettings.store.themeCache?.[id];

/**
 * Cópia simples dos temas guardados. Não dá para espalhar `store.themeCache` direto: cada tema lá dentro
 * vem como proxy das configurações, e o Discord não consegue salvar proxy ("An object could not be cloned").
 */
const themeCacheCopy = (): Record<string, InstalledTheme> => JSON.parse(JSON.stringify(bycordSettings.plain.themeCache ?? {}));

/** Liga os estilos dos temas escolhidos (com o CSS guardado) e tira o resto. */
export function applyThemes() {
    const enabled = new Set(enabledThemes());
    const hidden = tryState?.hidden ?? [];
    for (const el of document.querySelectorAll(`style[id^="${STYLE_PREFIX}"]`)) {
        const id = el.id.slice(STYLE_PREFIX.length);
        if (id !== TRY_ID && (!enabled.has(id) || hidden.includes(id))) el.remove();
    }
    const missing: string[] = [];
    for (const id of enabled) {
        const cached = installedTheme(id);
        if (!cached) missing.push(id);
        else if (!hidden.includes(id)) setStyle(id, cached.css);
    }
    applyVars();
    if (missing.length) void installMissing(missing);
}

let installingMissing = false;
/** Temas ligados sem CSS guardado (ex.: vindos de uma versão antiga do Bycord): busca no catálogo. */
async function installMissing(ids: string[]) {
    if (installingMissing) return;
    installingMissing = true;
    try {
        const catalog = await loadCatalog();
        for (const id of ids) {
            const theme = catalog.themes.find(th => th.id === id);
            if (!theme) continue;
            try {
                await install(theme);
            } catch (e) {
                logger.warn(`Não consegui baixar o tema ${id}`, e);
            }
        }
    } catch (e) {
        logger.warn("Não consegui buscar o catálogo para os temas ligados", e);
    } finally {
        installingMissing = false;
    }
    if (ids.some(id => installedTheme(id))) applyThemes();
}

async function install(theme: CatalogTheme) {
    const css = await fetchCss(theme);
    const entry: InstalledTheme = {
        id: theme.id, name: theme.name, version: theme.version, hash: theme.hash,
        palette: !!theme.palette, options: theme.options ?? [], accent: theme.accent, css,
        requires: theme.requires ?? [], light: !!theme.light,
    };
    bycordSettings.store.themeCache = { ...themeCacheCopy(), [theme.id]: entry };
}

/** Atualiza o CSS dos temas ligados quando o catálogo publica uma versão nova. */
export async function updateInstalledThemes() {
    const ids = enabledThemes();
    if (!ids.length) return;
    const catalog = await loadCatalog(true);
    let changed = false;
    for (const id of ids) {
        const theme = catalog.themes.find(th => th.id === id);
        const cached = installedTheme(id);
        if (!theme || (cached && cached.hash === theme.hash)) continue;
        try {
            await install(theme);
            changed = true;
            logger.info(`Tema ${theme.name} atualizado para a versão ${theme.version}`);
        } catch (e) {
            logger.warn(`Não consegui atualizar o tema ${id}`, e);
        }
    }
    if (changed) applyThemes();
}

/** Liga ou desliga um tema. Ligar baixa o CSS se ainda não estiver guardado. */
export async function setThemeEnabled(id: string, on: boolean, theme?: CatalogTheme) {
    let list = enabledThemes().filter(x => x !== id);
    if (on) {
        if (!installedTheme(id)) {
            const meta = theme ?? (await loadCatalog()).themes.find(th => th.id === id);
            if (!meta) throw new Error(`o tema ${id} não está no catálogo`);
            await install(meta);
        }
        enableRequiredPlugins(installedTheme(id)?.requires ?? []);
        // Só um tema de paleta por vez.
        if (installedTheme(id)?.palette) list = list.filter(x => !installedTheme(x)?.palette);
        list.push(id);
    }
    bycordSettings.store.themes = list;
    // O que não está ligado não precisa ficar guardado.
    const cache = themeCacheCopy();
    for (const key of Object.keys(cache)) if (!list.includes(key)) delete cache[key];
    bycordSettings.store.themeCache = cache;
    if (tryState?.id === id) stopTry();
    applyThemes();
}

/** Liga os plugins que o tema precisa. Os que mexem no Discord por patch só valem depois de reiniciar. */
function enableRequiredPlugins(names: string[]) {
    for (const name of names) {
        const plugin = Plugins[name];
        if (!plugin || isPluginEnabled(name)) continue;
        togglePlugin(plugin, () => showToast({ text: t("themes.restartRequired", { name }), variant: "default" }));
    }
}

export function setThemeVar(name: ThemeOption, value: string) {
    bycordSettings.store.themeVars = { ...bycordSettings.plain.themeVars, [name]: value };
    applyVars();
}

export function disableAllThemes() {
    stopTry();
    for (const el of document.querySelectorAll(`style[id^="${STYLE_PREFIX}"]`)) el.remove();
    document.documentElement.style.removeProperty("--bycord-wallpaper");
    document.documentElement.style.removeProperty("--bycord-accent");
}

/* ---------------- Experimentar ---------------- */

interface TryState {
    id: string;
    endsAt: number;
    timer: ReturnType<typeof setTimeout>;
    /** Temas de paleta ligados que ficam de lado enquanto experimenta outro de paleta. */
    hidden: string[];
}
let tryState: TryState | null = null;
const tryListeners = new Set<() => void>();
const notifyTry = () => tryListeners.forEach(l => l());

export const getTryState = () => tryState && { id: tryState.id, endsAt: tryState.endsAt };
export function onTryChange(listener: () => void) {
    tryListeners.add(listener);
    return () => void tryListeners.delete(listener);
}

/** Aplica o tema por alguns segundos, sem salvar. */
export async function tryTheme(theme: CatalogTheme, seconds = TRY_SECONDS) {
    const css = installedTheme(theme.id)?.css ?? await fetchCss(theme);
    stopTry();
    const hidden = theme.palette ? enabledThemes().filter(id => id !== theme.id && installedTheme(id)?.palette) : [];
    tryState = { id: theme.id, endsAt: Date.now() + seconds * 1000, timer: setTimeout(stopTry, seconds * 1000), hidden };
    applyThemes();
    setStyle(TRY_ID, css);
    notifyTry();
}

export function stopTry() {
    if (!tryState) return;
    clearTimeout(tryState.timer);
    tryState = null;
    setStyle(TRY_ID, null);
    applyThemes();
    notifyTry();
}
