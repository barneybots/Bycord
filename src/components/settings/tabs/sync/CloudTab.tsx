/*
 * Vencord, a modification for Discord's desktop app
 * Copyright (c) 2023 Vendicated and contributors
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

import { useSettings } from "@api/Settings";
import { authorizeCloud, deauthorizeCloud } from "@api/SettingsSync/cloudSetup";
import { deleteCloudSettings, eraseAllCloudData, getCloudSettings, getCloudSyncDirection, putCloudSettings, setCloudSyncDirection } from "@api/SettingsSync/cloudSync";
import { t, useLang } from "@bycord/i18n";
import { Button, ButtonProps } from "@components/Button";
import { CheckedTextInput } from "@components/CheckedTextInput";
import { Divider } from "@components/Divider";
import { Flex } from "@components/Flex";
import { FormSwitch } from "@components/FormSwitch";
import { Grid } from "@components/Grid";
import { Heading } from "@components/Heading";
import { CloudDownloadIcon, CloudUploadIcon, DeleteIcon, RestartIcon } from "@components/Icons";
import { Link } from "@components/Link";
import { Margins } from "@components/margins";
import { Paragraph } from "@components/Paragraph";
import { SettingsTab, wrapTab } from "@components/settings/tabs/BaseTab";
import { confirmAction } from "@utils/discord";
import { classes } from "@utils/misc";
import { IconComponent } from "@utils/types";
import { Select, Tooltip, useState } from "@webpack/common";

function validateUrl(url: string) {
    try {
        new URL(url);
        return true;
    } catch {
        return t("vc.cloud.invalidUrl");
    }
}

const SectionHeading = ({ text }: { text: string; }) => (
    <Heading tag="h3" className={Margins.bottom16}>
        {text}
    </Heading>
);

function ButtonWithIcon({ children, Icon, className, ...buttonProps }: ButtonProps & { Icon: IconComponent; }) {
    return (
        <Button {...buttonProps} className={classes("vc-cloud-icon-with-button", className)}>
            <Icon className={"vc-cloud-button-icon"} />
            {children}
        </Button>
    );
}

function CloudSetupSection() {
    useLang();
    const { cloud } = useSettings(["cloud.authenticated", "cloud.url"]);

    return (
        <section>
            <SectionHeading text={t("vc.cloud.title")} />

            <Paragraph size="md" className={Margins.bottom20}>
                {t("vc.cloud.intro")}<Link href="https://vencord.dev/cloud/privacy">{t("vc.cloud.privacy")}</Link>{t("vc.cloud.andThe")}<Link href="https://github.com/Vencord/Backend">{t("vc.cloud.source")}</Link>{t("vc.cloud.license")}
            </Paragraph>
            <FormSwitch
                key="backend"
                title={t("vc.cloud.enable")}
                description={t("vc.cloud.enableDesc")}
                value={cloud.authenticated}
                onChange={v => {
                    if (v)
                        authorizeCloud();
                    else
                        cloud.authenticated = v;
                }}
            />
            <Heading className={classes(Margins.top16, Margins.bottom8)}>{t("vc.cloud.backendUrl")}</Heading>
            <Paragraph className={Margins.bottom8}>
                {t("vc.cloud.backendDesc")}
            </Paragraph>
            <CheckedTextInput
                key="backendUrl"
                initialValue={cloud.url}
                onChange={async v => {
                    cloud.url = v;
                    cloud.authenticated = false;
                    deauthorizeCloud();
                }}
                validate={validateUrl}
            />

            <Grid columns={1} gap="1em" className={Margins.top8}>
                <ButtonWithIcon
                    variant="primary"
                    disabled={!cloud.authenticated}
                    onClick={async () => {
                        await deauthorizeCloud();
                        cloud.authenticated = false;
                        await authorizeCloud();
                    }}
                    Icon={RestartIcon}
                >
                    {t("vc.cloud.reauth")}
                </ButtonWithIcon>
            </Grid>
        </section>
    );
}

function SettingsSyncSection() {
    useLang();
    const { cloud } = useSettings(["cloud.authenticated", "cloud.settingsSync"]);
    const [syncDirection, setSyncDirection] = useState(getCloudSyncDirection);
    const sectionEnabled = cloud.authenticated && cloud.settingsSync;

    return (
        <section>
            <SectionHeading text={t("vc.cloud.sync")} />
            <Flex flexDirection="column" gap="1em">
                <FormSwitch
                    key="cloud-sync"
                    title={t("vc.cloud.syncEnable")}
                    description={t("vc.cloud.syncEnableDesc")}
                    value={cloud.settingsSync}
                    onChange={v => { cloud.settingsSync = v; }}
                    disabled={!cloud.authenticated}
                    hideBorder
                />

                <div>
                    <Heading className={Margins.bottom8}>
                        {t("vc.cloud.rules")}
                    </Heading>
                    <Paragraph className={Margins.bottom8}>
                        {t("vc.cloud.rulesA")}<strong>{t("vc.cloud.rulesThis")}</strong>{t("vc.cloud.rulesB")}
                    </Paragraph>
                    <Select
                        options={[
                            {
                                label: t("vc.cloud.opt.both"),
                                value: "both",
                                default: true,
                            },
                            {
                                label: t("vc.cloud.opt.push"),
                                value: "push",
                            },
                            {
                                label: t("vc.cloud.opt.pull"),
                                value: "pull",
                            },
                            {
                                label: t("vc.cloud.opt.manual"),
                                value: "manual",
                            }
                        ]}
                        isSelected={v => v === syncDirection}
                        serialize={v => String(v)}
                        select={v => {
                            setCloudSyncDirection(v);
                            setSyncDirection(v);
                        }}
                        closeOnSelect={true}
                    />
                </div>

                <Grid columns={2} gap="1em" className={Margins.top20}>
                    <ButtonWithIcon
                        variant="positive"
                        disabled={!sectionEnabled}
                        onClick={() => putCloudSettings(true)}
                        Icon={CloudUploadIcon}
                    >
                        {t("vc.cloud.upload")}
                    </ButtonWithIcon>
                    <Tooltip text={t("vc.cloud.downloadWarn")}>
                        {({ onMouseLeave, onMouseEnter }) => (
                            <ButtonWithIcon
                                variant="dangerPrimary"
                                onMouseLeave={onMouseLeave}
                                onMouseEnter={onMouseEnter}
                                disabled={!sectionEnabled}
                                onClick={() => getCloudSettings(true, true)}
                                Icon={CloudDownloadIcon}
                            >
                                {t("vc.cloud.download")}
                            </ButtonWithIcon>
                        )}
                    </Tooltip>
                </Grid>
            </Flex>
        </section>
    );
}

function ResetSection() {
    useLang();

    const { authenticated, settingsSync } = useSettings(["cloud.authenticated", "cloud.settingsSync"]).cloud;

    return (
        <section>
            <SectionHeading text={t("vc.cloud.reset")} />

            <Grid columns={2} gap="1em">
                <ButtonWithIcon
                    variant="dangerPrimary"
                    disabled={!authenticated || !settingsSync}
                    onClick={() => deleteCloudSettings()}
                    Icon={DeleteIcon}
                >
                    {t("vc.cloud.deleteSettings")}
                </ButtonWithIcon>
                <ButtonWithIcon
                    variant="dangerPrimary"
                    disabled={!authenticated}
                    onClick={() =>
                        confirmAction({
                            title: t("vc.cloud.sure"),
                            subtitle: t("vc.cloud.sureDesc"),
                            confirmText: t("vc.cloud.erase"),
                            cancelText: t("vc.cloud.nevermind"),
                            onConfirm: eraseAllCloudData,
                        })
                    }
                    Icon={DeleteIcon}
                >
                    {t("vc.cloud.deleteAccount")}
                </ButtonWithIcon>
            </Grid>
        </section>
    );
}

/** Bycord: o conteúdo da nuvem, para a aba "Backup e nuvem". */
export function CloudSettings() {
    return (
        <Flex flexDirection="column" gap="1em">
            <CloudSetupSection />
            <Divider />
            <SettingsSyncSection />
            <Divider />
            <ResetSection />
        </Flex>
    );
}

function CloudTab() {
    return (
        <SettingsTab>
            <CloudSettings />
        </SettingsTab>
    );
}

export default wrapTab(CloudTab, "Cloud");
