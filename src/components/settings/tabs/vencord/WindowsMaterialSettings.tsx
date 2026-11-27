/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { useSettings } from "@api/Settings";
import { t, useLang } from "@bycord/i18n";
import ErrorBoundary from "@components/ErrorBoundary";
import { Heading } from "@components/Heading";
import { Margins } from "@components/margins";
import { Paragraph } from "@components/Paragraph";
import { IS_WINDOWS } from "@utils/constants";
import { Select } from "@webpack/common";

export function WindowsMaterialSettings() {
    useLang();
    const settings = useSettings(["windowsMaterial"]);

    if (!IS_WINDOWS || IS_WEB || !VencordNative.native.supportsWindowsMaterial()) return null;

    return (
        <ErrorBoundary noop>
            <Heading className={Margins.bottom8}>{t("vc.win.title")}</Heading>
            <Paragraph className={Margins.bottom8}>
                {t("vc.win.desc")}
            </Paragraph>

            <Select
                placeholder={t("vc.win.none")}
                options={[
                    {
                        label: t("vc.win.none"),
                        value: "none",
                        default: true
                    },
                    {
                        label: t("vc.win.mica"),
                        value: "mica"
                    },
                    {
                        label: t("vc.win.tabbed"),
                        value: "tabbed"
                    },
                    {
                        label: t("vc.win.acrylic"),
                        value: "acrylic"
                    }
                ]}
                closeOnSelect={true}
                select={v => (settings.windowsMaterial = v)}
                isSelected={v => v === settings.windowsMaterial}
                serialize={s => s}
            />
        </ErrorBoundary>
    );
}
