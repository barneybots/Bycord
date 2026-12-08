/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Bycord: driver de merge do package.json, usado pelo sync diário com o Vencord (sync-upstream.yml).
//
// O "name" do Bycord ("bycord") fica na linha colada na "version" do Vencord. Como o git trata mudanças em
// linhas vizinhas como conflito, toda versão nova do Vencord travava o sync no package.json. Aqui o merge
// é feito com o "name" do ancestral comum no lugar do nosso, e depois o nosso volta. Qualquer outro
// conflito continua sendo conflito, com as marcações normais do git.
//
// Ligado pelo .gitattributes (merge=bycord-package) e pelo workflow:
//   git config merge.bycord-package.driver "node scripts/mergePackageJson.mjs %O %A %B"
// Sem esse git config (no PC, por exemplo), o git usa o merge normal.

import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const [base, ours, theirs] = process.argv.slice(2);
const NAME = /^(\s*)"name":\s*"[^"]*"/m;

const baseName = readFileSync(base, "utf8").match(NAME)?.[0];
const oursText = readFileSync(ours, "utf8");
const oursName = oursText.match(NAME)?.[0];

if (baseName && oursName) writeFileSync(ours, oursText.replace(NAME, () => baseName));

const merge = spawnSync("git", ["merge-file", "-L", "Bycord", "-L", "base", "-L", "Vencord", ours, base, theirs], { stdio: "inherit" });

if (baseName && oursName) writeFileSync(ours, readFileSync(ours, "utf8").replace(NAME, () => oursName));

process.exit(merge.status === 0 ? 0 : 1);
