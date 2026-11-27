/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Exporta os dados que o site (eqp.wtf/bycord) mostra: plugins, temas e novidades.
// Uso: node scripts/exportSiteData.mjs <arquivo.json>

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "fs";
import { join } from "path";
import ts from "typescript";

const ROOT = join(import.meta.dirname, "..");
const read = p => readFileSync(join(ROOT, p), "utf8");
const parse = (path, text = readFileSync(path, "utf8")) =>
    ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
const str = n => n && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) ? n.text : undefined;
const nameOf = p => p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : undefined;
const props = obj => Object.fromEntries(obj.properties.filter(ts.isPropertyAssignment).map(p => [nameOf(p), p.initializer]));

// { chave: nome } das listas de autores (Devs, EquicordDevs, BycordDevs).
function devNames(file, constName) {
    const out = {};
    const visit = node => {
        if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === constName) {
            const walk = n => {
                if (ts.isObjectLiteralExpression(n) && n.properties.some(p => nameOf(p) === "name")) return;
                if (ts.isPropertyAssignment(n) && ts.isObjectLiteralExpression(n.initializer)) {
                    const name = str(props(n.initializer).name);
                    if (name) out[nameOf(n)] = name;
                }
                ts.forEachChild(n, walk);
            };
            walk(node);
        }
        ts.forEachChild(node, visit);
    };
    visit(parse(join(ROOT, file)));
    return out;
}

const DEVS = {
    Devs: devNames("src/utils/constants.ts", "Devs"),
    EquicordDevs: devNames("src/utils/equicordDevs.ts", "EquicordDevs"),
    BycordDevs: devNames("src/utils/bycordDevs.ts", "BycordDevs"),
};

const pt = JSON.parse(read("src/bycord/i18n/plugins.pt.json"));
const equicordFolders = new Set(Object.values(JSON.parse(read("src/bycordplugins/_equicord.json")).folders ?? {}));

function filesOf(path) {
    if (!statSync(path).isDirectory()) return /\.tsx?$/.test(path) ? [path] : [];
    return readdirSync(path).flatMap(e => filesOf(join(path, e)));
}

const plugins = [];
for (const dir of ["src/plugins", "src/bycordplugins"]) {
    for (const entry of readdirSync(join(ROOT, dir))) {
        if (entry.startsWith("_") || entry.startsWith(".")) continue;
        // Só para desenvolvedores, Vesktop, Equibop ou navegador: não aparece no app instalado.
        if (/\.(dev|web|vesktop|equibop)(\.tsx?)?$/.test(entry)) continue;
        for (const file of filesOf(join(ROOT, dir, entry))) {
            let found = null;
            const visit = node => {
                if (!found && ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "definePlugin"
                    && node.arguments[0] && ts.isObjectLiteralExpression(node.arguments[0])) {
                    found = props(node.arguments[0]);
                }
                ts.forEachChild(node, visit);
            };
            visit(parse(file));
            if (!found) continue;

            const name = str(found.name);
            const description = str(found.description) ?? "";
            const flag = key => found[key]?.kind === ts.SyntaxKind.TrueKeyword;
            if (!name || flag("required") || flag("hidden")) break;
            if (name.endsWith("API") && !found.settings && !found.options) break;

            const authors = found.authors && ts.isArrayLiteralExpression(found.authors)
                ? found.authors.elements.map(e => ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression)
                    ? DEVS[e.expression.text]?.[e.name.text] ?? e.name.text
                    : null).filter(Boolean)
                : [];
            const tags = found.tags && ts.isArrayLiteralExpression(found.tags) ? found.tags.elements.map(str).filter(Boolean) : [];
            const source = dir === "src/plugins" ? "vencord" : equicordFolders.has(entry) ? "equicord" : "bycord";

            plugins.push({ name, description: { en: description, pt: pt[name]?.description || description }, authors, tags, source });
            break;
        }
    }
}
plugins.sort((a, b) => a.name.localeCompare(b.name));

// Temas: nomes, descrições e cores da miniatura, lidos de src/bycord/themes/index.ts.
const themes = [];
{
    const sf = parse(join(ROOT, "src/bycord/themes/index.ts"));
    const visit = node => {
        if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === "THEMES" && node.initializer && ts.isArrayLiteralExpression(node.initializer)) {
            for (const el of node.initializer.elements) {
                if (!ts.isObjectLiteralExpression(el)) continue;
                const p = props(el);
                const desc = props(p.description);
                themes.push({
                    id: str(p.id),
                    name: str(p.name),
                    description: { pt: str(desc.pt), en: str(desc.en) },
                    preview: p.preview.elements.map(str),
                    options: p.options ? p.options.elements.map(str) : [],
                });
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(sf);
}

// Novidades: src/bycord/changelog.ts.
const changelog = [];
{
    const sf = parse(join(ROOT, "src/bycord/changelog.ts"));
    const visit = node => {
        if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === "CHANGELOG" && node.initializer && ts.isArrayLiteralExpression(node.initializer)) {
            for (const el of node.initializer.elements) {
                const p = props(el);
                const title = props(p.title);
                changelog.push({
                    date: str(p.date),
                    title: { pt: str(title.pt), en: str(title.en) },
                    items: p.items.elements.map(i => { const x = props(i); return { pt: str(x.pt), en: str(x.en) }; }),
                });
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(sf);
}

const counts = { total: plugins.length, vencord: 0, equicord: 0, bycord: 0 };
for (const p of plugins) counts[p.source]++;

const out = { generatedAt: new Date().toISOString(), version: JSON.parse(read("package.json")).version, counts, plugins, themes, changelog };
const target = process.argv[2];
if (!target) throw new Error("Uso: node scripts/exportSiteData.mjs <arquivo.json>");
writeFileSync(target, JSON.stringify(out));
console.log(`${plugins.length} plugins (${counts.vencord} Vencord, ${counts.equicord} Equicord, ${counts.bycord} Bycord), ${themes.length} temas, ${changelog.length} novidades`);
if (!existsSync(target)) process.exit(1);
