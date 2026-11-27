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

import { downloadSettingsBackup, uploadSettingsBackup } from "@api/SettingsSync/offline";
import { t, useLang } from "@bycord/i18n";
import { Button } from "@components/Button";
import { Card } from "@components/Card";
import { Flex } from "@components/Flex";
import { Heading } from "@components/Heading";
import { Paragraph } from "@components/Paragraph";
import { SettingsTab, wrapTab } from "@components/settings/tabs/BaseTab";
import { Text } from "@components/Text";
import { Margins } from "@utils/margins";

function BackupAndRestoreTab() {
    useLang();

    return (
        <SettingsTab>
            <Flex flexDirection="column" gap="0.5em">
                <Card variant="warning">
                    <Heading tag="h4">{t("vc.backup.warning")}</Heading>
                    <Paragraph>{t("vc.backup.warningDesc")}</Paragraph>
                </Card>

                <Paragraph size="md" className={Margins.bottom8}>
                    {t("vc.backup.desc")}
                </Paragraph>

                <Heading tag="h4">{t("vc.backup.contains")}</Heading>
                <Text size="md" className={Margins.bottom8}>
                    <ul>
                        <li>&mdash; {t("vc.backup.quickCss")}</li>
                        <li>&mdash; {t("vc.backup.themeLinks")}</li>
                        <li>&mdash; {t("vc.backup.pluginSettings")}</li>
                    </ul>
                </Text>

                <Flex>
                    <Button onClick={() => uploadSettingsBackup()}>
                        {t("vc.backup.import")}
                    </Button>
                    <Button onClick={downloadSettingsBackup}>
                        {t("vc.backup.export")}
                    </Button>
                </Flex>
            </Flex>
        </SettingsTab >
    );
}

export default wrapTab(BackupAndRestoreTab, "Backup & Restore");
