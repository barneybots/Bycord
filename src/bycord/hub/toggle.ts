/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Ligar/desligar um plugin, com a mesma lógica do cartão clássico do Vencord (PluginCard.tsx).

import { isPluginEnabled, pluginRequiresRestart, startDependenciesRecursive, startPlugin, stopPlugin } from "@api/PluginManager";
import { Settings } from "@api/Settings";
import { t } from "@bycord/i18n";
import { bycordSettings } from "@bycord/settings";
import { Logger } from "@utils/Logger";
import { Plugin } from "@utils/types";
import { showToast } from "@webpack/common";

const logger = new Logger("BycordHub", "#a78bfa");

/**
 * Liga ou desliga o plugin. Chama `onRestartNeeded` quando a mudança só vale depois de reiniciar.
 * Devolve o novo estado pedido.
 */
export function togglePlugin(plugin: Plugin, onRestartNeeded: (name: string) => void): boolean {
    const settings = Settings.plugins[plugin.name];
    const wasEnabled = isPluginEnabled(plugin.name);

    if (!wasEnabled) {
        const { restartNeeded, failures } = startDependenciesRecursive(plugin);
        if (failures.length) {
            logger.error(`Failed to start dependencies for ${plugin.name}: ${failures.join(", ")}`);
            showToast({ text: t("toast.depsFailed", { name: plugin.name, deps: failures.join(", ") }), variant: "critical", position: "bottom" });
            return wasEnabled;
        }
        bycordSettings.store.lastEnabledPlugin = plugin.name;

        if (restartNeeded) {
            settings.enabled = true;
            onRestartNeeded(plugin.name);
            return true;
        }
    }

    if (pluginRequiresRestart(plugin)) {
        settings.enabled = !wasEnabled;
        onRestartNeeded(plugin.name);
        return !wasEnabled;
    }

    if (wasEnabled && !plugin.started) {
        settings.enabled = false;
        return false;
    }

    const ok = wasEnabled ? stopPlugin(plugin) : startPlugin(plugin);
    if (!ok) {
        settings.enabled = false;
        showToast({ text: t(wasEnabled ? "toast.stopFailed" : "toast.startFailed", { name: plugin.name }), variant: "critical", position: "bottom" });
        return false;
    }

    settings.enabled = !wasEnabled;
    return !wasEnabled;
}
