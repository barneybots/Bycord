/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Bycord: confere os patches de TODOS os plugins contra o código de verdade do Discord, sem precisar de conta.
// Baixa os arquivos JS públicos do Discord (canary, ptb ou stable), separa os módulos do webpack e aplica os
// patches de cada plugin na mesma ordem do build, do mesmo jeito que o Bycord faz dentro do Discord
// (canonicalizeMatch de src/utils/patches.ts). Mostra:
//   - "sem módulo": nenhum módulo tem o texto do find (o Discord mudou, ou o módulo está num arquivo não baixado);
//   - "sem efeito": achou o módulo, mas a expressão do replacement não encaixa mais;
//   - "conflito": funciona sozinho, mas para de funcionar depois dos patches das APIs (outro plugin mexeu antes).
//
// Uso:
//   node scripts/checkPatches.mjs [--branch canary|ptb|stable] [--all-chunks] [--only NomeDoPlugin,...] [--json saida.json]
// Os arquivos do Discord ficam em .cache/discord-js/<branch>/ (baixa de novo quando o Discord atualiza).

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import ts from "typescript";

const ROOT = join(import.meta.dirname, "..");
const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i === -1 ? undefined : args[i + 1]; };
const BRANCH = opt("--branch") ?? "canary";
const HOST = { canary: "canary.discord.com", ptb: "ptb.discord.com", stable: "discord.com" }[BRANCH];
if (!HOST) throw new Error(`--branch precisa ser canary, ptb ou stable (veio ${BRANCH})`);
const ONLY = opt("--only")?.split(",");
const CACHE = join(ROOT, ".cache", "discord-js", BRANCH);
mkdirSync(CACHE, { recursive: true });

/* ---------------- canonicalizeMatch do próprio Bycord ---------------- */

const { build } = await import("esbuild");
const canonFile = join(ROOT, ".cache", "discord-js", "canon.mjs");
await build({
    entryPoints: [join(ROOT, "src/utils/patches.ts")], bundle: true, format: "esm", platform: "node",
    outfile: canonFile, logLevel: "error",
    alias: { "@utils": join(ROOT, "src/utils"), "@vencord/discord-types": join(ROOT, "packages/discord-types") },
});
const { canonicalizeMatch } = await import(pathToFileURL(canonFile).href + "?" + Date.now());

/* ---------------- Código do Discord ---------------- */

async function get(url) {
    const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Bycord patch checker)" } });
    if (!r.ok) throw new Error(`${url} respondeu ${r.status}`);
    return r.text();
}

async function fetchDiscord() {
    const cached = () => readdirSync(CACHE).filter(f => f.endsWith(".js"));
    if (args.includes("--offline")) return cached();
    let html;
    try {
        html = await get(`https://${HOST}/app`);
    } catch (e) {
        // O Discord às vezes recusa depois de muitos downloads: usa o que já foi baixado.
        if (!cached().length) throw e;
        console.warn(`  ${e.message}: usando os ${cached().length} arquivos já baixados`);
        return cached();
    }
    const initial = [...new Set([...html.matchAll(/\/assets\/([\w.-]+\.js)/g)].map(m => m[1]))];
    const main = initial.find(f => f.startsWith("web.")) ?? initial[0];
    const save = async file => {
        const path = join(CACHE, file);
        if (existsSync(path) && statSync(path).size > 0) return;
        writeFileSync(path, await get(`https://${HOST}/assets/${file}`));
    };
    await save(main);
    // Mapa dos arquivos carregados sob demanda, no runtime do webpack: ".u=e=>{if(ID===e)return ...; return ""+e+"."+({ID:"hash"})[e]+".js"}"
    const web = readFileSync(join(CACHE, main), "utf8");
    const u = web.slice(web.indexOf(".u=e=>"), web.indexOf(".u=e=>") + 3_000_000);
    const special = [...u.matchAll(/if\((\d+)===e\)return""\+e\+"\.([0-9a-f]+)\.js"/g)].map(m => `${m[1]}.${m[2]}.js`);
    const objStart = u.indexOf("return\"\"+({");
    // Estes têm só o hash no nome do arquivo: return ""+({ID:"hash"})[e]+".js"
    const lazy = objStart === -1 ? [] : [...u.slice(objStart, u.indexOf("})[e]", objStart)).matchAll(/(\d+):"([0-9a-f]+)"/g)].map(m => `${m[2]}.js`);
    const files = [...new Set([...initial, ...special, ...(args.includes("--all-chunks") ? lazy : [])])];
    let done = 0;
    const queue = [...files];
    await Promise.all(Array.from({ length: 16 }, async () => {
        for (let f; (f = queue.shift());) {
            try { await save(f); } catch (e) { console.warn(`  não baixei ${f}: ${e.message}`); }
            if (++done % 200 === 0) console.log(`  ${done}/${files.length} arquivos`);
        }
    }));
    return files.filter(f => existsSync(join(CACHE, f)));
}

/** Separa os módulos do webpack: propriedades com nome numérico cujo valor é uma função. */
function splitModules(files) {
    const modules = [];
    for (const file of files) {
        const text = readFileSync(join(CACHE, file), "utf8");
        const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS);
        const visit = node => {
            if (ts.isObjectLiteralExpression(node)) {
                const props = node.properties;
                const numeric = props.filter(p => p.name && ts.isNumericLiteral(p.name));
                if (numeric.length && numeric.length >= props.length / 2) {
                    for (const p of numeric) {
                        if (ts.isMethodDeclaration(p)) modules.push({ id: p.name.text, code: p.getText(sf), file });
                        else if (ts.isPropertyAssignment(p) && (ts.isArrowFunction(p.initializer) || ts.isFunctionExpression(p.initializer)))
                            modules.push({ id: p.name.text, code: p.initializer.getText(sf), file });
                    }
                    return;
                }
            }
            ts.forEachChild(node, visit);
        };
        visit(sf);
    }
    return modules;
}

/* ---------------- Patches dos plugins (lidos do código-fonte) ---------------- */

const TARGET_OFF = new Set(["web", "browser", "vesktop", "dev", "equibop", "userscript"]);

function pluginEntries() {
    const dirs = ["plugins/_api", "plugins/_core", "bycordplugins/_api", "bycordplugins/_core", "plugins", "bycordplugins", "userplugins"];
    const out = [];
    for (const dir of dirs) {
        const full = join(ROOT, "src", dir);
        if (!existsSync(full)) continue;
        for (const entry of readdirSync(full, { withFileTypes: true })) {
            const { name } = entry;
            if (name.startsWith("_") || name.startsWith(".") || name === "index.ts" || name.endsWith(".json")) continue;
            if (name === "node_modules" || (!entry.isDirectory() && !/\.[jt]sx?$/.test(name))) continue;
            const target = name.replace(/\.tsx?$/, "").split(".")[1];
            if (target && TARGET_OFF.has(target)) continue;
            const file = entry.isDirectory()
                ? ["index.tsx", "index.ts"].map(f => join(full, name, f)).find(existsSync)
                : join(full, name);
            if (file) out.push({ dir, file, core: dir.endsWith("_core") || dir.endsWith("_api") });
        }
    }
    return out;
}

function literal(node) {
    if (!node) return undefined;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
    if (ts.isRegularExpressionLiteral(node)) {
        const t = node.text;
        const end = t.lastIndexOf("/");
        return new RegExp(t.slice(1, end), t.slice(end + 1));
    }
    return null; // não dá para ler sem executar
}

function readPatches({ file }) {
    const text = readFileSync(file, "utf8");
    const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    let name = null;
    let dependencies = [];
    const patches = [];
    let unreadable = 0;
    const prop = (obj, key) => obj.properties.find(p => ts.isPropertyAssignment(p) && p.name?.getText(sf) === key)?.initializer;
    const visit = node => {
        if (ts.isCallExpression(node) && node.expression.getText(sf) === "definePlugin" && ts.isObjectLiteralExpression(node.arguments[0])) {
            const def = node.arguments[0];
            name = literal(prop(def, "name")) ?? name;
            const deps = prop(def, "dependencies");
            if (deps && ts.isArrayLiteralExpression(deps)) dependencies = deps.elements.map(literal).filter(x => typeof x === "string");
            const arr = prop(def, "patches");
            if (arr && ts.isArrayLiteralExpression(arr)) {
                for (const el of arr.elements) {
                    if (!ts.isObjectLiteralExpression(el)) { unreadable++; continue; }
                    const find = literal(prop(el, "find"));
                    const rep = prop(el, "replacement");
                    const reps = rep && ts.isArrayLiteralExpression(rep) ? rep.elements : rep ? [rep] : [];
                    const replacements = reps.map(r => ts.isObjectLiteralExpression(r)
                        ? { match: literal(prop(r, "match")), replace: literal(prop(r, "replace")) }
                        : { match: null });
                    const flag = k => prop(el, k)?.kind === ts.SyntaxKind.TrueKeyword;
                    if (find == null || replacements.some(r => r.match == null)) { unreadable++; continue; }
                    patches.push({
                        find, replacements,
                        all: flag("all"), noWarn: flag("noWarn"), group: flag("group"),
                        conditional: !!prop(el, "predicate"),
                    });
                }
            } else if (arr) unreadable++;
        }
        ts.forEachChild(node, visit);
    };
    visit(sf);
    return { name, patches, unreadable, dependencies };
}

/* ---------------- Simulação ---------------- */

const findText = find => typeof find === "string" ? canonicalizeMatch(find) : canonicalizeMatch(find);
/** Módulos que têm o find, olhando o código já com os patches anteriores (como no Discord). */
function modulesFor(modules, find, code) {
    const f = findText(find);
    return modules.filter(m => { const c = code.get(m.id); return typeof f === "string" ? c.includes(f) : f.test(c); });
}

/** Aplica os patches de um plugin em `code` (mapa id → código, alterado no lugar). Devolve os problemas. */
function apply(plugin, modules, code) {
    const problems = [];
    for (const patch of plugin.patches) {
        const found = modulesFor(modules, patch.find, code);
        if (!found.length) {
            if (!patch.noWarn) problems.push({ kind: "sem módulo", find: String(patch.find), conditional: patch.conditional });
            continue;
        }
        const run = mod => {
            const before = code.get(mod.id);
            let current = before;
            const local = [];
            for (const r of patch.replacements) {
                const match = canonicalizeMatch(r.match);
                const regex = typeof match === "string" ? null : new RegExp(match.source, match.flags);
                const hit = regex ? regex.test(current) : current.includes(match);
                if (!hit) {
                    local.push({ kind: "sem efeito", find: String(patch.find), match: String(r.match), module: mod.id, conditional: patch.conditional });
                    if (patch.group) { current = before; break; }
                    continue;
                }
                // Funções de replace não dá para rodar aqui: o texto fica igual (só a posição importa para os próximos).
                const replace = typeof r.replace === "string" ? r.replace : "$&";
                current = regex ? current.replace(new RegExp(match.source, match.flags), replace) : current.replace(match, replace);
            }
            return { current, local };
        };
        if (patch.all) {
            for (const mod of found) {
                const { current, local } = run(mod);
                code.set(mod.id, current);
                if (!patch.noWarn) problems.push(...local);
            }
            continue;
        }
        // Sem "all", o Bycord aplica no primeiro módulo carregado que tem o find. Não dá para saber a ordem de carga
        // daqui, então vale se algum dos candidatos aceitar todas as substituições.
        const tries = found.map(mod => ({ mod, ...run(mod) }));
        const good = tries.find(t => !t.local.length) ?? tries[0];
        code.set(good.mod.id, good.current);
        if (!patch.noWarn) problems.push(...good.local.map(p => found.length > 1 ? { ...p, note: `${found.length} módulos têm o find` } : p));
    }
    return problems;
}

console.log(`Baixando o Discord ${BRANCH} (${HOST})…`);
const files = await fetchDiscord();
console.log(`${files.length} arquivos; separando os módulos…`);
const allModules = splitModules(files);
console.log(`${allModules.length} módulos.`);

const plugins = pluginEntries().map(e => ({ ...e, ...readPatches(e) })).filter(p => p.name && (p.patches.length || p.unreadable));
const core = plugins.filter(p => p.core);
const byName = new Map(plugins.map(p => [p.name, p]));
const pristine = () => new Map(allModules.map(m => [m.id, m.code]));

// Base comum: patches dos plugins obrigatórios (_core) já aplicados, como no Discord.
const base = pristine();
const coreProblems = new Map();
for (const p of core.filter(p => p.dir.endsWith("_core"))) coreProblems.set(p.name, apply(p, allModules, base));
// Com as APIs: todas as APIs ligadas (o que acontece quando algum plugin usa cada uma).
const withApis = new Map(base);
const apiProblems = new Map();
for (const p of core.filter(p => p.dir.endsWith("_api"))) apiProblems.set(p.name, apply(p, allModules, withApis));

const report = [];
for (const p of plugins) {
    if (ONLY && !ONLY.includes(p.name)) continue;
    // Dependências (ex.: MessageLoggerEnhanced precisa do MessageLogger) entram antes, como no Discord.
    const withDeps = start => { const code = new Map(start); for (const d of p.dependencies) { const dep = byName.get(d); if (dep && !dep.core) apply(dep, allModules, code); } return code; };
    const alone = p.core ? (apiProblems.get(p.name) ?? coreProblems.get(p.name) ?? []) : apply(p, allModules, withDeps(base));
    const apis = p.core ? [] : apply(p, allModules, withDeps(withApis));
    const key = x => `${x.kind}|${x.find}|${x.match}`;
    const aloneKeys = new Set(alone.map(key));
    const conflicts = apis.filter(x => !aloneKeys.has(key(x))).map(x => ({ ...x, kind: "conflito" }));
    const problems = [...alone, ...conflicts];
    if (problems.length || p.unreadable) report.push({ plugin: p.name, file: p.file.replace(ROOT + "\\", "").replaceAll("\\", "/"), problems, unreadable: p.unreadable });
}

const real = report.filter(r => r.problems.some(x => !x.conditional));
console.log(`\n${plugins.length} plugins com patches; ${real.length} com problema no Discord ${BRANCH}:\n`);
for (const r of real) {
    console.log(`● ${r.plugin}  (${r.file})`);
    for (const x of r.problems.filter(x => !x.conditional)) {
        console.log(`    ${x.kind}${x.note ? ` (${x.note})` : ""}: find ${x.find.slice(0, 90)}${x.match ? `\n        match ${x.match.slice(0, 140)}` : ""}`);
    }
}
const unread = report.filter(r => r.unreadable).map(r => r.plugin);
if (unread.length) console.log(`\nCom patches que não dá para ler sem rodar (montados em código): ${unread.join(", ")}`);
if (opt("--json")) writeFileSync(opt("--json"), JSON.stringify(report, null, 2));
if (!args.includes("--all-chunks")) console.log("\n(\"sem módulo\" pode ser módulo num arquivo carregado sob demanda: rode com --all-chunks para baixar todos.)");
