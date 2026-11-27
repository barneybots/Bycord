/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Traz plugins do Equicord (https://github.com/Equicord/Equicord, GPL-3.0) para src/bycordplugins.
// A lista de plugins fica em src/bycordplugins/_equicord.json; os autores continuam nos plugins
// e a lista de autores do Equicord vai para src/utils/equicordDevs.ts.
//
// Uso:
//   node scripts/syncEquicord.mjs                 atualiza os plugins da lista
//   node scripts/syncEquicord.mjs --ref <commit>  usa um commit/branch específico do Equicord
//   node scripts/syncEquicord.mjs --add nomeA,nomeB  adiciona plugins à lista e traz

import { execFileSync } from "child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "fs";
import { join } from "path";

const ROOT = join(import.meta.dirname, "..");
const CACHE = join(ROOT, ".cache", "equicord");
const LIST = join(ROOT, "src", "bycordplugins", "_equicord.json");
const DEST = join(ROOT, "src", "bycordplugins");
const DEVS_OUT = join(ROOT, "src", "utils", "equicordDevs.ts");
const REPO = "https://github.com/Equicord/Equicord.git";

const args = process.argv.slice(2);
const argValue = name => {
    const i = args.indexOf(name);
    return i === -1 ? undefined : args[i + 1];
};

const git = (...a) => execFileSync("git", a, { cwd: CACHE, encoding: "utf8" }).trim();

function fetchEquicord(ref) {
    if (!existsSync(join(CACHE, ".git"))) {
        mkdirSync(CACHE, { recursive: true });
        execFileSync("git", ["clone", "--quiet", "--filter=blob:none", REPO, CACHE], { stdio: "inherit" });
    } else {
        git("fetch", "--quiet", "origin");
    }
    git("checkout", "--quiet", "--detach", ref ?? "origin/HEAD");
    return {
        commit: git("rev-parse", "--short", "HEAD"),
        version: JSON.parse(readFileSync(join(CACHE, "package.json"), "utf8")).version,
    };
}

// O nome da pasta pode ter sufixo de alvo (ex.: "songLink.desktop").
const baseName = entry => entry.replace(/\.tsx?$/, "").split(".")[0];

function copyPlugin(name, srcDir) {
    const entry = readdirSync(srcDir).find(e => e === name || baseName(e) === name);
    if (!entry) throw new Error(`o Equicord não tem mais o plugin "${name}"`);

    const from = join(srcDir, entry);
    const to = join(DEST, entry);
    rmSync(to, { recursive: true, force: true });
    cpSync(from, to, { recursive: true });

    // Os plugins se importam por @equicordplugins/...; aqui todos moram em @bycordplugins/...
    const rewrite = path => {
        if (statSync(path).isDirectory()) {
            for (const child of readdirSync(path)) rewrite(join(path, child));
        } else if (/\.(tsx?|css)$/.test(path)) {
            const text = readFileSync(path, "utf8");
            const next = text.replaceAll("@equicordplugins/", "@bycordplugins/");
            if (next !== text) writeFileSync(path, next);
        }
    };
    rewrite(to);
    return entry;
}

function writeEquicordDevs(constantsPath, commit) {
    const src = readFileSync(constantsPath, "utf8");
    const start = src.indexOf("export const EquicordDevs = ");
    const endMarker = "} satisfies Record<string, Dev>);";
    const end = src.indexOf(endMarker, start);
    if (start === -1 || end === -1) throw new Error("não achei EquicordDevs em src/utils/constants.ts do Equicord");

    const block = src.slice(start, end + endMarker.length).replace("export const EquicordDevs = ", "export const EquicordDevs = /* #__PURE__*/ ");
    writeFileSync(DEVS_OUT, `/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Equicord and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Autores dos plugins vindos do Equicord (https://github.com/Equicord/Equicord, commit ${commit}).
// Gerado por scripts/syncEquicord.mjs: não edite à mão.

import type { Dev } from "./constants";

${block}

export const EquicordDevsById = /* #__PURE__*/ (() =>
    Object.freeze(Object.fromEntries(
        Object.entries(EquicordDevs)
            .filter(d => d[1].id !== 0n)
            .map(([_, v]) => [v.id, v] as const)
    ))
)() as Record<string, Dev>;
`);
}

const list = JSON.parse(readFileSync(LIST, "utf8"));
const toAdd = argValue("--add")?.split(",").map(s => s.trim()).filter(Boolean) ?? [];
for (const name of toAdd) if (!list.plugins.includes(name)) list.plugins.push(name);
list.plugins.sort((a, b) => a.localeCompare(b));

const { commit, version } = fetchEquicord(argValue("--ref"));
console.log(`Equicord ${version} (${commit})`);

const srcDir = join(CACHE, "src", "equicordplugins");
const folders = {};
for (const name of list.plugins) {
    folders[name] = copyPlugin(name, srcDir);
}
writeEquicordDevs(join(CACHE, "src", "utils", "constants.ts"), commit);

const available = readdirSync(srcDir).filter(e => !e.startsWith("_")).map(baseName);
const notIncluded = available.filter(n => !list.plugins.includes(n));

list.equicord = { commit, version };
list.folders = folders;
writeFileSync(LIST, JSON.stringify(list, null, 4) + "\n");

// O Equicord tem regras de lint um pouco diferentes; o --fix ajusta ordem de imports e caminhos.
execFileSync(process.platform === "win32" ? "pnpm.cmd" : "pnpm", ["exec", "oxlint", "--fix", "src/bycordplugins", "src/utils/equicordDevs.ts"], { cwd: ROOT, stdio: "inherit", shell: process.platform === "win32" });

console.log(`${list.plugins.length} plugins sincronizados em src/bycordplugins.`);
if (notIncluded.length) console.log(`Ainda fora do Bycord (${notIncluded.length}): ${notIncluded.join(", ")}`);
