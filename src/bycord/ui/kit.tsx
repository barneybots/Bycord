/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Kit visual do Bycord: as peças que todas as telas do Bycord usam para ter a mesma cara
// (cabeçalho com o mascote, seções em cartão, linhas de opção com interruptor, blocos de ação e estado vazio).

import "@bycord/hub/hub.css";
import "./kit.css";

import { BYTO_IMAGE } from "@bycord/ui/byto";
import { BIcon, IconName } from "@bycord/ui/icons";
import { Switch } from "@components/Switch";
import { classes } from "@utils/misc";
import { useState } from "@webpack/common";
import type { PropsWithChildren, ReactNode } from "react";

export type MascotPose = "acenando" | "dormindo" | "caixa" | "trofeu" | "pensando" | "lupa" | "assustado";

/**
 * O mascote (Byto). O acenando vem embutido na build; as outras poses são carregadas do site do Bycord só quando
 * aparecem (não pesam a build). Sem internet, a imagem simplesmente não aparece.
 */
export function Mascot({ pose, size = 112, className }: { pose: MascotPose; size?: number; className?: string; }) {
    const [failed, setFailed] = useState(false);
    if (failed) return null;
    const src = pose === "acenando" ? BYTO_IMAGE : `https://eqp.wtf/bycord/assets/img/byto-${pose}.webp`;
    return (
        <img
            className={classes("by-mascot", className)}
            src={src}
            alt=""
            width={size}
            height={size}
            loading="lazy"
            draggable={false}
            onError={() => setFailed(true)}
        />
    );
}

/** Página do Bycord: dá as variáveis e o espaçamento do kit. */
export function Page({ children, className }: PropsWithChildren<{ className?: string; }>) {
    return <div className={classes("by-hub", "by-page", className)}>{children}</div>;
}

/** Cabeçalho da página: título, texto, ações e o mascote à direita. */
export function PageHeader({ eyebrow, title, subtitle, mascot, children }: PropsWithChildren<{
    eyebrow?: ReactNode;
    title: ReactNode;
    subtitle?: ReactNode;
    mascot?: MascotPose;
}>) {
    return (
        <header className="by-page-head">
            <div className="by-page-head-text">
                {eyebrow && <span className="by-page-eyebrow">{eyebrow}</span>}
                <h2>{title}</h2>
                {subtitle && <p>{subtitle}</p>}
                {children && <div className="by-page-head-actions">{children}</div>}
            </div>
            {mascot && <Mascot pose={mascot} size={120} className="by-page-head-mascot" />}
        </header>
    );
}

/** Seção em cartão, com ícone e título. */
export function Section({ icon, title, description, children, className }: PropsWithChildren<{
    icon: IconName;
    title: ReactNode;
    description?: ReactNode;
    className?: string;
}>) {
    return (
        <section className={classes("by-section", className)}>
            <div className="by-section-head">
                <span className="by-section-icon"><BIcon name={icon} size={18} /></span>
                <div>
                    <h3>{title}</h3>
                    {description && <p>{description}</p>}
                </div>
            </div>
            <div className="by-section-body">{children}</div>
        </section>
    );
}

/** Linha de opção com interruptor (roxo). */
export function ToggleRow({ title, description, checked, onChange, note }: {
    title: ReactNode;
    description?: ReactNode;
    checked: boolean;
    onChange(value: boolean): void;
    /** Aviso pequeno ao lado do título (ex.: "reinicia o Discord"). */
    note?: ReactNode;
}) {
    return (
        <div className="by-toggle-row">
            <div className="by-toggle-text">
                <strong>{title}{note && <span className="by-toggle-note">{note}</span>}</strong>
                {description && <span>{description}</span>}
            </div>
            <Switch checked={checked} onChange={onChange} />
        </div>
    );
}

export function ActionGrid({ children }: PropsWithChildren) {
    return <div className="by-action-grid">{children}</div>;
}

/** Bloco de ação rápida: ícone, nome e uma dica curta. */
export function ActionTile({ icon, label, hint, onClick }: { icon: IconName; label: ReactNode; hint?: ReactNode; onClick(): void; }) {
    return (
        <button className="by-action" onClick={onClick}>
            <span className="by-action-icon"><BIcon name={icon} size={18} /></span>
            <span className="by-action-text">
                <strong>{label}</strong>
                {hint && <span>{hint}</span>}
            </span>
        </button>
    );
}

/** Estado vazio com o mascote. */
export function EmptyState({ pose = "dormindo", title, text, children }: PropsWithChildren<{ pose?: MascotPose; title: ReactNode; text?: ReactNode; }>) {
    return (
        <div className="by-empty-state">
            <Mascot pose={pose} size={132} />
            <strong>{title}</strong>
            {text && <span>{text}</span>}
            {children}
        </div>
    );
}
