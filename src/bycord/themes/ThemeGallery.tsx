/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Galeria de temas: lê o catálogo de eqp.wtf/bycord (só quando a aba abre). As miniaturas carregam quando aparecem
// na tela; o CSS de um tema só é baixado ao Experimentar ou Ligar.

import "@bycord/hub/hub.css";
import "./gallery.css";

import { Lang, t, useLang } from "@bycord/i18n";
import { bycordSettings } from "@bycord/settings";
import { BIcon } from "@bycord/ui/icons";
import { EmptyState, Page, PageHeader } from "@bycord/ui/kit";
import { classes } from "@utils/misc";
import { Modal, openModal, showToast, useEffect, useState } from "@webpack/common";

import { assetUrl, Catalog, CatalogTheme, getTryState, installedTheme, loadCatalog, onTryChange, setThemeEnabled, setThemeVar, stopTry, tryTheme } from ".";

type CatalogState = { status: "loading"; } | { status: "ok"; catalog: Catalog; } | { status: "error"; };

/** O catálogo de temas, com recarregar. */
export function useCatalog() {
    const [state, setState] = useState<CatalogState>({ status: "loading" });
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        let alive = true;
        setState({ status: "loading" });
        loadCatalog(attempt > 0)
            .then(catalog => alive && setState({ status: "ok", catalog }))
            .catch(() => alive && setState({ status: "error" }));
        return () => { alive = false; };
    }, [attempt]);
    return [state, () => setAttempt(a => a + 1)] as const;
}

/** Segundos que faltam do "Experimentar" (atualiza sozinho). */
function useTry() {
    const [, force] = useState(0);
    useEffect(() => {
        const off = onTryChange(() => force(x => x + 1));
        const tick = setInterval(() => getTryState() && force(x => x + 1), 500);
        return () => { off(); clearInterval(tick); };
    }, []);
    const state = getTryState();
    return state && { id: state.id, left: Math.max(0, Math.ceil((state.endsAt - Date.now()) / 1000)) };
}

const failToast = (e: unknown) => showToast({ text: t("themes.fail", { error: e instanceof Error ? e.message : String(e) }), variant: "critical" });

function ThemeOptions({ theme }: { theme: Pick<CatalogTheme, "options" | "accent">; }) {
    const { themeVars } = bycordSettings.use(["themeVars"]);
    const [wallpaper, setWallpaper] = useState(themeVars?.wallpaper ?? "");

    return (
        <div className="by-th-options">
            {theme.options?.includes("wallpaper") && (
                <label className="by-th-field">
                    <span>{t("themes.wallpaper")}</span>
                    <input
                        value={wallpaper}
                        placeholder="https://i.imgur.com/....png"
                        onChange={e => setWallpaper(e.currentTarget.value)}
                        onBlur={() => setThemeVar("wallpaper", wallpaper)}
                        onKeyDown={e => e.key === "Enter" && setThemeVar("wallpaper", wallpaper)}
                    />
                    <small>{t("themes.wallpaperHint")}</small>
                </label>
            )}
            {theme.options?.includes("accent") && (
                <label className="by-th-field by-th-field-row">
                    <span>{t("themes.accent")}</span>
                    <input
                        type="color"
                        value={/^#[0-9a-f]{6}$/i.test(themeVars?.accent ?? "") ? themeVars!.accent : theme.accent.slice(0, 7)}
                        onChange={e => setThemeVar("accent", e.currentTarget.value)}
                    />
                    {themeVars?.accent && (
                        <button className="by-icon-button" onClick={() => setThemeVar("accent", "")} aria-label="Reset">
                            <BIcon name="refresh" size={14} />
                        </button>
                    )}
                </label>
            )}
        </div>
    );
}

function openPreview(theme: CatalogTheme, lang: Lang) {
    openModal(props => (
        <Modal {...props} size="lg" title={theme.name}>
            <div className="by-th-modal">
                <img src={assetUrl(theme.previa)} alt="" width={1280} height={800} />
                <p>{theme.description[lang]}</p>
            </div>
        </Modal>
    ));
}

function ThemeCard({ theme, tags }: { theme: CatalogTheme; tags: Catalog["tags"]; }) {
    const lang = useLang();
    const { themes } = bycordSettings.use(["themes"]);
    const trying = useTry();
    const [busy, setBusy] = useState<"on" | "try" | null>(null);
    const enabled = (themes ?? []).includes(theme.id);
    const isTrying = trying?.id === theme.id;
    const conflict = !enabled && theme.palette && (themes ?? []).some(id => id !== theme.id && installedTheme(id)?.palette);

    const toggle = async () => {
        setBusy("on");
        try {
            await setThemeEnabled(theme.id, !enabled, theme);
        } catch (e) {
            failToast(e);
        } finally {
            setBusy(null);
        }
    };
    const onTry = async () => {
        if (isTrying) return stopTry();
        setBusy("try");
        try {
            await tryTheme(theme);
        } catch (e) {
            failToast(e);
        } finally {
            setBusy(null);
        }
    };

    return (
        <article className={classes("by-th-card", enabled && "by-th-card-on", isTrying && "by-th-card-trying")}>
            <button className="by-th-shot" onClick={() => openPreview(theme, lang)} aria-label={t("themes.preview")}>
                <img src={assetUrl(theme.mini)} alt="" width={480} height={300} loading="lazy" />
                <span className="by-th-zoom"><BIcon name="search" size={14} /> {t("themes.preview")}</span>
            </button>
            <div className="by-th-body">
                <div className="by-th-title">
                    <h3>{theme.name}</h3>
                    {enabled && <span className="by-chip by-chip-on"><BIcon name="check" size={12} />{t("themes.on")}</span>}
                </div>
                <span className="by-th-author">{t("themes.by", { author: theme.author })}</span>
                <p>{theme.description[lang]}</p>
                <div className="by-th-tags">
                    {theme.tags.map(tag => <span key={tag} className="by-chip">{tags[tag]?.[lang] ?? tag}</span>)}
                </div>
                {conflict && <small className="by-th-note">{t("themes.conflict")}</small>}
                {theme.light && <small className="by-th-note"><BIcon name="sparkles" size={12} /> {t("themes.light")}</small>}
                {!!theme.requires?.length && <small className="by-th-note"><BIcon name="puzzle" size={12} /> {t("themes.requires", { plugins: theme.requires.join(", ") })}</small>}
                <div className="by-th-actions">
                    <button className={classes("by-button", !enabled && "by-button-primary")} disabled={busy != null} onClick={toggle}>
                        {busy === "on" ? t("themes.downloading") : t(enabled ? "themes.turnOff" : "themes.turnOn")}
                    </button>
                    {!enabled && (
                        <button className="by-button" disabled={busy != null} onClick={onTry}>
                            {busy === "try" ? t("themes.downloading") : isTrying ? t("themes.trying", { s: trying!.left }) : t("themes.try")}
                        </button>
                    )}
                </div>
                {enabled && !!theme.options?.length && <ThemeOptions theme={theme} />}
            </div>
        </article>
    );
}

/** Sem catálogo (sem internet): lista o que está ligado neste PC, para dar para desligar. */
function InstalledOffline() {
    const { themes } = bycordSettings.use(["themes"]);
    const list = (themes ?? []).map(installedTheme).filter(Boolean);
    if (!list.length) return null;
    return (
        <section className="by-section">
            <div className="by-section-head">
                <span className="by-section-icon"><BIcon name="brush" size={18} /></span>
                <div><h3>{t("themes.installed")}</h3></div>
            </div>
            <div className="by-section-body">
                {list.map(th => (
                    <div key={th!.id} className="by-toggle-row">
                        <div className="by-toggle-text"><strong>{th!.name}</strong></div>
                        <button className="by-button" onClick={() => setThemeEnabled(th!.id, false).catch(failToast)}>{t("themes.turnOff")}</button>
                    </div>
                ))}
            </div>
        </section>
    );
}

export function ThemeGallery() {
    const lang = useLang();
    const [state, retry] = useCatalog();
    const [tag, setTag] = useState<string | null>(null);

    // Sair da aba no meio do "Experimentar" volta ao normal.
    useEffect(() => () => stopTry(), []);

    let content;
    if (state.status === "loading") {
        content = <EmptyState pose="pensando" title={t("themes.loading")} />;
    } else if (state.status === "error") {
        content = (
            <>
                <EmptyState pose="assustado" title={t("themes.error.title")} text={t("themes.error.text")}>
                    <button className="by-button by-button-primary" onClick={retry}><BIcon name="refresh" size={16} /> {t("themes.retry")}</button>
                </EmptyState>
                <InstalledOffline />
            </>
        );
    } else {
        const { catalog } = state;
        const usedTags = [...new Set(catalog.themes.flatMap(th => th.tags))];
        const visible = tag ? catalog.themes.filter(th => th.tags.includes(tag)) : catalog.themes;
        content = (
            <>
                <div className="by-chips by-th-filter">
                    <button className={classes("by-chip", !tag && "by-chip-on")} onClick={() => setTag(null)}>{t("themes.all")}</button>
                    {usedTags.map(id => (
                        <button key={id} className={classes("by-chip", tag === id && "by-chip-on")} onClick={() => setTag(tag === id ? null : id)}>
                            {catalog.tags[id]?.[lang] ?? id}
                        </button>
                    ))}
                </div>
                {visible.length
                    ? <div className="by-th-grid">{visible.map(th => <ThemeCard key={th.id} theme={th} tags={catalog.tags} />)}</div>
                    : <EmptyState pose="lupa" title={t("themes.empty")} />}
            </>
        );
    }

    return (
        <Page className="by-gallery">
            <PageHeader title={t("themes.gallery.title")} subtitle={t("themes.gallery.text")} mascot="caixa" />
            {content}
        </Page>
    );
}
