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

import "./styles.css";

import { t, useLang } from "@bycord/i18n";
import { ThemeGallery } from "@bycord/themes/ThemeGallery";
import { Card } from "@components/Card";
import { Flex } from "@components/Flex";
import { Heading } from "@components/Heading";
import { Link } from "@components/Link";
import { Margins } from "@components/margins";
import { Paragraph } from "@components/Paragraph";
import { SettingsTab, wrapTab } from "@components/settings/tabs/BaseTab";
import { getStylusWebStoreUrl } from "@utils/web";
import { React, TabBar, useState } from "@webpack/common";

import { CspErrorCard } from "./CspErrorCard";
import { LocalThemesTab } from "./LocalThemesTab";
import { OnlineThemesTab } from "./OnlineThemesTab";

const enum ThemeTab {
    LOCAL,
    ONLINE,
    GALLERY
}

function ThemesTab() {
    const [currentTab, setCurrentTab] = useState(ThemeTab.GALLERY);
    useLang();

    return (
        <SettingsTab>
            <TabBar
                type="top"
                look="brand"
                className="vc-settings-tab-bar"
                selectedItem={currentTab}
                onItemSelect={setCurrentTab}
            >
                <TabBar.Item
                    className="vc-settings-tab-bar-item"
                    id={ThemeTab.GALLERY}
                >
                    {t("themes.gallery")}
                </TabBar.Item>
                <TabBar.Item
                    className="vc-settings-tab-bar-item"
                    id={ThemeTab.LOCAL}
                >
                    {t("themes.local")}
                </TabBar.Item>
                <TabBar.Item
                    className="vc-settings-tab-bar-item"
                    id={ThemeTab.ONLINE}
                >
                    {t("themes.online")}
                </TabBar.Item>
            </TabBar>

            {currentTab === ThemeTab.GALLERY && <ThemeGallery />}

            {currentTab !== ThemeTab.GALLERY && <Flex flexDirection="column" gap="1em">
                <CspErrorCard />

                <Card variant="warning">
                    <Heading className={Margins.bottom8}>{t("vc.themes.perf")}</Heading>
                    <Paragraph>
                        {t("vc.themes.perfA")}<code>:has()</code>{t("vc.themes.perfB")}
                    </Paragraph>
                </Card>

                {currentTab === ThemeTab.LOCAL && <LocalThemesTab />}
                {currentTab === ThemeTab.ONLINE && <OnlineThemesTab />}
            </Flex>}
        </SettingsTab>
    );
}

function UserscriptThemesTab() {
    useLang();

    return (
        <SettingsTab>
            <Card variant="danger">
                <Heading className={Margins.bottom8}>{t("vc.themes.userscript")}</Heading>

                <Paragraph>
                    {t("vc.themes.stylusA")}<Link href={getStylusWebStoreUrl()}>{t("vc.themes.stylusB")}</Link>!
                </Paragraph>
            </Card>
        </SettingsTab>
    );
}

export default IS_USERSCRIPT
    ? wrapTab(UserscriptThemesTab, "Themes")
    : wrapTab(ThemesTab, "Themes");
