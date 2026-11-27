/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "@bycord/hub/hub.css";
import "./home.css";

import { isPluginEnabled } from "@api/PluginManager";
import { useSettings } from "@api/Settings";
import { CHANGELOG } from "@bycord/changelog";
import { getPluginIssues } from "@bycord/health";
import { useHealth } from "@bycord/hub/useHealth";
import { t, useLang } from "@bycord/i18n";
import { openOnboarding } from "@bycord/onboarding/Onboarding";
import { bycordSettings } from "@bycord/settings";
import { BIcon, CommunityIcon, IconName } from "@bycord/ui/icons";
import { SettingsTab, wrapTab } from "@components/settings/tabs/BaseTab";
import { gitHash, gitRemote } from "@shared/vencordUserAgent";
import { openInviteModal } from "@utils/discord";
import { classes } from "@utils/misc";
import { relaunch } from "@utils/native";
import { checkForUpdates, isOutdated } from "@utils/updater";
import { SettingsRouter, useEffect, UserStore, useState } from "@webpack/common";

import Plugins from "~plugins";

export const BYTO_IMAGE = "https://raw.githubusercontent.com/barneybots/Bycord/main/docs/marca/bycord-mascote-transparente.png";

const COMMUNITY_INVITE = "eqp";

/** Abre o convite dentro do Discord; se não der, abre no navegador. */
function joinCommunity() {
    openInviteModal(COMMUNITY_INVITE).catch(() => VencordNative.native.openExternal(`https://discord.gg/${COMMUNITY_INVITE}`));
}

type UpdateState = "checking" | "available" | "none" | "error" | "disabled";

function useUpdateState(): UpdateState {
    const [state, setState] = useState<UpdateState>(IS_UPDATER_DISABLED ? "disabled" : (isOutdated ? "available" : "checking"));
    useEffect(() => {
        if (IS_UPDATER_DISABLED || isOutdated) return;
        let alive = true;
        checkForUpdates()
            .then(outdated => alive && setState(outdated ? "available" : "none"))
            .catch(() => alive && setState("error"));
        return () => { alive = false; };
    }, []);
    return state;
}

function open(panel: string) {
    try {
        SettingsRouter.openUserSettings(`${panel}_panel`);
    } catch { }
}

function Stat({ icon, value, label, tone }: { icon: IconName; value: number; label: string; tone?: "accent" | "danger"; }) {
    return (
        <div className={classes("by-home-stat", tone && `by-home-stat-${tone}`)}>
            <BIcon name={icon} size={18} />
            <strong>{value}</strong>
            <span>{label}</span>
        </div>
    );
}

function HomeTab() {
    const lang = useLang();
    const settings = useSettings();
    const { themes, language } = bycordSettings.use(["themes", "language"]);
    useHealth();
    const update = useUpdateState();

    const user = UserStore.getCurrentUser();
    const name = user?.globalName || user?.username;
    const listable = Object.values(Plugins).filter(p => !p.hidden && !p.required && !(p.name.endsWith("API") && !p.settings));
    const enabled = listable.filter(p => isPluginEnabled(p.name)).length;
    const issues = Object.values(Plugins).filter(p => isPluginEnabled(p.name) && getPluginIssues(p.name).length > 0).length;
    void settings;

    const quick: { icon: IconName; label: string; onClick: () => void; }[] = [
        { icon: "puzzle", label: t("home.quick.plugins"), onClick: () => open("vencord_plugins") },
        { icon: "brush", label: t("home.quick.themes"), onClick: () => open("vencord_themes") },
        { icon: "code", label: t("home.quick.quickCss"), onClick: () => VencordNative.quickCss.openEditor() },
        ...(!IS_WEB ? [{ icon: "folder" as IconName, label: t("home.quick.folder"), onClick: () => VencordNative.settings.openFolder() }] : []),
        { icon: "refresh", label: t("home.quick.restart"), onClick: () => IS_WEB ? location.reload() : relaunch() },
        { icon: "compass", label: t("home.quick.tour"), onClick: openOnboarding },
        { icon: "github", label: t("home.quick.github"), onClick: () => VencordNative.native.openExternal(`https://github.com/${gitRemote}`) },
    ];

    const updateText: Record<UpdateState, string> = {
        checking: t("home.update.checking"),
        available: t("home.update.available"),
        none: t("home.update.none"),
        error: t("home.update.error"),
        disabled: t("home.update.disabled"),
    };

    return (
        <SettingsTab>
            <div className="by-hub by-home">
                <section className="by-home-hero">
                    <div className="by-home-hero-text">
                        <span className="by-home-eyebrow"><BIcon name="sparkles" size={14} /> Bycord</span>
                        <h2>{name ? t("home.hello", { name }) : t("home.helloAnon")}</h2>
                        <p>{t("home.subtitle")}</p>
                        <div className="by-home-lang" role="group" aria-label={t("home.language")}>
                            <BIcon name="globe" size={16} />
                            <div className="by-segmented">
                                {(["auto", "pt", "en"] as const).map(l => (
                                    <button
                                        key={l}
                                        className={classes(language === l && "by-seg-on")}
                                        onClick={() => bycordSettings.store.language = l}
                                    >
                                        {l === "auto" ? t("tour.language.auto") : l === "pt" ? "Português" : "English"}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                    <img className="by-home-byto" src={BYTO_IMAGE} alt="" onError={e => (e.currentTarget.style.display = "none")} />
                </section>

                <section className="by-home-stats">
                    <Stat icon="power" value={enabled} label={t("home.stat.enabled")} tone="accent" />
                    <Stat icon="puzzle" value={listable.length} label={t("home.stat.total")} />
                    <Stat icon="alert" value={issues} label={t("home.stat.issues")} tone={issues ? "danger" : undefined} />
                    <Stat icon="brush" value={themes?.length ?? 0} label={t("home.stat.themes")} />
                </section>

                <section className={classes("by-home-update", `by-home-update-${update}`)}>
                    <span className="by-icon-tile"><BIcon name={update === "available" ? "sparkles" : update === "error" ? "alert" : "check"} /></span>
                    <div>
                        <strong>{updateText[update]}</strong>
                        <span>{t("home.version")} {gitHash.slice(0, 7)} · {t("home.basedOn", { v: VERSION })}</span>
                    </div>
                    {update === "available" && (
                        <button className="by-button by-button-primary" onClick={() => open("vencord_updater")}>{t("home.update.go")}</button>
                    )}
                </section>

                <section className="by-home-community">
                    <span className="by-home-community-icon"><CommunityIcon size={26} /></span>
                    <div>
                        <strong>{t("home.community.title")}</strong>
                        <span>{t("home.community.text")}</span>
                        <code>discord.gg/{COMMUNITY_INVITE}</code>
                    </div>
                    <button className="by-button by-button-primary" onClick={joinCommunity}>
                        {t("home.community.join")} <BIcon name="arrowRight" size={16} />
                    </button>
                </section>

                <div className="by-home-columns">
                    <section>
                        <h4>{t("home.quick")}</h4>
                        <div className="by-home-quick">
                            {quick.map(q => (
                                <button key={q.label} className="by-home-quick-item" onClick={q.onClick}>
                                    <BIcon name={q.icon} size={18} />
                                    <span>{q.label}</span>
                                    <BIcon name="arrowRight" size={14} className="by-home-arrow" />
                                </button>
                            ))}
                        </div>
                    </section>

                    <section>
                        <h4>{t("home.news")}</h4>
                        <div className="by-home-news">
                            {CHANGELOG.map(entry => (
                                <article key={entry.title.en}>
                                    <div className="by-home-news-head">
                                        <strong>{entry.title[lang]}</strong>
                                        <time>{new Date(entry.date + "T12:00:00").toLocaleDateString(lang === "pt" ? "pt-BR" : "en-US")}</time>
                                    </div>
                                    <ul>
                                        {entry.items.map(item => <li key={item.en}>{item[lang]}</li>)}
                                    </ul>
                                </article>
                            ))}
                        </div>
                    </section>
                </div>

                <p className="by-home-credits">{t("home.credits")}</p>
            </div>
        </SettingsTab>
    );
}

export default wrapTab(HomeTab, "Home");
