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

import { openNotificationLogModal } from "@api/Notifications/notificationLog";
import { useSettings } from "@api/Settings";
import { t, useLang } from "@bycord/i18n";
import { BYTO_IMAGE } from "@bycord/ui/byto";
import { Divider } from "@components/Divider";
import { FormSwitch } from "@components/FormSwitch";
import { Heading } from "@components/Heading";
import { FolderIcon, GithubIcon, LogIcon, PaintbrushIcon, RestartIcon } from "@components/Icons";
import { Paragraph } from "@components/Paragraph";
import { QuickAction, QuickActionCard } from "@components/settings/QuickAction";
import { SpecialCard } from "@components/settings/SpecialCard";
import { SettingsTab, wrapTab } from "@components/settings/tabs/BaseTab";
import { openContributorModal } from "@components/settings/tabs/plugins/ContributorModal";
import { openPluginModal } from "@components/settings/tabs/plugins/PluginModal";
import NoTrack from "@plugins/_core/noTrack";
import SettingsPlugin from "@plugins/_core/settings";
import { gitRemote } from "@shared/vencordUserAgent";
import { IS_WINDOWS } from "@utils/constants";
import { Margins } from "@utils/margins";
import { isPluginDev } from "@utils/misc";
import { relaunch } from "@utils/native";
import { promptToRestart } from "@utils/promptToRestart";
import { React, useMemo, UserStore } from "@webpack/common";

import { DonateButtonComponent, isDonor } from "./DonateButton";
import { MacOSVibrancySettings } from "./MacVibrancySettings";
import { NotificationSection } from "./NotificationSettings";
import { openPlayground } from "./playground";
import { WindowsMaterialSettings } from "./WindowsMaterialSettings";

const DEFAULT_DONATE_IMAGE ="https://cdn.discordapp.com/emojis/1026533090627174460.png";
const SHIGGY_DONATE_IMAGE = "https://media.discordapp.net/stickers/1039992459209490513.png";
const VENNIE_DONATOR_IMAGE = "https://cdn.discordapp.com/emojis/1238120638020063377.png";
const COZY_CONTRIB_IMAGE = "https://cdn.discordapp.com/emojis/1026533070955872337.png";
const DONOR_BACKGROUND_IMAGE = "https://media.discordapp.net/stickers/1311070116305436712.png?size=2048";
const CONTRIB_BACKGROUND_IMAGE = "https://media.discordapp.net/stickers/1311070166481895484.png?size=2048";

type KeysOfType<Object, Type> = {
    [K in keyof Object]: Object[K] extends Type ? K : never;
}[keyof Object];

function Switches() {
    useLang();
    const settings = useSettings(["useQuickCss", "disableBackgroundOptimization", "enableReactDevtools", "frameless", "nativeTitleBar", "transparent", "winCtrlQ", "disableMinSize"]);
    const { disableAnalytics } = NoTrack.settings.use(["disableAnalytics"]);

    const Switches = [
        {
            key: "useQuickCss",
            title: t("vc.settings.customCss"),
            description: t("vc.settings.customCss.desc")
        },
        {
            value: disableAnalytics,
            updateSetting(newValue) {
                NoTrack.settings.store.disableAnalytics = newValue;
            },
            reactKey: "NoTrack::disableAnalytics",
            key: null!,
            title: t("vc.settings.noAnalytics"),
            description: NoTrack.settings.def.disableAnalytics.description,
            restartRequired: NoTrack.settings.def.disableAnalytics.restartNeeded,
        },
        IS_DISCORD_DESKTOP && {
            key: "disableBackgroundOptimization",
            title: t("vc.settings.bgOpt"),
            description: t("vc.settings.bgOpt.desc"),
            restartRequired: true
        },
        IS_DISCORD_DESKTOP && {
            key: "nativeTitleBar",
            title: t("vc.settings.nativeTitleBar"),
            restartRequired: true
        },
        !IS_WEB && {
            key: "transparent",
            title: t("vc.settings.transparent"),
            description: t("vc.settings.transparent.desc"),
            restartRequired: true
        },
        IS_DISCORD_DESKTOP && {
            key: "disableMinSize",
            title: t("vc.settings.minSize"),
            description: t("vc.settings.minSize.desc"),
            restartRequired: true
        },
        !IS_WEB && IS_WINDOWS && {
            key: "winCtrlQ",
            title: t("vc.settings.ctrlQ"),
            restartRequired: true
        },
        !IS_WEB && {
            key: "enableReactDevtools",
            title: t("vc.settings.reactDevtools"),
            description: t("vc.settings.reactDevtools.desc"),
            restartRequired: true
        },
    ] satisfies Array<false | {
        key: KeysOfType<typeof settings, boolean>;
        reactKey?: string;
        title: string;
        description?: string;
        restartRequired?: boolean;
        updateSetting?(newValue: boolean): void;
        value?: boolean;
    }>;

    return Switches.map(setting => {
        if (!setting) {
            return null;
        }

        const { reactKey, key, value, title, description, restartRequired, updateSetting = v => (settings[key] = v) } = setting;

        return (
            <FormSwitch
                key={reactKey ?? key}
                title={title}
                description={description}
                value={value ?? settings[key]}
                hideBorder
                onChange={v => {
                    updateSetting(v);

                    if (restartRequired) {
                        promptToRestart("relaunch");
                    }
                }}
            />
        );
    });
}

function VencordSettings() {
    useLang();
    const donateImage = useMemo(() =>
        Math.random() > 0.5 ? DEFAULT_DONATE_IMAGE : SHIGGY_DONATE_IMAGE,
        []
    );

    const user = UserStore?.getCurrentUser();

    return (
        <SettingsTab>
            <SpecialCard
                title="Bycord"
                subtitle={t("vc.settings.tagline")}
                description={t("vc.settings.about")}
                cardImage={BYTO_IMAGE}
                backgroundColor="#8b5cf6"
                buttonTitle={t("vc.settings.githubButton")}
                buttonOnClick={() => VencordNative.native.openExternal("https://github.com/" + gitRemote)}
            />

            {isDonor(user?.id)
                ? (
                    <SpecialCard
                        title={t("vc.donate.title")}
                        subtitle={t("vc.donate.thanks")}
                        description={t("vc.donate.perks")}
                        cardImage={VENNIE_DONATOR_IMAGE}
                        backgroundImage={DONOR_BACKGROUND_IMAGE}
                        backgroundColor="#ED87A9"
                    >
                        <DonateButtonComponent />
                    </SpecialCard>
                )
                : (
                    <SpecialCard
                        title={t("vc.donate.support")}
                        description={t("vc.donate.supportDesc")}
                        cardImage={donateImage}
                        backgroundImage={DONOR_BACKGROUND_IMAGE}
                        backgroundColor="#c3a3ce"
                    >
                        <DonateButtonComponent />
                    </SpecialCard>
                )
            }

            {isPluginDev(user?.id) && (
                <SpecialCard
                    title={t("vc.contrib.title")}
                    subtitle={t("vc.contrib.thanks")}
                    description={t("vc.contrib.desc")}
                    cardImage={COZY_CONTRIB_IMAGE}
                    backgroundImage={CONTRIB_BACKGROUND_IMAGE}
                    backgroundColor="#EDCC87"
                    buttonTitle={t("vc.contrib.button")}
                    buttonOnClick={() => openContributorModal(user)}
                />
            )}

            <section>
                <Heading className={Margins.bottom8}>{t("vc.quick.title")}</Heading>

                <QuickActionCard>
                    <QuickAction
                        Icon={LogIcon}
                        text={t("vc.quick.notifLog")}
                        action={openNotificationLogModal}
                    />
                    <QuickAction
                        Icon={PaintbrushIcon}
                        text={t("vc.quick.quickCss")}
                        action={() => VencordNative.quickCss.openEditor()}
                    />
                    {!IS_WEB && (
                        <>
                            <QuickAction
                                Icon={RestartIcon}
                                text={t("vc.quick.relaunch")}
                                action={relaunch}
                            />
                            <QuickAction
                                Icon={FolderIcon}
                                text={t("vc.quick.settingsFolder")}
                                action={() => VencordNative.settings.openFolder()}
                            />
                        </>
                    )}
                    <QuickAction
                        Icon={GithubIcon}
                        text={t("vc.quick.source")}
                        action={() => VencordNative.native.openExternal("https://github.com/" + gitRemote)}
                    />
                    {IS_DEV && <QuickAction
                        Icon={PaintbrushIcon}
                        text={t("vc.quick.playground")}
                        action={() => openPlayground()}
                    />}
                </QuickActionCard>
            </section>

            <Divider />

            <section className={Margins.top16}>
                <Heading className={Margins.bottom8}>{t("vc.settings.heading")}</Heading>
                <Paragraph className={Margins.bottom20} style={{ color: "var(--text-muted)" }}>
                    {t("vc.settings.hint")}{" "}
                    <a onClick={() => openPluginModal(SettingsPlugin)}>
                        {t("vc.settings.hintLink")}
                    </a>!
                </Paragraph>

                <div className="vc-settings-switches">
                    <Switches />
                </div>
            </section>


            <MacOSVibrancySettings />
            <WindowsMaterialSettings />

            <NotificationSection />
        </SettingsTab>
    );
}

export default wrapTab(VencordSettings, "Bycord Settings");
