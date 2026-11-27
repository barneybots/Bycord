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
import { BIcon } from "@bycord/ui/icons";
import { Page, PageHeader, Section } from "@bycord/ui/kit";
import { SettingsTab, wrapTab } from "@components/settings/tabs/BaseTab";

import { CloudSettings } from "./CloudTab";

// Bycord: backup em arquivo e nuvem numa aba só ("Backup e nuvem"), com o kit visual do Bycord.
// Importar aceita qualquer backup (Bycord, Vencord, Equicord; completo ou parcial) e exportar vai por partes.
function BackupAndRestoreTab() {
    useLang();

    return (
        <SettingsTab>
            <Page>
                <PageHeader title={t("bk.title")} subtitle={t("bk.subtitle")} mascot="caixa" />

                <Section icon="archive" title={t("bk.file")} description={t("vc.backup.desc")}>
                    <div className="by-callout by-callout-warning by-backup-warning">
                        <BIcon name="alert" size={16} />
                        <span>{t("vc.backup.warningDesc")}</span>
                    </div>

                    <div className="by-backup-contains">
                        <strong>{t("vc.backup.contains")}</strong>
                        <ul>
                            <li>{t("vc.backup.pluginSettings")}</li>
                            <li>{t("vc.backup.quickCss")}</li>
                            <li>{t("vc.backup.themeLinks")}</li>
                            <li>{t("vc.backup.dataStore")}</li>
                        </ul>
                    </div>

                    <div className="by-backup-row">
                        <div>
                            <strong>{t("vc.backup.importTitle")}</strong>
                            <span>{t("vc.backup.importDesc")}</span>
                        </div>
                        <div className="by-button-row">
                            <button className="by-button by-button-primary" onClick={() => uploadSettingsBackup("all")}>
                                <BIcon name="upload" size={16} /> {t("vc.backup.import")}
                            </button>
                        </div>
                    </div>

                    <div className="by-backup-row">
                        <div>
                            <strong>{t("vc.backup.exportTitle")}</strong>
                            <span>{t("vc.backup.exportDesc")}</span>
                        </div>
                        <div className="by-button-row">
                            <button className="by-button by-button-primary" onClick={() => downloadSettingsBackup("all")}>
                                <BIcon name="download" size={16} /> {t("vc.backup.export")}
                            </button>
                            <button className="by-button" onClick={() => downloadSettingsBackup("plugins")}>{t("vc.backup.exportPlugins")}</button>
                            <button className="by-button" onClick={() => downloadSettingsBackup("css")}>{t("vc.backup.exportCss")}</button>
                            <button className="by-button" onClick={() => downloadSettingsBackup("datastore")}>{t("vc.backup.exportData")}</button>
                        </div>
                    </div>
                </Section>

                <Section icon="cloud" title={t("bk.cloud")} description={t("bk.cloud.desc")}>
                    <CloudSettings />
                </Section>
            </Page>
        </SettingsTab>
    );
}

export default wrapTab(BackupAndRestoreTab, "Backup & Restore");
