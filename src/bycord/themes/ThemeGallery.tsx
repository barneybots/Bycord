/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "@bycord/hub/hub.css";
import "./gallery.css";

import { t, useLang } from "@bycord/i18n";
import { bycordSettings } from "@bycord/settings";
import { BIcon } from "@bycord/ui/icons";
import { classes } from "@utils/misc";
import { useState } from "@webpack/common";

import { BycordTheme, getTheme, setThemeEnabled, setThemeVar, THEMES } from ".";

/** Miniatura de um Discord desenhada com as cores do tema. */
export function ThemePreview({ theme }: { theme: BycordTheme; }) {
    const [bg, panel, accent, text] = theme.preview;
    return (
        <div className="by-th-preview" style={{ background: bg }} aria-hidden="true">
            <div className="by-th-guilds">
                {[0, 1, 2].map(i => <span key={i} style={{ background: i === 0 ? accent : panel }} />)}
            </div>
            <div className="by-th-sidebar" style={{ background: panel }}>
                {[70, 50, 60].map(w => <span key={w} style={{ width: `${w}%`, background: text, opacity: 0.35 }} />)}
            </div>
            <div className="by-th-chat" style={{ background: panel }}>
                {[80, 60, 72].map((w, i) => (
                    <div key={w} className="by-th-msg">
                        <i style={{ background: i === 1 ? accent : text, opacity: i === 1 ? 1 : 0.5 }} />
                        <span style={{ width: `${w}%`, background: text, opacity: 0.4 }} />
                    </div>
                ))}
                <div className="by-th-input" style={{ borderColor: accent }} />
            </div>
        </div>
    );
}

function ThemeOptions({ theme }: { theme: BycordTheme; }) {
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
                        value={/^#[0-9a-f]{6}$/i.test(themeVars?.accent ?? "") ? themeVars!.accent : theme.preview[2].slice(0, 7)}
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

export function ThemeGallery() {
    const lang = useLang();
    const { themes } = bycordSettings.use(["themes"]);
    const on = new Set(themes ?? []);

    return (
        <div className="by-hub by-gallery">
            <header className="by-hub-head">
                <div>
                    <h2>{t("themes.gallery.title")}</h2>
                    <p>{t("themes.gallery.text")}</p>
                </div>
            </header>
            <div className="by-th-grid">
                {THEMES.map(theme => {
                    const enabled = on.has(theme.id);
                    const conflict = !enabled && theme.palette && [...on].some(id => getTheme(id)?.palette);
                    return (
                        <article key={theme.id} className={classes("by-th-card", enabled && "by-th-card-on")}>
                            <ThemePreview theme={theme} />
                            <div className="by-th-body">
                                <div className="by-th-title">
                                    <h3>{theme.name}</h3>
                                    {enabled && <span className="by-chip by-chip-on"><BIcon name="check" size={12} />{t("themes.on")}</span>}
                                </div>
                                <p>{theme.description[lang]}</p>
                                {conflict && <small className="by-th-note">{t("themes.conflict")}</small>}
                                <button
                                    className={classes("by-button", !enabled && "by-button-primary")}
                                    onClick={() => setThemeEnabled(theme.id, !enabled)}
                                >
                                    {t(enabled ? "themes.turnOff" : "themes.turnOn")}
                                </button>
                                {enabled && !!theme.options?.length && <ThemeOptions theme={theme} />}
                            </div>
                        </article>
                    );
                })}
            </div>
        </div>
    );
}
