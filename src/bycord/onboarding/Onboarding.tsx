/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "@bycord/hub/hub.css";
import "./onboarding.css";

import { t, useLang } from "@bycord/i18n";
import { bycordSettings } from "@bycord/settings";
import { setThemeEnabled, THEMES } from "@bycord/themes";
import { ThemePreview } from "@bycord/themes/ThemeGallery";
import { BIcon } from "@bycord/ui/icons";
import ErrorBoundary from "@components/ErrorBoundary";
import { classes } from "@utils/misc";
import { RenderModalProps } from "@vencord/discord-types";
import { Modal, openModal, SettingsRouter, useState } from "@webpack/common";

const BYTO = "https://raw.githubusercontent.com/barneybots/Bycord/main/docs/marca/bycord-mascote-transparente.png";
const STEPS = 4;

function Onboarding({ onClose, transitionState }: RenderModalProps) {
    useLang();
    const { language, themes } = bycordSettings.use(["language", "themes"]);
    const [step, setStep] = useState(0);
    const paletteOn = THEMES.find(th => th.palette && themes?.includes(th.id))?.id ?? null;

    const finish = (openHub: boolean) => {
        bycordSettings.store.onboardingDone = true;
        onClose();
        if (openHub) {
            try { SettingsRouter.openUserSettings("vencord_plugins_panel"); } catch { }
        }
    };

    const pickTheme = (id: string | null) => {
        for (const th of THEMES) if (th.palette && th.id !== id && themes?.includes(th.id)) setThemeEnabled(th.id, false);
        if (id) setThemeEnabled(id, true);
    };

    return (
        <Modal transitionState={transitionState} onClose={() => finish(false)} size="md" title="Bycord">
            <div className="by-hub by-tour">
                <div className="by-tour-dots" aria-label={t("tour.step", { n: step + 1, total: STEPS })}>
                    {Array.from({ length: STEPS }, (_, i) => <span key={i} className={classes(i <= step && "by-tour-dot-on")} />)}
                </div>

                {step === 0 && (
                    <div className="by-tour-step by-tour-welcome">
                        <img src={BYTO} alt="" onError={e => (e.currentTarget.style.display = "none")} />
                        <h2>{t("tour.welcome.title")}</h2>
                        <p>{t("tour.welcome.text")}</p>
                    </div>
                )}

                {step === 1 && (
                    <div className="by-tour-step">
                        <h2>{t("tour.language.title")}</h2>
                        <div className="by-tour-options">
                            {(["auto", "pt", "en"] as const).map(l => (
                                <button
                                    key={l}
                                    className={classes("by-tour-option", language === l && "by-tour-option-on")}
                                    onClick={() => bycordSettings.store.language = l}
                                    aria-pressed={language === l}
                                >
                                    <BIcon name={l === "auto" ? "globe" : "message"} />
                                    <span>{l === "auto" ? t("tour.language.auto") : l === "pt" ? "Português" : "English"}</span>
                                    {language === l && <BIcon name="check" size={16} />}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="by-tour-step">
                        <h2>{t("tour.theme.title")}</h2>
                        <p>{t("tour.theme.text")}</p>
                        <div className="by-tour-themes">
                            <button className={classes("by-tour-theme", !paletteOn && "by-tour-option-on")} onClick={() => pickTheme(null)} aria-pressed={!paletteOn}>
                                <div className="by-tour-theme-none"><BIcon name="x" /></div>
                                <span>{t("tour.theme.none")}</span>
                            </button>
                            {THEMES.filter(th => th.palette).map(th => (
                                <button key={th.id} className={classes("by-tour-theme", paletteOn === th.id && "by-tour-option-on")} onClick={() => pickTheme(th.id)} aria-pressed={paletteOn === th.id}>
                                    <ErrorBoundary noop><ThemePreview theme={th} /></ErrorBoundary>
                                    <span>{th.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="by-tour-step by-tour-welcome">
                        <span className="by-tour-done"><BIcon name="check" size={34} /></span>
                        <h2>{t("tour.done.title")}</h2>
                        <p>{t("tour.done.text")}</p>
                    </div>
                )}

                <footer className="by-tour-actions">
                    {step === 0
                        ? <button className="by-button by-button-ghost" onClick={() => finish(false)}>{t("tour.skip")}</button>
                        : <button className="by-button by-button-ghost" onClick={() => setStep(step - 1)}>{t("tour.back")}</button>}
                    {step < STEPS - 1
                        ? <button className="by-button by-button-primary" onClick={() => setStep(step + 1)}>{t("tour.next")} <BIcon name="arrowRight" size={16} /></button>
                        : <button className="by-button by-button-primary" onClick={() => finish(true)}>{t("tour.finish")} <BIcon name="arrowRight" size={16} /></button>}
                </footer>
            </div>
        </Modal>
    );
}

export function openOnboarding() {
    openModal(props => (
        <ErrorBoundary noop>
            <Onboarding {...props} />
        </ErrorBoundary>
    ));
}
