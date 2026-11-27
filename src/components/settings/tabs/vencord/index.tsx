/*
 * Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
*/

// Bycord: a tela de Configurações refeita com o kit visual do Bycord (src/bycord/ui/kit.tsx).
// Sai o cartão de doação do Vencord; os créditos ao Vencord e ao Equicord ficam sempre no fim.

import { openNotificationLogModal } from "@api/Notifications/notificationLog";
import { useSettings } from "@api/Settings";
import { t, useLang } from "@bycord/i18n";
import { BIcon } from "@bycord/ui/icons";
import { ActionGrid, ActionTile, Page, PageHeader, Section, ToggleRow } from "@bycord/ui/kit";
import { SettingsTab, wrapTab } from "@components/settings/tabs/BaseTab";
import { openPluginModal } from "@components/settings/tabs/plugins/PluginModal";
import NoTrack from "@plugins/_core/noTrack";
import SettingsPlugin from "@plugins/_core/settings";
import { gitHash, gitRemote } from "@shared/vencordUserAgent";
import { IS_WINDOWS } from "@utils/constants";
import { relaunch } from "@utils/native";
import { promptToRestart } from "@utils/promptToRestart";
import { SettingsRouter } from "@webpack/common";

import { MacOSVibrancySettings } from "./MacVibrancySettings";
import { openNotificationSettingsModal } from "./NotificationSettings";
import { openPlayground } from "./playground";
import { WindowsMaterialSettings } from "./WindowsMaterialSettings";

const openExternal = (url: string) => VencordNative.native.openExternal(url);

type BoolSetting = "useQuickCss" | "disableBackgroundOptimization" | "enableReactDevtools" | "nativeTitleBar" | "transparent" | "winCtrlQ" | "disableMinSize";

function SettingToggle({ setting, title, description, restart }: { setting: BoolSetting; title: string; description?: string; restart?: boolean; }) {
    const settings = useSettings([setting]);
    return (
        <ToggleRow
            title={title}
            description={description}
            note={restart ? t("set.restart") : undefined}
            checked={settings[setting]}
            onChange={v => {
                settings[setting] = v;
                if (restart) promptToRestart("relaunch");
            }}
        />
    );
}

function AnalyticsToggle() {
    const { disableAnalytics } = NoTrack.settings.use(["disableAnalytics"]);
    const restart = NoTrack.settings.def.disableAnalytics.restartNeeded;
    return (
        <ToggleRow
            title={t("vc.settings.noAnalytics")}
            description={t("set.g.noAnalytics.desc")}
            note={restart ? t("set.restart") : undefined}
            checked={disableAnalytics}
            onChange={v => {
                NoTrack.settings.store.disableAnalytics = v;
                if (restart) promptToRestart("relaunch");
            }}
        />
    );
}

function openPanel(panel: string) {
    try {
        SettingsRouter.openUserSettings(`${panel}_panel`);
    } catch { }
}

function BycordSettings() {
    useLang();

    return (
        <SettingsTab>
            <Page>
                <PageHeader
                    eyebrow={<><BIcon name="sparkles" size={14} /> Bycord · {t("set.version", { v: gitHash.slice(0, 7) })}</>}
                    title={t("set.title")}
                    subtitle={t("set.subtitle")}
                    mascot="acenando"
                >
                    {!IS_UPDATER_DISABLED && (
                        <button className="by-button by-button-primary" onClick={() => openPanel("vencord_updater")}>
                            <BIcon name="refresh" size={16} /> {t("set.update")}
                        </button>
                    )}
                    <button className="by-button" onClick={() => openExternal("https://eqp.wtf/bycord/")}>
                        <BIcon name="globe" size={16} /> {t("set.site")}
                    </button>
                    <button className="by-button" onClick={() => openExternal(`https://github.com/${gitRemote}`)}>
                        <BIcon name="github" size={16} /> GitHub
                    </button>
                    <button className="by-button" onClick={() => openExternal("https://discord.gg/eqp")}>
                        <BIcon name="users" size={16} /> {t("set.community")}
                    </button>
                </PageHeader>

                <Section icon="sparkles" title={t("set.quick")}>
                    <ActionGrid>
                        <ActionTile icon="list" label={t("vc.quick.notifLog")} hint={t("set.quick.notifLog.hint")} onClick={openNotificationLogModal} />
                        <ActionTile icon="brush" label={t("vc.quick.quickCss")} hint={t("set.quick.css.hint")} onClick={() => VencordNative.quickCss.openEditor()} />
                        {!IS_WEB && (
                            <>
                                <ActionTile icon="refresh" label={t("vc.quick.relaunch")} hint={t("set.quick.relaunch.hint")} onClick={relaunch} />
                                <ActionTile icon="folder" label={t("vc.quick.settingsFolder")} hint={t("set.quick.folder.hint")} onClick={() => VencordNative.settings.openFolder()} />
                            </>
                        )}
                        <ActionTile icon="github" label={t("vc.quick.source")} hint={t("set.quick.source.hint")} onClick={() => openExternal(`https://github.com/${gitRemote}`)} />
                        {IS_DEV && <ActionTile icon="code" label={t("vc.quick.playground")} onClick={() => openPlayground()} />}
                    </ActionGrid>
                </Section>

                <Section icon="palette" title={t("set.g.look")} description={t("set.g.look.desc")}>
                    <SettingToggle setting="useQuickCss" title={t("vc.settings.customCss")} description={t("vc.settings.customCss.desc")} />
                </Section>

                {!IS_WEB && (
                    <Section icon="window" title={t("set.g.window")} description={t("set.g.window.desc")}>
                        {IS_DISCORD_DESKTOP && <SettingToggle setting="nativeTitleBar" title={t("vc.settings.nativeTitleBar")} restart />}
                        <SettingToggle setting="transparent" title={t("vc.settings.transparent")} description={t("vc.settings.transparent.desc")} restart />
                        {IS_DISCORD_DESKTOP && <SettingToggle setting="disableMinSize" title={t("vc.settings.minSize")} description={t("vc.settings.minSize.desc")} restart />}
                        {IS_WINDOWS && <SettingToggle setting="winCtrlQ" title={t("vc.settings.ctrlQ")} restart />}
                        <WindowsMaterialSettings />
                        <MacOSVibrancySettings />
                    </Section>
                )}

                <Section icon="lock" title={t("set.g.privacy")} description={t("set.g.privacy.desc")}>
                    <AnalyticsToggle />
                </Section>

                {IS_DISCORD_DESKTOP && (
                    <Section icon="gauge" title={t("set.g.performance")} description={t("set.g.performance.desc")}>
                        <SettingToggle setting="disableBackgroundOptimization" title={t("vc.settings.bgOpt")} description={t("vc.settings.bgOpt.desc")} restart />
                    </Section>
                )}

                <Section icon="bell" title={t("set.g.notif")} description={t("vc.notif.desc")}>
                    <div className="by-button-row">
                        <button className="by-button" onClick={openNotificationSettingsModal}><BIcon name="settings" size={16} /> {t("vc.notif.settings")}</button>
                        <button className="by-button" onClick={openNotificationLogModal}><BIcon name="list" size={16} /> {t("vc.notif.viewLog")}</button>
                    </div>
                </Section>

                <Section icon="code" title={t("set.g.advanced")} description={t("set.g.advanced.desc")}>
                    {!IS_WEB && <SettingToggle setting="enableReactDevtools" title={t("vc.settings.reactDevtools")} description={t("vc.settings.reactDevtools.desc")} restart />}
                    <div className="by-toggle-row">
                        <div className="by-toggle-text">
                            <strong>{t("set.position")}</strong>
                            <span>{t("set.position.desc")}</span>
                        </div>
                        <button className="by-button" onClick={() => openPluginModal(SettingsPlugin)}>{t("set.position.button")}</button>
                    </div>
                </Section>

                <div className="by-credits">
                    <BIcon name="heart" size={14} />
                    <span>{t("set.credits")}</span>
                    <a onClick={() => openExternal("https://vencord.dev")}>Vencord</a>
                    <a onClick={() => openExternal("https://equicord.org")}>Equicord</a>
                    <a onClick={() => openExternal("https://github.com/sponsors/Vendicated")}>{t("set.credits.donate")}</a>
                </div>
            </Page>
        </SettingsTab>
    );
}

export default wrapTab(BycordSettings, "Bycord Settings");
