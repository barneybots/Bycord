/*
 * Vencord, a Discord client mod
 * Copyright (c) 2024 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { openNotificationLogModal } from "@api/Notifications/notificationLog";
import { useSettings } from "@api/Settings";
import { t, useLang } from "@bycord/i18n";
import { Button } from "@components/Button";
import { ErrorCard } from "@components/ErrorCard";
import { Flex } from "@components/Flex";
import { Heading } from "@components/Heading";
import { Margins } from "@components/margins";
import { Paragraph } from "@components/Paragraph";
import { identity } from "@utils/misc";
import { Modal, openModal, Select, Slider } from "@webpack/common";

export function NotificationSection() {
    useLang();

    return (
        <section className={Margins.top16}>
            <Heading className={Margins.bottom8}>{t("vc.notif.title")}</Heading>
            <Paragraph className={Margins.bottom8}>
                {t("vc.notif.desc")}
            </Paragraph>
            <Flex>
                <Button onClick={openNotificationSettingsModal}>
                    {t("vc.notif.settings")}
                </Button>
                <Button onClick={openNotificationLogModal}>
                    {t("vc.notif.viewLog")}
                </Button>
            </Flex>
        </section>
    );
}

export function openNotificationSettingsModal() {
    openModal(props => (
        <Modal
            {...props}
            size="lg"
            title={t("vc.notif.settings")}
        >
            <NotificationSettings />
        </Modal>
    ));
}

function NotificationSettings() {
    useLang();
    const settings = useSettings(["notifications.*"]).notifications;

    return (
        <>
            <Heading className={Margins.bottom8}>{t("vc.notif.style")}</Heading>
            {settings.useNative !== "never" && Notification?.permission === "denied" && (
                <ErrorCard style={{ padding: "1em" }} className={Margins.bottom8}>
                    <Heading className={Margins.bottom8}>{t("vc.notif.denied")}</Heading>
                    <Paragraph>{t("vc.notif.deniedDesc")}</Paragraph>
                </ErrorCard>
            )}
            <Paragraph className={Margins.bottom8}>
                {t("vc.notif.styles")}
                <ul>
                    <li><strong>{t("vc.notif.bycord")}</strong>{t("vc.notif.bycordDesc")}</li>
                    <li><strong>{t("vc.notif.desktop")}</strong>{t("vc.notif.desktopDesc")}</li>
                </ul>
            </Paragraph>
            <Select
                placeholder={t("vc.notif.style")}
                options={[
                    { label: t("vc.notif.opt.notFocused"), value: "not-focused", default: true },
                    { label: t("vc.notif.opt.always"), value: "always" },
                    { label: t("vc.notif.opt.never"), value: "never" },
                ] satisfies Array<{ value: typeof settings["useNative"]; } & Record<string, any>>}
                closeOnSelect={true}
                select={v => settings.useNative = v}
                isSelected={v => v === settings.useNative}
                serialize={identity}
            />

            <Heading className={Margins.top16 + " " + Margins.bottom8}>{t("vc.notif.position")}</Heading>
            <Select
                isDisabled={settings.useNative === "always"}
                placeholder={t("vc.notif.position")}
                options={[
                    { label: t("vc.notif.bottomRight"), value: "bottom-right", default: true },
                    { label: t("vc.notif.topRight"), value: "top-right" },
                ] satisfies Array<{ value: typeof settings["position"]; } & Record<string, any>>}
                select={v => settings.position = v}
                isSelected={v => v === settings.position}
                serialize={identity}
            />

            <Heading className={Margins.top16 + " " + Margins.bottom8}>{t("vc.notif.timeout")}</Heading>
            <Paragraph className={Margins.bottom16}>{t("vc.notif.timeoutDesc")}</Paragraph>
            <Slider
                disabled={settings.useNative === "always"}
                markers={[0, 1000, 2500, 5000, 10_000, 20_000]}
                minValue={0}
                maxValue={20_000}
                initialValue={settings.timeout}
                onValueChange={v => settings.timeout = v}
                onValueRender={v => (v / 1000).toFixed(2) + "s"}
                onMarkerRender={v => (v / 1000) + "s"}
                stickToMarkers={false}
            />

            <Heading className={Margins.top16 + " " + Margins.bottom8}>{t("vc.notif.logLimit")}</Heading>
            <Paragraph className={Margins.bottom16}>
                {t("vc.notif.logLimitA")}<code>0</code>{t("vc.notif.logLimitB")}<code>∞</code>{t("vc.notif.logLimitC")}
            </Paragraph>
            <Slider
                markers={[0, 25, 50, 75, 100, 200]}
                minValue={0}
                maxValue={200}
                stickToMarkers={true}
                initialValue={settings.logLimit}
                onValueChange={v => settings.logLimit = v}
                onValueRender={v => v === 200 ? "∞" : v}
                onMarkerRender={v => v === 200 ? "∞" : v}
            />
        </>
    );
}
