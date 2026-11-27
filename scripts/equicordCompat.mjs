/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// O Equicord acrescenta coisas (ícones, lojas, tipos, funções) dentro de arquivos que o Vencord também tem.
// Para não editar esses arquivos à mão (e brigar no merge semanal com o Vencord), este gerador copia só o
// que foi pedido, com as dependências locais, para um arquivo ao lado ("Icons.tsx" → "Icons.equicord.tsx")
// e acrescenta uma linha `export * from "./Icons.equicord";` no arquivo do Vencord.

import { existsSync, readFileSync, writeFileSync } from "fs";
import { basename, dirname, extname, join } from "path";
import ts from "typescript";

const MARK = "// Bycord: acréscimos do Equicord (gerado por scripts/syncEquicord.mjs)";

function parse(path) {
    const text = readFileSync(path, "utf8");
    const kind = path.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
    return ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, kind);
}

const hasExport = node => ts.getModifiers?.(node)?.some(m => m.kind === ts.SyntaxKind.ExportKeyword) ?? false;

function declaredNames(stmt) {
    if (ts.isVariableStatement(stmt)) {
        return stmt.declarationList.declarations.flatMap(d => ts.isIdentifier(d.name) ? [d.name.text] : []);
    }
    if ((ts.isFunctionDeclaration(stmt) || ts.isClassDeclaration(stmt) || ts.isInterfaceDeclaration(stmt)
        || ts.isTypeAliasDeclaration(stmt) || ts.isEnumDeclaration(stmt) || ts.isModuleDeclaration(stmt)) && stmt.name) {
        return [stmt.name.text];
    }
    return [];
}

// Nomes exportados por um arquivo (declarações com export e `export { a, b }`).
function exportedNames(sf) {
    const names = new Set();
    for (const stmt of sf.statements) {
        if (hasExport(stmt)) declaredNames(stmt).forEach(n => names.add(n));
        if (ts.isExportDeclaration(stmt) && stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
            stmt.exportClause.elements.forEach(e => names.add(e.name.text));
        }
    }
    return names;
}

// Identificadores usados dentro de um trecho, ignorando nomes de propriedade (obj.nome, { nome: x }).
function usedIdentifiers(node) {
    const out = new Set();
    const visit = n => {
        if (ts.isIdentifier(n)) {
            const p = n.parent;
            const isPropName = (ts.isPropertyAccessExpression(p) && p.name === n)
                || (ts.isPropertyAssignment(p) && p.name === n)
                || (ts.isPropertySignature(p) && p.name === n)
                || (ts.isPropertyDeclaration(p) && p.name === n)
                || (ts.isMethodDeclaration(p) && p.name === n)
                || (ts.isJsxAttribute(p) && p.name === n)
                || (ts.isQualifiedName(p) && p.right === n);
            if (!isPropName) out.add(n.text);
        }
        ts.forEachChild(n, visit);
    };
    visit(node);
    return out;
}

function compatPathOf(file) {
    const ext = extname(file);
    return join(dirname(file), basename(file, ext) + ".equicord" + ext);
}

function generateOne(cacheRoot, root, file, wanted) {
    const eq = parse(join(cacheRoot, file));
    const vc = parse(join(root, file));
    const vcExports = exportedNames(vc);

    const declOf = new Map();
    for (const stmt of eq.statements) for (const n of declaredNames(stmt)) declOf.set(n, stmt);

    // `export { X } from "..."`: só repassa.
    const reexported = [];
    for (const stmt of eq.statements) {
        if (!ts.isExportDeclaration(stmt) || !stmt.moduleSpecifier || !stmt.exportClause || !ts.isNamedExports(stmt.exportClause)) continue;
        const els = stmt.exportClause.elements.filter(e => wanted.includes(e.name.text) && !vcExports.has(e.name.text));
        if (els.length) reexported.push(`export { ${els.map(e => e.getText(eq)).join(", ")} } from ${stmt.moduleSpecifier.getText(eq)};`);
        els.forEach(e => declOf.set(e.name.text, null));
    }

    const include = new Map(); // statement -> nomes que devem ficar exportados
    const fromBase = new Set();
    const queue = [...wanted];
    const missing = [];

    while (queue.length) {
        const name = queue.shift();
        const stmt = declOf.get(name);
        if (stmt === null) continue; // repassado com export { } from
        if (!stmt) {
            if (wanted.includes(name)) missing.push(name);
            continue;
        }
        const firstTime = !include.has(stmt);
        if (firstTime) include.set(stmt, new Set());
        if (wanted.includes(name)) include.get(stmt).add(name);
        if (!firstTime) continue;

        for (const id of usedIdentifiers(stmt)) {
            if (declOf.has(id) && !vcExports.has(id)) queue.push(id);
            else if (vcExports.has(id) && !wanted.includes(id)) fromBase.add(id);
        }
    }

    // `export let X; waitFor(..., m => X = m)`: leva junto o código solto que preenche os nomes copiados.
    const copiedNames = new Set([...include.keys()].flatMap(declaredNames));
    const loose = eq.statements.filter(s => ts.isExpressionStatement(s) && [...usedIdentifiers(s)].some(id => copiedNames.has(id)));
    for (const s of loose) {
        for (const id of usedIdentifiers(s)) if (vcExports.has(id) && !copiedNames.has(id)) fromBase.add(id);
    }

    const body = [...include.keys(), ...loose];
    const used = new Set(body.flatMap(s => [...usedIdentifiers(s)]));

    const imports = [];
    for (const stmt of eq.statements) {
        if (!ts.isImportDeclaration(stmt) || !stmt.importClause) continue;
        const spec = stmt.moduleSpecifier.getText(eq);
        const clause = stmt.importClause;
        const typeOnly = clause.isTypeOnly ? "type " : "";
        const parts = [];
        if (clause.name && used.has(clause.name.text) && !fromBase.has(clause.name.text)) parts.push(clause.name.text);
        if (clause.namedBindings) {
            if (ts.isNamespaceImport(clause.namedBindings)) {
                if (used.has(clause.namedBindings.name.text)) parts.push(`* as ${clause.namedBindings.name.text}`);
            } else {
                const els = clause.namedBindings.elements.filter(e => used.has(e.name.text) && !fromBase.has(e.name.text) && !copiedNames.has(e.name.text)).map(e => e.getText(eq));
                if (els.length) parts.push(`{ ${els.join(", ")} }`);
            }
        }
        if (parts.length) imports.push(`import ${typeOnly}${parts.join(", ")} from ${spec};`);
    }
    const baseName = "./" + basename(file, extname(file)).replace(/\.d$/, "");
    const baseImports = [...fromBase].filter(n => used.has(n)).sort();
    if (baseImports.length) imports.push(`import { ${baseImports.join(", ")} } from "${baseName}";`);

    const order = new Map(eq.statements.map((s, i) => [s, i]));
    const code = body.sort((a, b) => order.get(a) - order.get(b)).map(stmt => {
        let text = stmt.getText(eq);
        const keep = include.get(stmt);
        const exported = keep && [...keep].length > 0;
        if (hasExport(stmt) && !exported) text = text.replace(/^export\s+(default\s+)?/, "");
        if (!hasExport(stmt) && exported) text = "export " + text;
        // Comentários logo acima (JSDoc, // @ts-expect-error) vão junto.
        const full = stmt.getFullText(eq);
        const leading = full.slice(0, full.length - stmt.getText(eq).length).trim();
        return leading ? `${leading}\n${text}` : text;
    });

    const out = compatPathOf(file);
    writeFileSync(join(root, out), `/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Equicord and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Acréscimos do Equicord para ${basename(file)}. Gerado por scripts/syncEquicord.mjs: não edite à mão.
/* eslint-disable */

${imports.join("\n")}
${reexported.join("\n")}

${code.join("\n\n")}
`);

    // Uma linha no arquivo do Vencord, uma vez só.
    const vcText = readFileSync(join(root, file), "utf8");
    const line = `export * from "./${basename(out, extname(out)).replace(/\.d$/, "")}";`;
    if (!vcText.includes(line)) {
        writeFileSync(join(root, file), vcText.replace(/\s*$/, "") + `\n\n${MARK}\n${line}\n`);
    }
    return missing;
}

/** Gera os arquivos companheiros. Devolve os nomes que não foram achados no Equicord. */
export function generateCompat(cacheRoot, root, config = {}) {
    const missing = [];
    for (const [file, names] of Object.entries(config.compat ?? {})) {
        missing.push(...generateOne(cacheRoot, root, file, names).map(n => `${file}: ${n}`));
    }
    // Arquivos .d.ts/índices que só precisam de mais uma linha `export * from`.
    for (const [file, targets] of Object.entries(config.reexports ?? {})) {
        const path = join(root, file);
        if (!existsSync(path)) { missing.push(file); continue; }
        let text = readFileSync(path, "utf8");
        const lines = targets.map(t => `export * from "${t}";`).filter(l => !text.includes(l));
        if (lines.length) {
            text = text.replace(/\s*$/, "") + (text.includes(MARK) ? "\n" : `\n\n${MARK}\n`) + lines.join("\n") + "\n";
            writeFileSync(path, text);
        }
    }
    return missing;
}
