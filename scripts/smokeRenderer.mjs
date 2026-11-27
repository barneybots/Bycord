/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Bycord: carrega o dist/renderer.js num ambiente falso (tudo que vem do Discord responde qualquer coisa) para
// pegar erros no carregamento do próprio código, como um módulo usando um valor de outro que ainda não carregou.
// Esse tipo de erro passa pela checagem de tipos e pelo build, mas no Discord faz o Bycord inteiro não abrir.
// Uso: node scripts/smokeRenderer.mjs [dist/renderer.js]
import fs from "fs";
import vm from "vm";
const file = process.argv[2] ?? "dist/renderer.js";
const any = () => {
    const fn = function () { };
    const p = new Proxy(fn, {
        get: (t, k) => k === Symbol.toPrimitive ? () => "" : k === "then" ? (() => p) : k === Symbol.iterator ? function* () { } : (k in t && k !== "prototype" ? t[k] : p),
        apply: () => p, construct: () => p, has: () => true,
        ownKeys: () => Reflect.ownKeys(fn), getOwnPropertyDescriptor: (t, k) => Reflect.getOwnPropertyDescriptor(t, k),
    });
    return p;
};
const store = new Map();
const base = {
    console: { log() { }, info() { }, warn() { }, debug() { }, error: (...a) => errors.push(a.map(String).join(" ")) },
    setTimeout, clearTimeout, setInterval: () => 0, clearInterval() { }, queueMicrotask, Promise, URL, TextEncoder, TextDecoder,
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) },
    VencordNative: any(), DiscordNative: any(), document: any(), navigator: { userAgent: "Discord", platform: "Win32", language: "pt-BR" },
    location: { href: "https://discord.com/app", origin: "https://discord.com", hostname: "discord.com", pathname: "/app", search: "" },
};
const errors = [];
const g = new Proxy(base, { get: (t, k) => (k in t ? t[k] : k in globalThis ? globalThis[k] : (t[k] = any())), has: () => true });
base.window = g; base.self = g; base.globalThis = g;
const ctx = vm.createContext(g);
const later = [];
process.on("uncaughtException", e => later.push(e?.name + ": " + String(e?.message).slice(0, 120)));
process.on("unhandledRejection", e => later.push(e?.name + ": " + String(e?.message).slice(0, 120)));
try {
    vm.runInContext(fs.readFileSync(file, "utf8"), ctx, { filename: "renderer.js" });
} catch (e) {
    console.log("FALHOU no carregamento:", e?.name, "-", String(e?.message).slice(0, 200));
    process.exit(1);
}
await new Promise(r => setTimeout(r, 300));
console.log("OK: carregou sem erro" + (later.length ? ` (depois, ${later.length} erros do ambiente falso: ${[...new Set(later)].slice(0, 2).join(" / ")})` : ""));
process.exit(0);
