/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Ferramentas portáteis do instalador do Bycord.
//
// No modo Completo, quando o PC não tem Git, Node ou pnpm, o instalador baixa versões portáteis para
// %APPDATA%\Bycord\tools sem mexer no Windows. O atualizador por git (git pull + node build.mjs) roda
// de dentro do Discord, cujo PATH não tem essas pastas: este arquivo devolve um env com elas na frente.

import { existsSync } from "fs";
import { delimiter, join } from "path";

// Mesma ordem e pastas do instalador (Bycord-Installer/tools.go).
const TOOL_BIN_DIRS = [["git", "cmd"], ["node"], ["pnpm"]];

export function toolsEnv(): NodeJS.ProcessEnv | undefined {
    if (process.platform !== "win32" || !process.env.APPDATA) return undefined;

    const root = join(process.env.APPDATA, "Bycord", "tools");
    const dirs = TOOL_BIN_DIRS.map(parts => join(root, ...parts)).filter(d => existsSync(d));
    if (!dirs.length) return undefined;

    // No Windows a variável pode vir como "Path"; junta tudo numa só.
    const env = { ...process.env };
    const pathKey = Object.keys(env).find(k => k.toUpperCase() === "PATH") ?? "PATH";
    const current = env[pathKey] ?? "";
    for (const k of Object.keys(env)) if (k.toUpperCase() === "PATH") delete env[k];
    env.PATH = [...dirs, current].filter(Boolean).join(delimiter);
    return env;
}
