/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { onHealthChange } from "@bycord/health";
import { useEffect, useReducer } from "@webpack/common";

/** Redesenha o componente quando algum plugin ganha ou perde um problema registrado. */
export function useHealth() {
    const [version, bump] = useReducer((n: number) => n + 1, 0);
    useEffect(() => onHealthChange(bump), []);
    return version;
}
