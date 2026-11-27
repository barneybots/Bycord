/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { t } from "@bycord/i18n";
import { bycordSettings } from "@bycord/settings";
import { BIcon } from "@bycord/ui/icons";
import { PluginsTab as ClassicPluginsTab } from "@components/settings/tabs";
import { SettingsTab, wrapTab } from "@components/settings/tabs/BaseTab";

import { PluginHub } from "./PluginHub";

// Aba Plugins: a Central de Plugins do Bycord, ou a tela clássica do Vencord para quem preferir.
function PluginsTab() {
    const { pluginView } = bycordSettings.use(["pluginView"]);

    if (pluginView === "classic") {
        return (
            <>
                <div className="by-hub" style={{ marginBottom: 12 }}>
                    <button className="by-button" onClick={() => bycordSettings.store.pluginView = "hub"}>
                        <BIcon name="sparkles" size={16} /> {t("hub.backToHub")}
                    </button>
                </div>
                <ClassicPluginsTab />
            </>
        );
    }

    return (
        <SettingsTab>
            <PluginHub onClassic={() => bycordSettings.store.pluginView = "classic"} />
        </SettingsTab>
    );
}

export default wrapTab(PluginsTab, "Plugins");
