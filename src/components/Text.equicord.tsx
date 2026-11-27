/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Equicord and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Acréscimos do Equicord para Text.tsx. Gerado por scripts/syncEquicord.mjs: não edite à mão.
/* eslint-disable */




export const TextSizes = {
    xxs: { fontSize: "10px", lineHeight: "1.2" },
    xs: { fontSize: "12px", lineHeight: "1.33333" },
    sm: { fontSize: "14px", lineHeight: "1.28571" },
    md: { fontSize: "16px", lineHeight: "1.25" },
    lg: { fontSize: "20px", lineHeight: "1.2" },
    xl: { fontSize: "24px", lineHeight: "1.25" },
    xxl: { fontSize: "32px", lineHeight: "1.25" },
} as const;

export const TextWeights = {
    thin: "100",
    extralight: "200",
    light: "300",
    normal: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
    extrabold: "800",
} as const;

export const TextColors = {
    "text-default": "var(--text-default)",
    "text-muted": "var(--text-muted)",
    "text-link": "var(--text-link)",
    "text-danger": "var(--text-feedback-critical)",
    "text-brand": "var(--text-brand)",
    "text-strong": "var(--text-strong)",
    "text-subtle": "var(--text-subtle)",
    "text-invert": "var(--text-invert)",
    "text-feedback-critical": "var(--text-feedback-critical)",
    "text-feedback-info": "var(--text-feedback-info)",
    "text-feedback-positive": "var(--text-feedback-positive)",
    "text-feedback-warning": "var(--text-feedback-warning)",
    "text-status-dnd": "var(--text-status-dnd)",
    "text-status-idle": "var(--text-status-idle)",
    "text-status-offline": "var(--text-status-offline)",
    "text-status-online": "var(--text-status-online)",
    "control-text-critical": "var(--control-text-critical-secondary-default)",
    "control-text-primary": "var(--control-text-primary-default)",
} as const;

export type TextColor = keyof typeof TextColors;
