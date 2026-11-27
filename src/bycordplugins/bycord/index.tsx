/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Plugin interno do Bycord: temas, modo de segurança, primeira abertura e aviso de plugins quebrados.

import { showNotice } from "@api/Notices";
import { isPluginEnabled } from "@api/PluginManager";
import { Settings } from "@api/Settings";
import { getPluginIssues, getPluginsWithIssues } from "@bycord/health";
import { t } from "@bycord/i18n";
import { checkNewPlugins, openNewPluginsModal } from "@bycord/newPlugins";
import { openOnboarding } from "@bycord/onboarding/Onboarding";
import { confirmBoot, safeMode } from "@bycord/safeMode";
import { bycordSettings } from "@bycord/settings";
import { applyThemes, disableAllThemes, updateInstalledThemes } from "@bycord/themes";
import { BycordDevs } from "@utils/constants";
import definePlugin from "@utils/types";
import { SettingsRouter } from "@webpack/common";
import { getBuildNumber } from "@webpack/patcher";

import Plugins from "~plugins";

let connected = false;

function openHub() {
    try { SettingsRouter.openUserSettings("vencord_plugins_panel"); } catch { }
}

/** Avisa (uma vez por versão do Discord) sobre plugins ligados que não encaixaram, e desliga se a pessoa pediu. */
function checkBrokenPlugins() {
    const broken = getPluginsWithIssues().filter(name =>
        Plugins[name] && !Plugins[name].required && isPluginEnabled(name) && getPluginIssues(name).length > 0
    );
    if (!broken.length) return;

    if (bycordSettings.store.autoDisableBroken) {
        for (const name of broken) {
            const s = Settings.plugins[name];
            if (s) s.enabled = false;
        }
        showNotice({
            message: t("broken.notice.disabled", { names: broken.join(", ") }),
            buttonText: t("broken.notice.open"),
            callback: ({ dismiss }) => { dismiss(); openHub(); },
        });
        return;
    }

    const build = Number(getBuildNumber()) || 0;
    const seen = { ...bycordSettings.store.notifiedBroken };
    const fresh = broken.filter(name => seen[name] !== build);
    if (!fresh.length) return;
    for (const name of fresh) seen[name] = build;
    bycordSettings.store.notifiedBroken = seen;

    showNotice({
        message: fresh.length === 1
            ? t("broken.notice.one", { name: fresh[0] })
            : t("broken.notice.many", { n: fresh.length }),
        buttonText: t("broken.notice.open"),
        callback: ({ dismiss }) => { dismiss(); openHub(); },
    });
}

let updateTimer: ReturnType<typeof setTimeout> | undefined;

export default definePlugin({
    name: "Bycord",
    description: "Recursos do Bycord: Central de Plugins, temas, modo de segurança e primeira abertura.",
    authors: [BycordDevs.barneybots],
    required: true,
    hidden: true,
    settings: bycordSettings,

    start() {
        if (safeMode.active) disableAllThemes();
        else {
            applyThemes();
            // Temas ligados: confere no catálogo se saiu versão nova (depois que o Discord já abriu).
            updateTimer = setTimeout(() => updateInstalledThemes().catch(() => { }), 15_000);
        }
    },

    stop() {
        clearTimeout(updateTimer);
        disableAllThemes();
    },

    flux: {
        CONNECTION_OPEN() {
            if (connected) return;
            connected = true;

            if (safeMode.active) {
                showNotice({
                    message: t("safe.title") + ": " + t("safe.text", { n: Math.max(2, safeMode.failedBoots) }),
                    buttonText: t("broken.notice.open"),
                    callback: ({ dismiss }) => { dismiss(); openHub(); },
                });
                return;
            }

            // Ficou de pé por 15 s: conta como uma abertura boa para o modo de segurança.
            setTimeout(confirmBoot, 15_000);
            setTimeout(checkBrokenPlugins, 20_000);

            if (!bycordSettings.store.onboardingDone) setTimeout(openOnboarding, 4_000);

            // Plugins que chegaram com uma atualização: mostra a janela (não junto com a primeira abertura).
            setTimeout(() => {
                checkNewPlugins()
                    .then(fresh => { if (fresh.length && bycordSettings.store.onboardingDone) openNewPluginsModal(fresh); })
                    .catch(() => { });
            }, 6_000);
        },
    },
});
