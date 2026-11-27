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

// Identificadores usados JÁ no carregamento do módulo: fora de funções e fora de tipos.
function eagerIdentifiers(stmt) {
    const out = new Set();
    const visit = n => {
        if (n !== stmt && ts.isTypeNode(n)) return;
        // Funções só rodam depois, a não ser que sejam chamadas na hora: (() => ...)()
        if (n !== stmt && ts.isFunctionLike(n)) {
            let top = n;
            while (ts.isParenthesizedExpression(top.parent)) top = top.parent;
            if (!(ts.isCallExpression(top.parent) && top.parent.expression === top)) return;
        }
        if (ts.isIdentifier(n)) {
            const p = n.parent;
            const isPropName = (ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n);
            if (!isPropName) out.add(n.text);
        }
        ts.forEachChild(n, visit);
    };
    // Numa declaração de função, só os valores padrão dos parâmetros rodam cedo; o corpo não.
    if (ts.isFunctionDeclaration(stmt) || ts.isInterfaceDeclaration(stmt) || ts.isTypeAliasDeclaration(stmt)) return out;
    ts.forEachChild(stmt, visit);
    return out;
}

// "Icons.tsx" → "Icons.equicord.tsx"; "components.d.ts" → "components.equicord.d.ts"
// Nomes criados dentro de um trecho (parâmetros, variáveis locais): não são dependências de fora.
function localNames(stmt) {
    const out = new Set();
    const visit = n => {
        if (n !== stmt && (ts.isParameter(n) || ts.isVariableDeclaration(n) || ts.isBindingElement(n)) && ts.isIdentifier(n.name)) out.add(n.name.text);
        ts.forEachChild(n, visit);
    };
    ts.forEachChild(stmt, visit);
    // As variáveis declaradas no próprio trecho de topo (export const X = ...) continuam sendo dele.
    if (ts.isVariableStatement(stmt)) declaredNames(stmt).forEach(n => out.delete(n));
    return out;
}

function compatPathOf(file) {
    const ext = file.endsWith(".d.ts") ? ".d.ts" : extname(file);
    return join(dirname(file), basename(file, ext) + ".equicord" + ext);
}

function generateOne(cacheRoot, root, file, names) {
    const eq = parse(join(cacheRoot, file));
    const vc = parse(join(root, file));
    const vcExports = exportedNames(vc);

    // "*" = tudo que o Equicord exporta desse arquivo e o Vencord não; "!nome" tira um nome da lista.
    const skip = new Set(names.filter(n => n.startsWith("!")).map(n => n.slice(1)));
    const wanted = names.includes("*")
        ? [...exportedNames(eq)].filter(n => !vcExports.has(n) && !skip.has(n))
        : names.filter(n => !n.startsWith("!"));

    const declOf = new Map();
    for (const stmt of eq.statements) for (const n of declaredNames(stmt)) declOf.set(n, stmt);

    // O companheiro carrega ANTES do arquivo do Vencord (o `export *` dele é resolvido primeiro). Então um trecho
    // que usa, já no carregamento, um valor do arquivo do Vencord (const/let/classe/enum; funções já existem)
    // acharia undefined e derrubaria o Bycord inteiro. Esses trechos (e o que depende deles) ficam de fora.
    const vcValues = new Set();
    for (const stmt of vc.statements) {
        if (ts.isFunctionDeclaration(stmt) || ts.isInterfaceDeclaration(stmt) || ts.isTypeAliasDeclaration(stmt)) continue;
        declaredNames(stmt).forEach(n => vcValues.add(n));
    }
    const unsafe = new Set();
    // Só conta o que seria copiado: nomes que o Vencord também exporta vêm do arquivo dele, não do Equicord.
    const copiable = stmt => ts.isExpressionStatement(stmt) || declaredNames(stmt).some(n => !vcExports.has(n));
    // Objetos e listas (`export const X = Object.freeze(...)`, `[A, B]`) dá para salvar: viram proxyLazy(() => ...),
    // que só calcula o valor no primeiro uso, quando o arquivo do Vencord já carregou.
    const lazyWrap = new Set();
    const wrappable = init => {
        while (init && (ts.isParenthesizedExpression(init) || ts.isAsExpression(init) || ts.isSatisfiesExpression(init))) init = init.expression;
        return !!init && (ts.isArrayLiteralExpression(init) || ts.isObjectLiteralExpression(init) || ts.isCallExpression(init));
    };
    for (const stmt of eq.statements) {
        if (!copiable(stmt) || ![...eagerIdentifiers(stmt)].some(id => vcValues.has(id) && vcExports.has(id))) continue;
        if (ts.isVariableStatement(stmt) && stmt.declarationList.declarations.every(d => wrappable(d.initializer))) lazyWrap.add(stmt);
        else unsafe.add(stmt);
    }
    for (let grew = true; grew;) {
        grew = false;
        const unsafeNames = new Set([...unsafe].flatMap(declaredNames).filter(n => !vcExports.has(n)));
        for (const stmt of eq.statements) {
            if (unsafe.has(stmt) || !declaredNames(stmt).length) continue;
            if ([...usedIdentifiers(stmt)].some(id => unsafeNames.has(id) && !localNames(stmt).has(id))) { unsafe.add(stmt); grew = true; }
        }
    }
    const unsafeNames = new Set([...unsafe].flatMap(declaredNames));
    const skippedUnsafe = wanted.filter(n => unsafeNames.has(n));
    if (skippedUnsafe.length) console.warn(`${file}: fora por usar valores do Vencord no carregamento: ${skippedUnsafe.join(", ")}`);
    wanted.splice(0, wanted.length, ...wanted.filter(n => !unsafeNames.has(n)));

    // `export { X } from "..."`: só repassa.
    const reexported = [];
    // `import { X } from "..."; export { X };`: vira `export { X } from "...";`.
    const importedFrom = new Map();
    for (const stmt of eq.statements) {
        if (!ts.isImportDeclaration(stmt) || !stmt.importClause?.namedBindings || !ts.isNamedImports(stmt.importClause.namedBindings)) continue;
        for (const el of stmt.importClause.namedBindings.elements) importedFrom.set(el.name.text, stmt.moduleSpecifier.getText(eq));
    }
    for (const stmt of eq.statements) {
        if (!ts.isExportDeclaration(stmt) || stmt.moduleSpecifier || !stmt.exportClause || !ts.isNamedExports(stmt.exportClause)) continue;
        for (const el of stmt.exportClause.elements) {
            const local = (el.propertyName ?? el.name).text;
            if (!wanted.includes(el.name.text) || vcExports.has(el.name.text) || !importedFrom.has(local) || declOf.has(local)) continue;
            reexported.push(`export { ${el.getText(eq)} } from ${importedFrom.get(local)};`);
            declOf.set(el.name.text, null);
        }
    }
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

        const locals = localNames(stmt);
        for (const id of usedIdentifiers(stmt)) {
            if (locals.has(id)) continue;
            if (declOf.has(id) && !vcExports.has(id)) queue.push(id);
            else if (vcExports.has(id) && !wanted.includes(id)) fromBase.add(id);
        }
    }

    // `export let X; waitFor(..., m => X = m)`: leva junto o código solto que preenche os nomes copiados.
    const copiedNames = new Set([...include.keys()].flatMap(declaredNames));
    const loose = eq.statements.filter(s => ts.isExpressionStatement(s) && !unsafe.has(s) && [...usedIdentifiers(s)].some(id => copiedNames.has(id)));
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
    if (body.some(s => lazyWrap.has(s)) && !used.has("proxyLazy")) imports.push("import { proxyLazy } from \"@utils/lazy\";");
    const baseName = "./" + basename(file, extname(file)).replace(/\.d$/, "");
    const baseImports = [...fromBase].filter(n => used.has(n)).sort();
    if (baseImports.length) imports.push(`import { ${baseImports.join(", ")} } from "${baseName}";`);

    const order = new Map(eq.statements.map((s, i) => [s, i]));
    const code = body.sort((a, b) => order.get(a) - order.get(b)).map(stmt => {
        let text = stmt.getText(eq);
        if (lazyWrap.has(stmt)) {
            const start = stmt.getStart(eq);
            for (const d of [...stmt.declarationList.declarations].reverse()) {
                const a = d.initializer.getStart(eq) - start, b = d.initializer.getEnd() - start;
                text = text.slice(0, a) + `proxyLazy(() => ${text.slice(a, b)})` + text.slice(b);
            }
        }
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

    // Num .d.ts, um `export *` faria o TypeScript esconder as declarações sem export do arquivo.
    // Esses companheiros são exportados pelo índice do pacote (campo "reexports").
    if (file.endsWith(".d.ts")) return missing;

    // Uma linha no arquivo do Vencord, uma vez só.
    const vcText = readFileSync(join(root, file), "utf8");
    const line = `export * from "./${basename(out).replace(/(\.d)?\.tsx?$/, "")}";`;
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
        // "./Arquivo" vira `export * from`; "./Arquivo#A,B" exporta só esses nomes (quando algum nome já existe em outro arquivo).
        const lines = targets.map(t => {
            const [from, names] = t.split("#");
            return names ? `export { ${names.split(",").join(", ")} } from "${from}";` : `export * from "${from}";`;
        }).filter(l => !text.includes(l));
        if (lines.length) {
            text = text.replace(/\s*$/, "") + (text.includes(MARK) ? "\n" : `\n\n${MARK}\n`) + lines.join("\n") + "\n";
            // O bloco fica em ordem alfabética do caminho, como o lint (simple-import-sort) pede.
            const at = text.indexOf(MARK) + MARK.length + 1;
            const from = l => l.match(/from "([^"]+)"/)?.[1] ?? l;
            const block = text.slice(at).split("\n").filter(Boolean).sort((a, b) => from(a).localeCompare(from(b)));
            writeFileSync(path, text.slice(0, at) + block.join("\n") + "\n");
        }
    }
    return missing;
}

// Domínios que o Equicord libera no CSP do Discord e o Vencord não (APIs de letras, tradução, fuso horário...).
// Sem eles, plugins do Equicord que buscam coisas nesses sites falham calados. Lê os dois `CspPolicies`
// e grava src/main/csp/equicord.ts só com o que falta; o index.ts do Vencord chama addEquicordCsp().
function readCspPolicies(path) {
    const sf = parse(path);
    const consts = new Map();
    const evalList = node => {
        if (ts.isIdentifier(node)) return consts.get(node.text) ?? null;
        if (!ts.isArrayLiteralExpression(node)) return null;
        const out = [];
        for (const el of node.elements) {
            if (ts.isStringLiteral(el)) out.push(el.text);
            else if (ts.isSpreadElement(el)) {
                const inner = evalList(el.expression);
                if (!inner) return null;
                out.push(...inner);
            } else return null;
        }
        return out;
    };
    let policies = null;
    for (const stmt of sf.statements) {
        if (!ts.isVariableStatement(stmt)) continue;
        for (const d of stmt.declarationList.declarations) {
            if (!ts.isIdentifier(d.name) || !d.initializer) continue;
            if (d.name.text === "CspPolicies" && ts.isObjectLiteralExpression(d.initializer)) {
                policies = new Map();
                for (const prop of d.initializer.properties) {
                    if (!ts.isPropertyAssignment(prop)) continue;
                    const host = ts.isStringLiteral(prop.name) ? prop.name.text : prop.name.getText(sf);
                    const list = evalList(prop.initializer);
                    if (list) policies.set(host, list);
                }
            } else {
                const list = evalList(d.initializer);
                if (list) consts.set(d.name.text, list);
            }
        }
    }
    if (!policies) throw new Error(`não achei CspPolicies em ${path}`);
    return policies;
}

/** Gera src/main/csp/equicord.ts. Devolve quantos domínios entraram. */
export function generateCsp(cacheRoot, root) {
    const file = "src/main/csp/index.ts";
    const eq = readCspPolicies(join(cacheRoot, file));
    const vc = readCspPolicies(join(root, file));

    const extra = [];
    for (const [host, directives] of eq) {
        const have = vc.get(host) ?? [];
        const missing = directives.filter(d => !have.includes(d));
        if (missing.length) extra.push([host, missing]);
    }
    extra.sort(([a], [b]) => a.replace(/^\*\./, "").localeCompare(b.replace(/^\*\./, "")));

    writeFileSync(join(root, "src/main/csp/equicord.ts"), `/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Equicord and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Domínios que o Equicord libera e o Vencord não (ou libera menos). Gerado por scripts/syncEquicord.mjs: não edite à mão.

const EquicordCsp: Record<string, string[]> = {
${extra.map(([h, d]) => `    ${JSON.stringify(h)}: ${JSON.stringify(d).replaceAll(",", ", ")},`).join("\n")}
};

/** Soma os domínios do Equicord à lista do Vencord, sem tirar nada dela. */
export function addEquicordCsp(policies: Record<string, string[]>) {
    for (const [host, directives] of Object.entries(EquicordCsp)) {
        policies[host] = [...new Set([...(policies[host] ?? []), ...directives])];
    }
}
`);
    return extra.length;
}
