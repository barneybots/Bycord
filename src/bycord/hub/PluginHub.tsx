/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./hub.css";

import { isPluginEnabled } from "@api/PluginManager";
import { useSettings } from "@api/Settings";
import { getPluginIssues } from "@bycord/health";
import { pluginDescription, t, tn, useLang } from "@bycord/i18n";
import { isNewPlugin, listablePlugins, takeHubShow, useNewPlugins } from "@bycord/newPlugins";
import { exitSafeMode, safeMode } from "@bycord/safeMode";
import { bycordSettings } from "@bycord/settings";
import { BIcon, IconName } from "@bycord/ui/icons";
import { EmptyState, Mascot } from "@bycord/ui/kit";
import ErrorBoundary from "@components/ErrorBoundary";
import { SourceBadge } from "@components/settings/PluginBadge";
import { Switch } from "@components/Switch";
import { ChangeList } from "@utils/ChangeList";
import { classes } from "@utils/misc";
import { promptToRestart } from "@utils/promptToRestart";
import { useCleanupEffect } from "@utils/react";
import { Plugin } from "@utils/types";
import { showToast, useCallback, useEffect, useMemo, useReducer, useRef, useState } from "@webpack/common";

import Plugins, { PluginMeta } from "~plugins";

import { CATEGORIES, categoriesOf, Category, mainCategoryOf, OTHER_CATEGORY } from "./categories";
import { PluginPanel } from "./PluginPanel";
import { togglePlugin } from "./toggle";
import { useHealth } from "./useHealth";

type Show = "all" | "new" | "enabled" | "disabled" | "favorites" | "issues";
type Source = "vencord" | "equicord" | "bycord" | "user";

const SHOW: { id: Show; label: Parameters<typeof t>[0]; icon: IconName; }[] = [
    { id: "all", label: "filter.all", icon: "apps" },
    { id: "new", label: "filter.new", icon: "sparkles" },
    { id: "enabled", label: "filter.enabled", icon: "power" },
    { id: "disabled", label: "filter.disabled", icon: "powerOff" },
    { id: "favorites", label: "filter.favorites", icon: "star" },
    { id: "issues", label: "filter.issues", icon: "alert" },
];

const SOURCES: { id: Source; label: string; }[] = [
    { id: "vencord", label: "Vencord" },
    { id: "equicord", label: "Equicord" },
    { id: "bycord", label: "Bycord" },
    { id: "user", label: "Userplugins" },
];

function SafeModeBanner() {
    const last = bycordSettings.store.lastEnabledPlugin;
    const lastExists = !!last && !!Plugins[last];
    return (
        <div className="by-callout by-callout-warning by-safe">
            <Mascot pose="assustado" size={72} className="by-safe-mascot" />
            <div className="by-safe-body">
                <strong>{t("safe.title")}</strong>
                <span>{t("safe.text", { n: Math.max(2, safeMode.failedBoots) })}</span>
                {lastExists && <span>{t("safe.last", { name: last })}</span>}
                <div className="by-safe-actions">
                    {lastExists && (
                        <button
                            className="by-button by-button-primary"
                            onClick={() => {
                                const s = Vencord.Settings.plugins[last];
                                if (s) s.enabled = false;
                                exitSafeMode();
                            }}
                        >
                            {t("safe.disableLast", { name: last })}
                        </button>
                    )}
                    <button className="by-button" onClick={exitSafeMode}>{t("safe.exit")}</button>
                </div>
            </div>
        </div>
    );
}

function PluginCard({ plugin, on, locked, layout, selected, pendingRestart, onOpen, onToggle, onFavorite, favorite }: {
    plugin: Plugin;
    on: boolean;
    locked: boolean;
    layout: "grid" | "list";
    selected: boolean;
    pendingRestart: boolean;
    favorite: boolean;
    onOpen: () => void;
    onToggle: () => void;
    onFavorite: () => void;
}) {
    const lang = useLang();
    const category = mainCategoryOf(plugin);
    const hasIssues = getPluginIssues(plugin.name).length > 0;
    const hasSettings = !!plugin.settings && Object.keys(plugin.settings.def).length > 0;
    const isNew = isNewPlugin(plugin.name);

    return (
        <div
            className={classes("by-card", `by-card-${layout}`, on && "by-card-on", selected && "by-card-selected", hasIssues && "by-card-issue")}
            onClick={onOpen}
        >
            <span className="by-icon-tile"><BIcon name={category.icon} /></span>
            <div className="by-card-main">
                <div className="by-card-title">
                    <button className="by-card-name" onClick={e => { e.stopPropagation(); onOpen(); }} aria-label={t("card.open", { name: plugin.name })}>
                        {plugin.name}
                    </button>
                    <SourceBadge source={PluginMeta[plugin.name]?.source} />
                    {isNew && <span className="by-chip by-chip-new">{t("badge.new")}</span>}
                </div>
                <p className="by-card-desc">{pluginDescription(plugin.name, plugin.description, lang)}</p>
                {(hasIssues || hasSettings || pendingRestart || locked) && (
                    <div className="by-chips">
                        {hasIssues && <span className="by-chip by-chip-danger"><BIcon name="alert" size={12} />{t("badge.broken")}</span>}
                        {pendingRestart && <span className="by-chip by-chip-warning"><BIcon name="refresh" size={12} />{t("badge.restart")}</span>}
                        {locked && <span className="by-chip">{t("badge.dependency")}</span>}
                        {hasSettings && layout === "grid" && <span className="by-chip"><BIcon name="settings" size={12} />{t("badge.settings")}</span>}
                    </div>
                )}
            </div>
            <div className="by-card-actions" onClick={e => e.stopPropagation()}>
                <button
                    className={classes("by-icon-button", "by-fav", favorite && "by-fav-on")}
                    onClick={onFavorite}
                    aria-label={t(favorite ? "card.unfavorite" : "card.favorite")}
                    aria-pressed={favorite}
                >
                    <BIcon name="star" size={16} />
                </button>
                <Switch checked={on} onChange={onToggle} disabled={locked} />
            </div>
        </div>
    );
}

export function PluginHub({ onClassic }: { onClassic: () => void; }) {
    const lang = useLang();
    const settings = useSettings();
    const hubLayout: "grid" | "list" = bycordSettings.use(["hubLayout"]).hubLayout === "list" ? "list" : "grid";
    useHealth();
    useNewPlugins();

    const [query, setQuery] = useState("");
    const [show, setShow] = useState<Show>(() => takeHubShow() ?? "all");
    const [category, setCategory] = useState<string | null>(null);
    const [source, setSource] = useState<Source | null>(null);
    const [sort, setSort] = useState<"az" | "enabled">("az");
    const [selected, setSelected] = useState<string | null>(null);
    const searchRef = useRef<HTMLInputElement>(null);

    const changesRef = useRef<ChangeList<string>>(null);
    const changes = changesRef.current ??= new ChangeList<string>();
    const [, rerender] = useReducer((n: number) => n + 1, 0);

    useCleanupEffect(() => {
        if (changes.hasChanges) {
            promptToRestart("reload", {
                title: t("restart.prompt.title"),
                subtitle: t("restart.prompt.text"),
                confirmText: t("restart.now"),
                cancelText: t("restart.later"),
            });
        }
    }, []);

    // Ctrl+K foca a busca.
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                e.stopPropagation();
                searchRef.current?.focus();
                searchRef.current?.select();
            }
        };
        document.addEventListener("keydown", onKey, true);
        return () => document.removeEventListener("keydown", onKey, true);
    }, []);

    const all = useMemo(listablePlugins, []);

    // Quem depende de quem: plugin ligado que precisa de outro trava o outro ligado.
    const dependents = useMemo(() => {
        const map: Record<string, string[]> = {};
        for (const p of Object.values(Plugins)) {
            for (const dep of p.dependencies ?? []) (map[dep] ??= []).push(p.name);
        }
        return map;
    }, []);

    const lockedBy = (p: Plugin) => p.isDependency || dependents[p.name]?.some(d => settings.plugins[d]?.enabled);

    const onRestartNeeded = useCallback((key: string) => {
        changes.handleChange(key);
        rerender();
    }, []);

    const toggle = (p: Plugin) => {
        if (safeMode.active) {
            showToast({ text: t("toast.safeModeLocked"), variant: "critical", position: "bottom" });
            return;
        }
        togglePlugin(p, name => onRestartNeeded(`${name}.enabled`));
    };

    const q = query.trim().toLowerCase();
    const matchesQuery = (p: Plugin) => !q
        || p.name.toLowerCase().includes(q)
        || (p.name.match(/[A-Z]/g)?.join("").toLowerCase() ?? "").includes(q)
        || p.description.toLowerCase().includes(q)
        || pluginDescription(p.name, p.description, lang).toLowerCase().includes(q)
        || !!p.searchTerms?.some(term => term.toLowerCase().includes(q));

    const matchesShow = (p: Plugin, s: Show) => {
        switch (s) {
            case "enabled": return isPluginEnabled(p.name);
            case "disabled": return !isPluginEnabled(p.name);
            case "favorites": return !!settings.plugins[p.name]?.isFavorite;
            case "issues": return getPluginIssues(p.name).length > 0;
            case "new": return isNewPlugin(p.name);
            default: return true;
        }
    };
    const matchesCategory = (p: Plugin, c: string | null) => !c || categoriesOf(p).some(cat => cat.id === c);
    const matchesSource = (p: Plugin, s: Source | null) => !s || PluginMeta[p.name]?.source === s;

    const visible = all
        .filter(p => matchesShow(p, show) && matchesCategory(p, category) && matchesSource(p, source) && matchesQuery(p))
        .sort((a, b) => sort === "enabled"
            ? Number(isPluginEnabled(b.name)) - Number(isPluginEnabled(a.name)) || a.name.localeCompare(b.name)
            : Number(!!settings.plugins[b.name]?.isFavorite) - Number(!!settings.plugins[a.name]?.isFavorite) || a.name.localeCompare(b.name));

    // Contadores do menu respeitam os outros filtros, para mostrar o que vai aparecer.
    const countShow = (s: Show) => all.filter(p => matchesShow(p, s) && matchesCategory(p, category) && matchesSource(p, source) && matchesQuery(p)).length;
    const countCategory = (c: Category) => all.filter(p => matchesShow(p, show) && matchesCategory(p, c.id) && matchesSource(p, source) && matchesQuery(p)).length;
    const countSource = (s: Source) => all.filter(p => matchesShow(p, show) && matchesCategory(p, category) && matchesSource(p, s) && matchesQuery(p)).length;

    const enabledCount = all.filter(p => isPluginEnabled(p.name)).length;
    const selectedPlugin = selected ? Plugins[selected] : null;
    const pendingNames = new Set(Array.from(changes, k => k.split(".")[0]));

    const clearFilters = () => {
        setQuery("");
        setShow("all");
        setCategory(null);
        setSource(null);
    };

    const categoryList = [...CATEGORIES, OTHER_CATEGORY].filter(c => countCategory(c) > 0 || category === c.id);

    return (
        <div className={classes("by-hub", selectedPlugin && "by-hub-with-panel")}>
            {safeMode.active && <SafeModeBanner />}

            <header className="by-hub-head">
                <div>
                    <h2>{t("hub.title")}</h2>
                    <p>{t("hub.subtitle")}</p>
                </div>
                <div className="by-hub-head-side">
                    <span className="by-pill by-pill-accent"><b>{enabledCount}</b> {t("filter.enabled").toLowerCase()}</span>
                    <span className="by-pill"><b>{all.length}</b> total</span>
                    <button className="by-button by-button-ghost" onClick={onClassic}>{t("hub.classic")}</button>
                </div>
            </header>

            <div className="by-hub-body">
                <nav className="by-hub-nav" aria-label={t("filter.show")}>
                    <span className="by-nav-label">{t("filter.show")}</span>
                    {SHOW.filter(s => s.id !== "new" || countShow("new") > 0 || show === "new").map(s => (
                        <button
                            key={s.id}
                            className={classes("by-nav-item", show === s.id && "by-nav-item-on", s.id === "issues" && countShow("issues") > 0 && "by-nav-item-danger")}
                            onClick={() => setShow(s.id)}
                            aria-pressed={show === s.id}
                        >
                            <BIcon name={s.icon} size={16} />
                            <span>{t(s.label)}</span>
                            <em>{countShow(s.id)}</em>
                        </button>
                    ))}

                    <span className="by-nav-label">{t("filter.categories")}</span>
                    {categoryList.map(c => (
                        <button
                            key={c.id}
                            className={classes("by-nav-item", category === c.id && "by-nav-item-on")}
                            onClick={() => setCategory(category === c.id ? null : c.id)}
                            aria-pressed={category === c.id}
                        >
                            <BIcon name={c.icon} size={16} />
                            <span>{t(c.label)}</span>
                            <em>{countCategory(c)}</em>
                        </button>
                    ))}

                    <span className="by-nav-label">{t("filter.source")}</span>
                    {SOURCES.filter(s => countSource(s.id) > 0 || source === s.id).map(s => (
                        <button
                            key={s.id}
                            className={classes("by-nav-item", source === s.id && "by-nav-item-on")}
                            onClick={() => setSource(source === s.id ? null : s.id)}
                            aria-pressed={source === s.id}
                        >
                            <span className={`by-source-dot by-source-${s.id}`} />
                            <span>{s.label}</span>
                            <em>{countSource(s.id)}</em>
                        </button>
                    ))}
                </nav>

                <section className="by-hub-main">
                    <div className="by-toolbar">
                        <label className="by-search">
                            <BIcon name="search" size={16} />
                            <input
                                ref={searchRef}
                                value={query}
                                onChange={e => setQuery(e.currentTarget.value)}
                                placeholder={t("hub.search")}
                                aria-label={t("hub.search")}
                                autoFocus
                            />
                            {query
                                ? <button className="by-icon-button" onClick={() => setQuery("")} aria-label={t("panel.close")}><BIcon name="x" size={14} /></button>
                                : <kbd>{t("hub.searchHint")}</kbd>}
                        </label>
                        <div className="by-segmented" role="group">
                            <button className={classes(sort === "az" && "by-seg-on")} onClick={() => setSort("az")}>{t("hub.sort.az")}</button>
                            <button className={classes(sort === "enabled" && "by-seg-on")} onClick={() => setSort("enabled")}>{t("hub.sort.enabled")}</button>
                        </div>
                        <div className="by-segmented" role="group">
                            <button className={classes(hubLayout === "grid" && "by-seg-on")} onClick={() => bycordSettings.store.hubLayout = "grid"} aria-label={t("hub.grid")} title={t("hub.grid")}>
                                <BIcon name="grid" size={16} />
                            </button>
                            <button className={classes(hubLayout === "list" && "by-seg-on")} onClick={() => bycordSettings.store.hubLayout = "list"} aria-label={t("hub.list")} title={t("hub.list")}>
                                <BIcon name="list" size={16} />
                            </button>
                        </div>
                    </div>

                    <p className="by-results">{tn(visible.length, "hub.results.one", "hub.results.many")}</p>

                    {visible.length === 0
                        ? (
                            <EmptyState pose="lupa" title={t("hub.empty.title")} text={t("hub.empty.text")}>
                                <button className="by-button" onClick={clearFilters}>{t("hub.clearFilters")}</button>
                            </EmptyState>
                        )
                        : (
                            <div className={`by-cards by-cards-${hubLayout}`}>
                                {visible.map(p => (
                                    <ErrorBoundary noop key={p.name}>
                                        <PluginCard
                                            plugin={p}
                                            on={isPluginEnabled(p.name)}
                                            locked={!!lockedBy(p)}
                                            layout={hubLayout}
                                            selected={selected === p.name}
                                            pendingRestart={pendingNames.has(p.name)}
                                            favorite={!!settings.plugins[p.name]?.isFavorite}
                                            onOpen={() => setSelected(selected === p.name ? null : p.name)}
                                            onToggle={() => toggle(p)}
                                            onFavorite={() => {
                                                const s = settings.plugins[p.name];
                                                if (s) s.isFavorite = !s.isFavorite;
                                            }}
                                        />
                                    </ErrorBoundary>
                                ))}
                            </div>
                        )}
                </section>

                {selectedPlugin && (
                    <ErrorBoundary message={selectedPlugin.name}>
                        <PluginPanel
                            key={selectedPlugin.name}
                            plugin={selectedPlugin}
                            enabled={isPluginEnabled(selectedPlugin.name)}
                            locked={!!lockedBy(selectedPlugin)}
                            lockedReason={lockedBy(selectedPlugin) ? t("panel.requiredBy") : undefined}
                            onToggle={() => toggle(selectedPlugin)}
                            onClose={() => setSelected(null)}
                            onRestartNeeded={key => onRestartNeeded(`${selectedPlugin.name}.${key}`)}
                            onDisableBroken={() => {
                                if (isPluginEnabled(selectedPlugin.name)) toggle(selectedPlugin);
                            }}
                        />
                    </ErrorBoundary>
                )}
            </div>

            {changes.hasChanges && (
                <div className="by-restart-bar" role="status">
                    <BIcon name="refresh" size={18} />
                    <span>{tn(changes.changeCount, "restart.text.one", "restart.text.many")}</span>
                    <button className="by-button by-button-primary" onClick={() => location.reload()}>{t("restart.now")}</button>
                </div>
            )}
        </div>
    );
}
