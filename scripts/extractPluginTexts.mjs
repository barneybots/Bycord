/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Lista os textos em inglês dos plugins (descrição + descrição de cada opção) para traduzir.
// Uso: node scripts/extractPluginTexts.mjs [saida.json] [--missing]
//   --missing  só o que ainda não tem tradução em src/bycord/i18n/plugins.pt.json

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "fs";
import { join } from "path";
import ts from "typescript";

const ROOT = join(import.meta.dirname, "..");
const DIRS = ["src/plugins", "src/plugins/_api", "src/plugins/_core", "src/bycordplugins", "src/bycordplugins/_api", "src/bycordplugins/_core"];

function filesOf(path) {
    if (!statSync(path).isDirectory()) return /\.tsx?$/.test(path) ? [path] : [];
    return readdirSync(path).flatMap(e => filesOf(join(path, e)));
}

const str = node => node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) ? node.text : undefined;
const propName = p => p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : undefined;

function objectProps(obj) {
    const out = {};
    for (const p of obj.properties) if (ts.isPropertyAssignment(p) && propName(p)) out[propName(p)] = p.initializer;
    return out;
}

// { chave: descrição } de um objeto de opções (definePluginSettings({...}) ou options: {...}).
function settingsFrom(obj, into) {
    for (const [key, value] of Object.entries(objectProps(obj))) {
        if (!ts.isObjectLiteralExpression(value)) continue;
        const desc = str(objectProps(value).description);
        if (desc) into[key] = desc;
    }
}

const result = {};
for (const dir of DIRS) {
    const full = join(ROOT, dir);
    if (!existsSync(full)) continue;
    for (const entry of readdirSync(full)) {
        if (entry.startsWith("_") || entry.startsWith(".")) continue;
        const files = filesOf(join(full, entry));
        let name, description;
        const settings = {};
        for (const file of files) {
            const sf = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
            const visit = node => {
                if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.arguments[0] && ts.isObjectLiteralExpression(node.arguments[0])) {
                    const fn = node.expression.text;
                    if (fn === "definePlugin") {
                        const props = objectProps(node.arguments[0]);
                        name ??= str(props.name);
                        description ??= str(props.description);
                        if (props.options && ts.isObjectLiteralExpression(props.options)) settingsFrom(props.options, settings);
                    } else if (fn === "definePluginSettings") {
                        settingsFrom(node.arguments[0], settings);
                    }
                }
                ts.forEachChild(node, visit);
            };
            visit(sf);
        }
        if (!name) continue;
        result[name] = { description, ...(Object.keys(settings).length ? { settings } : {}) };
    }
}

let out = result;
if (process.argv.includes("--missing")) {
    const pt = JSON.parse(readFileSync(join(ROOT, "src/bycord/i18n/plugins.pt.json"), "utf8"));
    out = {};
    for (const [name, texts] of Object.entries(result)) {
        const have = pt[name] ?? {};
        const missingSettings = Object.fromEntries(Object.entries(texts.settings ?? {}).filter(([k]) => !have.settings?.[k]));
        if (!have.description || Object.keys(missingSettings).length) {
            out[name] = { ...(!have.description ? { description: texts.description } : {}), ...(Object.keys(missingSettings).length ? { settings: missingSettings } : {}) };
        }
    }
}

const target = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : null;
const count = Object.values(out).reduce((n, p) => n + (p.description ? 1 : 0) + Object.keys(p.settings ?? {}).length, 0);
if (target) writeFileSync(target, JSON.stringify(out, null, 2));
else console.log(JSON.stringify(out, null, 2));
console.error(`${Object.keys(out).length} plugins, ${count} textos`);
