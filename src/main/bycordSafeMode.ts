/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Modo de segurança do Bycord (lado nativo).
//
// A cada abertura o estado vira "starting". Quando o Discord abre direito, a interface confirma ("ok").
// Fechar o Discord normalmente grava "closed". Se a abertura anterior ficou em "starting" (travou antes
// de confirmar), conta como falha. Com 2 falhas seguidas, esta abertura vem em modo de segurança, e ele
// continua ligado ("safe") até a pessoa sair dele pela interface.

import { IpcEvents } from "@shared/IpcEvents";
import { app, ipcMain } from "electron";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";

import { RendererSettings } from "./settings";
import { DATA_DIR } from "./utils/constants";

type BootState = "starting" | "ok" | "closed" | "safe";
interface BootFile {
    state: BootState;
    failedBoots: number;
}

const FILE = join(DATA_DIR, "bycord-boot.json");
const FAILS_TO_TRIGGER = 2;

function read(): BootFile {
    try {
        const data = JSON.parse(readFileSync(FILE, "utf-8"));
        return { state: data.state ?? "closed", failedBoots: Number(data.failedBoots) || 0 };
    } catch {
        return { state: "closed", failedBoots: 0 };
    }
}

function write(data: BootFile) {
    try {
        mkdirSync(DATA_DIR, { recursive: true });
        writeFileSync(FILE, JSON.stringify(data));
    } catch { }
}

const enabled = RendererSettings.store.plugins?.Bycord?.safeMode !== false;
const previous = read();
const failedBoots = previous.state === "starting" ? previous.failedBoots + 1 : 0;
const active = enabled && (previous.state === "safe" || failedBoots >= FAILS_TO_TRIGGER);

let current: BootFile = active
    ? { state: "safe", failedBoots }
    : { state: "starting", failedBoots };
write(current);

ipcMain.on(IpcEvents.BYCORD_GET_SAFE_MODE, e => {
    e.returnValue = { active, failedBoots };
});

ipcMain.handle(IpcEvents.BYCORD_CONFIRM_BOOT, () => {
    if (current.state === "safe") return;
    current = { state: "ok", failedBoots: 0 };
    write(current);
});

ipcMain.handle(IpcEvents.BYCORD_EXIT_SAFE_MODE, () => {
    current = { state: "ok", failedBoots: 0 };
    write(current);
});

app.on("before-quit", () => {
    if (current.state === "safe") return;
    current = { state: "closed", failedBoots: 0 };
    write(current);
});
