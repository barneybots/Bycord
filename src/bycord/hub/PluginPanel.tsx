/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { hasAnyVisibleSettings, isSettingHidden } from "@api/PluginManager";
import { useSettings } from "@api/Settings";
import { getPluginIssues, IssueKind } from "@bycord/health";
import { pluginDescription, settingDescription, t, useLang } from "@bycord/i18n";
import { BIcon } from "@bycord/ui/icons";
import ErrorBoundary from "@components/ErrorBoundary";
import { SourceBadge } from "@components/settings/PluginBadge";
import { OptionComponentMap } from "@components/settings/tabs/plugins/components";
import { Switch } from "@components/Switch";
import { debounce } from "@shared/debounce";
import { gitRemote } from "@shared/vencordUserAgent";
import { OptionType, Plugin } from "@utils/types";
import { User } from "@vencord/discord-types";
import { useEffect, useMemo, UserUtils, useState } from "@webpack/common";

import { PluginMeta } from "~plugins";

import { mainCategoryOf } from "./categories";

const ISSUE_TEXT: Record<IssueKind, "panel.issue.noEffect" | "panel.issue.error" | "panel.issue.start"> = {
    noEffect: "panel.issue.noEffect",
    error: "panel.issue.error",
    start: "panel.issue.start",
};

/** Link para o código do plugin no GitHub do Bycord. */
export function sourceUrl(plugin: Plugin) {
    const folder = PluginMeta[plugin.name]?.folderName ?? "";
    const path = folder.startsWith("src/") ? folder : `src/plugins/${folder}`;
    return `https://github.com/${gitRemote}/tree/main/${path}`;
}

function Authors({ plugin }: { plugin: Plugin; }) {
    const [users, setUsers] = useState<Record<string, User | null>>({});

    useEffect(() => {
        let alive = true;
        for (const author of plugin.authors.slice(0, 8)) {
            const id = author.id ? String(author.id) : "";
            if (!id || id === "0") continue;
            UserUtils.getUser(id)
                .then(user => alive && setUsers(u => ({ ...u, [id]: user })))
                .catch(() => alive && setUsers(u => ({ ...u, [id]: null })));
        }
        return () => { alive = false; };
    }, [plugin.name]);

    return (
        <div className="by-panel-authors">
            {plugin.authors.slice(0, 8).map(author => {
                const user = author.id ? users[String(author.id)] : null;
                return (
                    <div key={author.name} className="by-panel-author" title={author.name}>
                        {user
                            ? <img src={user.getAvatarURL(undefined, 64, false)} alt="" />
                            : <span className="by-panel-author-fallback">{author.name.slice(0, 1).toUpperCase()}</span>}
                        <span>{author.name}</span>
                    </div>
                );
            })}
        </div>
    );
}

function Settings({ plugin, onRestartNeeded }: { plugin: Plugin; onRestartNeeded: (key: string) => void; }) {
    const lang = useLang();
    const pluginSettings = useSettings([`plugins.${plugin.name}.*`]).plugins[plugin.name];
    const { settings } = plugin;

    if (!settings || !hasAnyVisibleSettings(plugin)) {
        return <p className="by-panel-muted">{t("panel.noSettings")}</p>;
    }

    return (
        <div className="by-panel-settings vc-plugins-settings">
            {Object.entries(settings.def).map(([key, setting]) => {
                if (setting.type === OptionType.CUSTOM) return null;
                if (isSettingHidden(settings, setting)) return null;

                const translated = "description" in setting && typeof setting.description === "string"
                    ? { ...setting, description: settingDescription(plugin.name, key, setting.description, lang) }
                    : setting;

                function onChange(value: any) {
                    const option = plugin.settings!.def[key];
                    if (!option || option.type === OptionType.CUSTOM) return;
                    pluginSettings[key] = value;
                    if (option.restartNeeded) onRestartNeeded(key);
                }

                const Component = OptionComponentMap[setting.type];
                return (
                    <ErrorBoundary noop key={key}>
                        <Component
                            id={key}
                            setting={translated as any}
                            onChange={debounce(onChange)}
                            pluginSettings={pluginSettings}
                            definedSettings={settings}
                            closePluginSettings={() => { }}
                        />
                    </ErrorBoundary>
                );
            })}
        </div>
    );
}

export function PluginPanel({ plugin, enabled, locked, lockedReason, onToggle, onClose, onRestartNeeded, onDisableBroken }: {
    plugin: Plugin;
    enabled: boolean;
    locked: boolean;
    lockedReason?: string;
    onToggle: () => void;
    onClose: () => void;
    onRestartNeeded: (key: string) => void;
    onDisableBroken: () => void;
}) {
    const lang = useLang();
    const issues = getPluginIssues(plugin.name);
    const category = useMemo(() => mainCategoryOf(plugin), [plugin.name]);
    const source = PluginMeta[plugin.name]?.source;

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [onClose]);

    return (
        <aside className="by-panel" aria-label={plugin.name}>
            <header className="by-panel-head">
                <span className="by-icon-tile"><BIcon name={category.icon} /></span>
                <div className="by-panel-title">
                    <h3>{plugin.name}</h3>
                    <SourceBadge source={source} />
                </div>
                <button className="by-icon-button" onClick={onClose} aria-label={t("panel.close")}>
                    <BIcon name="x" />
                </button>
            </header>

            <div className="by-panel-toggle">
                <span>{enabled ? t("filter.enabled") : t("filter.disabled")}</span>
                <Switch checked={enabled} onChange={onToggle} disabled={locked} />
            </div>
            {locked && lockedReason && <p className="by-panel-muted">{lockedReason}</p>}

            <p className="by-panel-desc">{pluginDescription(plugin.name, plugin.description, lang)}</p>

            {issues.length > 0 && (
                <div className="by-callout by-callout-danger">
                    <strong>{t("panel.issues.title")}</strong>
                    <span>{t("panel.issues.text")}</span>
                    <ul>
                        {issues.map((issue, i) => (
                            <li key={i}>{t(ISSUE_TEXT[issue.kind])}: <code>{issue.detail}</code></li>
                        ))}
                    </ul>
                    {enabled && !locked && (
                        <button className="by-button by-button-danger" onClick={onDisableBroken}>{t("panel.disableBroken")}</button>
                    )}
                </div>
            )}

            <section>
                <h4>{t("panel.authors")}</h4>
                <ErrorBoundary noop><Authors plugin={plugin} /></ErrorBoundary>
            </section>

            {!!plugin.settingsAboutComponent && (
                <section>
                    <ErrorBoundary noop>
                        <plugin.settingsAboutComponent />
                    </ErrorBoundary>
                </section>
            )}

            <section>
                <h4>{t("panel.settings")}</h4>
                <ErrorBoundary noop>
                    <Settings plugin={plugin} onRestartNeeded={onRestartNeeded} />
                </ErrorBoundary>
            </section>

            {source !== "user" && (
                <a className="by-panel-link" href={sourceUrl(plugin)} target="_blank" rel="noreferrer">
                    <BIcon name="github" size={16} /> {t("panel.source")}
                </a>
            )}
        </aside>
    );
}
