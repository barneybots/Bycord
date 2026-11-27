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

import { generateCompat, generateCsp } from "./equicordCompat.mjs";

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

// Os plugins se importam por @equicordplugins/...; aqui todos moram em @bycordplugins/...
function rewriteImports(path) {
    if (statSync(path).isDirectory()) {
        for (const child of readdirSync(path)) rewriteImports(join(path, child));
    } else if (/\.(tsx?|css)$/.test(path)) {
        const text = readFileSync(path, "utf8");
        const next = text.replaceAll("@equicordplugins/", "@bycordplugins/");
        if (next !== text) writeFileSync(path, next);
    }
}

// Plugins em "typeLoose" usam tipos que o Vencord descreve diferente do Equicord, mas funcionam igual.
// Para a checagem de tipos não travar, cada arquivo ganha um // @ts-nocheck logo depois do cabeçalho.
function markNoCheck(path) {
    if (statSync(path).isDirectory()) {
        for (const child of readdirSync(path)) markNoCheck(join(path, child));
    } else if (/\.tsx?$/.test(path) && !path.endsWith(".d.ts")) {
        const text = readFileSync(path, "utf8");
        if (text.includes("// @ts-nocheck")) return;
        const end = text.startsWith("/*") ? text.indexOf("*/") + 2 : 0;
        writeFileSync(path, text.slice(0, end) + (end ? "\n\n" : "") + "// @ts-nocheck (Bycord: tipos do Equicord)\n" + text.slice(end).replace(/^\n+/, ""));
    }
}

function copyPlugin(name, srcDir, typeLoose) {
    const entry = readdirSync(srcDir).find(e => e === name || baseName(e) === name);
    if (!entry) throw new Error(`o Equicord não tem mais o plugin "${name}"`);

    const to = join(DEST, entry);
    rmSync(to, { recursive: true, force: true });
    cpSync(join(srcDir, entry), to, { recursive: true });
    rewriteImports(to);
    if (typeLoose) markNoCheck(to);
    return entry;
}

// Peças do núcleo do Equicord que os plugins usam e que o Vencord não tem (arquivos novos, sem conflito).
// Caminhos relativos à raiz do repositório; "src/equicordplugins/..." vai para "src/bycordplugins/...".
function copyCore(path) {
    const from = join(CACHE, path);
    if (!existsSync(from)) throw new Error(`o Equicord não tem mais ${path}`);
    const to = join(ROOT, path.replace(/^src\/equicordplugins\//, "src/bycordplugins/"));
    rmSync(to, { recursive: true, force: true });
    mkdirSync(join(to, ".."), { recursive: true });
    cpSync(from, to, { recursive: true });
    rewriteImports(to);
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
    folders[name] = copyPlugin(name, srcDir, list.typeLoose?.includes(name));
}
for (const path of list.core ?? []) {
    copyCore(path);
}
// Correções do Bycord em plugins do Equicord (Discord mudou e o Equicord ainda não corrigiu na main).
// Cada uma troca um trecho exato; se o Equicord já corrigiu, avisa para tirar da lista; se o trecho sumiu, avisa também.
for (const fix of list.bycordFixes ?? []) {
    const path = join(DEST, folders[fix.plugin] ?? fix.plugin, fix.file);
    const text = existsSync(path) ? readFileSync(path, "utf8") : "";
    if (text.includes(fix.to)) console.log(`Correção já está no Equicord, pode tirar de bycordFixes: ${fix.plugin} (${fix.reason})`);
    else if (text.includes(fix.from)) writeFileSync(path, text.replace(fix.from, () => fix.to));
    else console.warn(`Correção não se aplica mais (o trecho mudou): ${fix.plugin} (${fix.reason})`);
}
const compatMissing = generateCompat(CACHE, ROOT, list);
if (compatMissing.length) console.warn("Não achei no Equicord: " + compatMissing.join(", "));
console.log(`${generateCsp(CACHE, ROOT)} domínios do Equicord liberados no CSP.`);
writeEquicordDevs(join(CACHE, "src", "utils", "constants.ts"), commit);

const available = readdirSync(srcDir).filter(e => !e.startsWith("_")).map(baseName);
const notIncluded = available.filter(n => !list.plugins.includes(n));

list.equicord = { commit, version };
list.folders = folders;
writeFileSync(LIST, JSON.stringify(list, null, 4) + "\n");

// O Equicord tem regras de lint um pouco diferentes; o --fix ajusta ordem de imports e caminhos.
// Só em src/bycordplugins: fora dali a regra path-alias está ligada e o autofix dela grava "\" no Windows.
const pnpm = (...a) => execFileSync(process.platform === "win32" ? "pnpm.cmd" : "pnpm", a, { cwd: ROOT, stdio: "inherit", shell: process.platform === "win32" });
pnpm("exec", "oxlint", "--fix", "src/bycordplugins", "src/utils/equicordDevs.ts");
// Formata CSS/JSON copiados do jeito do projeto (o "pnpm test" confere isso).
pnpm("fmt");

console.log(`${list.plugins.length} plugins e ${(list.core ?? []).length} peças do núcleo sincronizados.`);
if (notIncluded.length) console.log(`Ainda fora do Bycord (${notIncluded.length}): ${notIncluded.join(", ")}`);
