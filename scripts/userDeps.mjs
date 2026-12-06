/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Bycord: pacotes npm dos plugins pessoais (src/userplugins).
//
// src/userplugins é ignorada pelo git, então o git pull nunca mexe nela. Mas um "pnpm add -w pacote" na
// raiz muda o package.json e o pnpm-lock.yaml, que são do Bycord: na próxima atualização que mexer neles,
// o git pull se recusa a continuar. Por isso os pacotes dos plugins pessoais ficam em
// src/userplugins/package.json, com node_modules e lockfile próprios, fora do workspace. O build acha
// eles normalmente, porque o esbuild procura node_modules subindo a partir da pasta do plugin.
//
//   node scripts/userDeps.mjs prepare         antes do git pull: passa para src/userplugins os pacotes que
//                                             alguém pôs na raiz (pnpm add -w) e devolve o package.json e o
//                                             pnpm-lock.yaml da raiz ao que está no git
//   node scripts/userDeps.mjs install [--root] depois do git pull: com --root, roda antes o pnpm install da
//                                             raiz; depois instala os pacotes de src/userplugins, se tiver
//   node scripts/userDeps.mjs add <pacote...>  adiciona pacotes em src/userplugins (ex.: jszip@3.10.1)
//   node scripts/userDeps.mjs list            mostra os pacotes de src/userplugins em JSON
//
// Usado pelo atualizador de dentro do Discord (src/main/updater/git.ts) e pelo instalador do Bycord.

import { execFileSync, spawnSync } from "child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { delimiter, join } from "path";

const ROOT = join(import.meta.dirname, "..");
const USER_DIR = join(ROOT, "src", "userplugins");
const USER_PKG = join(USER_DIR, "package.json");
const ROOT_FILES = ["package.json", "pnpm-lock.yaml"];
const DEP_FIELDS = ["dependencies", "devDependencies", "optionalDependencies"];

const log = msg => console.log(msg);

function git(...args) {
    return execFileSync("git", args, { cwd: ROOT, encoding: "utf8" });
}

/** Acha o pnpm no PATH (pnpm.exe portátil, pnpm.cmd do npm/corepack ou pnpm no Linux/macOS). */
function findPnpm() {
    const names = process.platform === "win32" ? ["pnpm.exe", "pnpm.cmd"] : ["pnpm"];
    for (const dir of (process.env.PATH ?? process.env.Path ?? "").split(delimiter)) {
        for (const name of names) {
            if (dir && existsSync(join(dir, name))) return join(dir, name);
        }
    }
    return null;
}

/** Só deixa passar argumentos sem caracteres que o cmd.exe interpretaria dentro de aspas. */
function safeArg(arg) {
    if (/["%\r\n]/.test(arg)) throw new Error(`argumento inválido: ${arg}`);
    return arg;
}

function pnpm(cwd, args) {
    const bin = findPnpm();
    if (!bin) throw new Error("não achei o pnpm no PATH");
    // Um .cmd só roda pelo cmd.exe; entre aspas, ^ < > & | são texto normal (versões como ^1.2.0).
    const isCmd = bin.endsWith(".cmd");
    const r = isCmd
        ? spawnSync([bin, ...args.map(safeArg)].map(a => `"${a}"`).join(" "), { cwd, stdio: "inherit", shell: true })
        : spawnSync(bin, args, { cwd, stdio: "inherit" });
    if (r.error) throw r.error;
    if (r.status !== 0) throw new Error(`pnpm ${args.join(" ")} falhou (código ${r.status})`);
}

function readJson(path) {
    return JSON.parse(readFileSync(path, "utf8"));
}

function readUserPkg() {
    if (existsSync(USER_PKG)) return readJson(USER_PKG);
    return {
        name: "bycord-userplugins",
        private: true,
        description: "Pacotes npm dos seus plugins pessoais. O git ignora esta pasta: atualizar o Bycord não mexe aqui.",
        dependencies: {}
    };
}

function writeUserPkg(pkg) {
    mkdirSync(USER_DIR, { recursive: true });
    pkg.dependencies = Object.fromEntries(Object.entries(pkg.dependencies ?? {}).sort(([a], [b]) => a.localeCompare(b)));
    writeFileSync(USER_PKG, JSON.stringify(pkg, null, 4) + "\n");
}

function prepare() {
    const changed = git("diff", "--name-only", "HEAD", "--", ...ROOT_FILES).split("\n").map(s => s.trim()).filter(Boolean);
    if (!changed.length) {
        log("O package.json e o pnpm-lock.yaml da raiz estão como no Bycord.");
        return;
    }

    if (changed.includes("package.json")) {
        const head = JSON.parse(git("show", "HEAD:package.json"));
        const now = readJson(join(ROOT, "package.json"));
        const known = new Set(DEP_FIELDS.flatMap(f => Object.keys(head[f] ?? {})));
        const added = {};
        for (const field of DEP_FIELDS) {
            for (const [name, spec] of Object.entries(now[field] ?? {})) {
                if (!known.has(name)) added[name] = spec;
            }
        }
        const names = Object.keys(added);
        if (names.length) {
            const pkg = readUserPkg();
            pkg.dependencies = { ...pkg.dependencies, ...added };
            writeUserPkg(pkg);
            log(`Pacotes adicionados na raiz movidos para src/userplugins: ${names.join(", ")}`);
        }
    }

    git("checkout", "HEAD", "--", ...changed);
    log(`Voltou ao que está no Bycord: ${changed.join(", ")}`);
}

function install(withRoot) {
    if (withRoot) {
        if (findPnpm()) {
            log("> pnpm install --frozen-lockfile");
            pnpm(ROOT, ["install", "--frozen-lockfile"]);
        } else {
            log("Aviso: não achei o pnpm; pulando o pnpm install da raiz.");
        }
    }
    const deps = existsSync(USER_PKG) ? Object.keys(readJson(USER_PKG).dependencies ?? {}) : [];
    if (!deps.length) {
        log("Nenhum pacote dos plugins pessoais.");
        return;
    }
    log(`> pnpm install (src/userplugins: ${deps.join(", ")})`);
    pnpm(USER_DIR, ["install", "--ignore-workspace"]);
}

const PACKAGE_RE = /^(@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*(@[\w.^~*+-]+)?$/i;

function add(specs) {
    if (!specs.length) throw new Error("diga quais pacotes, por exemplo: jszip@3.10.1");
    for (const s of specs) {
        if (!PACKAGE_RE.test(s)) throw new Error(`nome de pacote inválido: ${s}`);
    }
    if (!existsSync(USER_PKG)) writeUserPkg(readUserPkg());
    log(`> pnpm add ${specs.join(" ")} (em src/userplugins)`);
    pnpm(USER_DIR, ["add", "--ignore-workspace", ...specs]);
}

function list() {
    const deps = existsSync(USER_PKG) ? readJson(USER_PKG).dependencies ?? {} : {};
    console.log(JSON.stringify(Object.entries(deps).map(([name, version]) => ({ name, version }))));
}

const [command, ...rest] = process.argv.slice(2);
try {
    if (command === "prepare") prepare();
    else if (command === "install") install(rest.includes("--root"));
    else if (command === "add") add(rest);
    else if (command === "list") list();
    else throw new Error("uso: node scripts/userDeps.mjs prepare | install [--root] | add <pacote...> | list");
} catch (e) {
    console.error(`Erro: ${e instanceof Error ? e.message : e}`);
    process.exit(1);
}
