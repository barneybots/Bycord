/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 barneybots
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Gera os SVGs da marca do Bycord a partir de uma geometria só. Rode: node docs/marca/gerar-marca.mjs
// Símbolo: um B feito de um cabo só que termina numa tomada; os pinos em roxo são a assinatura.
// Nome: "bycord" em traço único (monoline), com a mesma ponta arredondada do cabo.
import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";

const OUT = join(import.meta.dirname, "svg");
mkdirSync(OUT, { recursive: true });

// Cor da marca: o roxo da eqp. Em fundo claro os pinos usam o roxo escuro, que continua visível no branco.
export const CORES = { grafite: "#0b0b0d", painel: "#18181b", claro: "#fafafa", roxo: "#8b5cf6", roxoEscuro: "#6d28d9" };

// Símbolo numa grade de 256. Caixa útil (com a espessura do traço): x 60..213, y 32..229.
function simbolo(cor, pinos = CORES.roxo, traco = 24) {
    return `<g transform="translate(-8.5 -2.5)">
  <path d="M108 212H92Q72 212 72 192V64Q72 44 92 44H146A41 41 0 0 1 146 126H72M146 126H158A43 43 0 0 1 177.5 206.2" fill="none" stroke="${cor}" stroke-width="${traco}" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="104" y="195" width="30" height="34" rx="8" fill="${cor}"/>
  <rect x="132" y="201" width="17" height="7" rx="3.5" fill="${pinos}"/>
  <rect x="132" y="216" width="17" height="7" rx="3.5" fill="${pinos}"/>
</g>`;
}

// Versão para 16-32 px: traço mais grosso, tomada e pinos maiores (os detalhes finos somem nesses tamanhos).
function simboloPequeno(cor, pinos = CORES.roxo) {
    return `<g transform="translate(-8.5 -2.5)">
  <path d="M106 210H94Q74 210 74 190V66Q74 46 94 46H144A40 40 0 0 1 144 126H74M144 126H156A42 42 0 0 1 176 204" fill="none" stroke="${cor}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="100" y="188" width="36" height="44" rx="9" fill="${cor}"/>
  <rect x="134" y="194" width="22" height="12" rx="6" fill="${pinos}"/>
  <rect x="134" y="214" width="22" height="12" rx="6" fill="${pinos}"/>
</g>`;
}

// Nome em traço único. Linha de base em y=191 (centro do traço), altura-x 109..191, hastes até y=59, descendente até 241.
function nome(cor, traco = 22) {
    return `<g fill="none" stroke="${cor}" stroke-width="${traco}" stroke-linecap="round" stroke-linejoin="round">
  <path d="M9 59V191"/><circle cx="50" cy="150" r="41"/>
  <path d="M131 109L170.7 191M203 109L151 241"/>
  <path d="M313 121A41 41 0 1 0 313 179"/>
  <circle cx="384" cy="150" r="41"/>
  <path d="M457 191V109M457 150A41 41 0 0 1 498 109"/>
  <circle cx="571" cy="150" r="41"/><path d="M612 59V191"/>
</g>`;
}

const svg = (viewBox, corpo, titulo = "Bycord") =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">\n<title>${titulo}</title>\n${corpo}\n</svg>\n`;

const arquivos = {
    "simbolo.svg": svg("0 0 256 256", simbolo(CORES.claro)),
    "simbolo-escuro.svg": svg("0 0 256 256", simbolo(CORES.grafite, CORES.roxoEscuro)),
    "simbolo-mono.svg": svg("0 0 256 256", simbolo(CORES.claro, CORES.claro)),
    "nome.svg": svg("-13 37 673 226", nome(CORES.claro), "bycord"),
    "nome-escuro.svg": svg("-13 37 673 226", nome(CORES.grafite), "bycord"),
    // Horizontal: o B (escala 0,78) vai do topo das hastes (y≈48) até a linha de base (y≈202) do nome.
    ...Object.fromEntries([["", CORES.claro, CORES.roxo], ["-escuro", CORES.grafite, CORES.roxoEscuro]].map(([sufixo, cor, pinos]) => [
        `logo-horizontal${sufixo}.svg`,
        svg("0 0 975 300", `<g transform="translate(20 21) scale(1.03)">${simbolo(cor, pinos)}</g>\n<g transform="translate(306 0)">${nome(cor)}</g>`),
    ])),
    // Ícone de app: quadrado arredondado grafite.
    "icone-app.svg": svg("0 0 256 256", `<rect width="256" height="256" rx="56" fill="${CORES.painel}"/>\n<g transform="translate(26 26) scale(.8)">${simbolo(CORES.claro)}</g>`),
    "icone-pequeno.svg": svg("0 0 256 256", `<rect width="256" height="256" rx="56" fill="${CORES.painel}"/>\n<g transform="translate(18 18) scale(.86)">${simboloPequeno(CORES.claro)}</g>`),
};

for (const [nomeArquivo, conteudo] of Object.entries(arquivos)) writeFileSync(join(OUT, nomeArquivo), conteudo);
console.log(`${Object.keys(arquivos).length} SVGs em docs/marca/svg`);
