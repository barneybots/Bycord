// Gera o Byto e o kit de expressões em SVG. Rode: node docs/marca/gerar-byto.mjs
// O Byto é um bichinho-tomada: as orelhas são os pinos (metal, com o furinho na ponta), o rabo é o cabo
// (termina numa tomada com pinos limão, como no logo) e os olhos são limão.
// Desenho orgânico: corpo em forma de pera feito com curvas, luz vindo de cima à esquerda, contorno só por fora
// (como adesivo), pálpebras que mudam com a expressão, bochechas, mãozinhas e pezinhos.
import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";

const OUT = join(import.meta.dirname, "svg");
mkdirSync(OUT, { recursive: true });

const C = {
    contorno: "#f4f4f5", tinta: "#0b0b0d",
    pele1: "#45454f", pele2: "#2a2a31", pele3: "#151518", barriga: "#3b3b44",
    metal1: "#fafafa", metal2: "#c8c8d0", metal3: "#8b8b96",
    limao1: "#ecfccb", limao2: "#a3e635", limao3: "#4d7c0f",
    boca: "#120d10", lingua: "#fb7185", bochecha: "#fb7185",
};
const CONTORNO = 14; // largura total do contorno de fora (metade aparece)

// Formas (cada uma desenhada uma vez para o contorno e outra para o preenchimento) ------------------
const CORPO = "M256 128C320 128 360 174 364 236C368 298 388 346 376 390C364 434 312 450 256 450C200 450 148 434 136 390C124 346 144 298 148 236C152 174 192 128 256 128Z";
const BARRIGA = "M256 300C304 300 334 334 332 376C330 414 296 432 256 432C216 432 182 414 180 376C178 334 208 300 256 300Z";

// Orelha (pino): levemente afunilada, ponta arredondada, furinho perto da ponta.
const PINO = "M-17 70L-15 6C-14 -8 -8 -14 0 -14C8 -14 14 -8 15 6L17 70Z";
// Braço apontando para baixo a partir do ombro (0,0): afina até a mãozinha com polegar.
const BRACO = "M-19 -6C-24 20 -24 44 -20 58C-17 72 -6 80 6 79C18 78 24 68 22 56C26 52 27 44 22 40C21 26 20 10 17 -6Z";
const PE = "M-38 0C-40 -20 -22 -30 0 -30C22 -30 40 -20 38 0C36 18 20 24 0 24C-20 24 -36 18 -38 0Z";
const CABO = "M352 404C392 424 438 410 446 372C452 344 430 330 414 340C398 350 404 376 430 378C458 380 470 350 472 326";

const defs = `<defs>
  <radialGradient id="pele" cx=".36" cy=".26" r=".85"><stop offset="0" stop-color="${C.pele1}"/><stop offset=".45" stop-color="${C.pele2}"/><stop offset="1" stop-color="${C.pele3}"/></radialGradient>
  <radialGradient id="peleMembro" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="${C.pele1}"/><stop offset=".6" stop-color="${C.pele2}"/><stop offset="1" stop-color="${C.pele3}"/></radialGradient>
  <linearGradient id="metal" x1="0" x2="1"><stop offset="0" stop-color="${C.metal2}"/><stop offset=".35" stop-color="${C.metal1}"/><stop offset=".7" stop-color="${C.metal2}"/><stop offset="1" stop-color="${C.metal3}"/></linearGradient>
  <radialGradient id="iris" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="${C.limao1}"/><stop offset=".45" stop-color="${C.limao2}"/><stop offset="1" stop-color="${C.limao3}"/></radialGradient>
  <radialGradient id="brilhoPino" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${C.limao2}" stop-opacity=".9"/><stop offset="1" stop-color="${C.limao2}" stop-opacity="0"/></radialGradient>
  <filter id="desfoque" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
  <filter id="desfoqueLeve" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter>
  <clipPath id="clipCorpo"><path d="${CORPO}"/></clipPath>
</defs>`;

// Peças posicionadas. "passo" = "contorno" (silhueta branca larga) ou "cor" (preenchimento).
const contornoAttr = `fill="${C.contorno}" stroke="${C.contorno}" stroke-width="${CONTORNO * 2}" stroke-linejoin="round" stroke-linecap="round"`;

function orelha(x, ang, passo) {
    const t = `transform="translate(${x} 74) rotate(${ang} 0 70)"`;
    if (passo === "contorno") return `<path d="${PINO}" ${t} ${contornoAttr}/>`;
    return `<g ${t}><path d="${PINO}" fill="url(#metal)"/>
  <rect x="-6" y="4" width="12" height="18" rx="6" fill="${C.pele2}"/><rect x="-6" y="4" width="12" height="7" rx="3.5" fill="${C.tinta}" opacity=".6"/>
  <path d="M-9 10L-8 58" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".8"/></g>`;
}

function braco(lado, ang, passo) {
    const [x, y] = lado === "e" ? [158, 292] : [354, 292];
    const s = lado === "e" ? 1 : -1;
    const t = `transform="translate(${x} ${y}) rotate(${s * ang}) scale(${s} 1)"`;
    if (passo === "contorno") return `<path d="${BRACO}" ${t} ${contornoAttr}/>`;
    return `<g ${t}><path d="${BRACO}" fill="url(#peleMembro)" stroke="${C.tinta}" stroke-width="3.5" stroke-opacity=".7"/><path d="M14 46C18 50 18 56 14 60" fill="none" stroke="${C.tinta}" stroke-width="3" stroke-linecap="round" opacity=".55"/></g>`;
}
function mao(lado, ang) {
    const [x, y] = lado === "e" ? [158, 292] : [354, 292];
    const r = ((lado === "e" ? 1 : -1) * ang * Math.PI) / 180;
    return [x - Math.sin(r) * 66, y + Math.cos(r) * 66];
}

function pe(x, passo) {
    const t = `transform="translate(${x} 452)"`;
    if (passo === "contorno") return `<path d="${PE}" ${t} ${contornoAttr}/>`;
    return `<g ${t}><path d="${PE}" fill="url(#peleMembro)" stroke="${C.tinta}" stroke-width="3.5" stroke-opacity=".7"/>
  <path d="M-12 8V20M12 8V20" stroke="${C.tinta}" stroke-width="3.5" stroke-linecap="round" opacity=".5"/>
  <ellipse cx="-10" cy="-14" rx="14" ry="6" fill="#ffffff" opacity=".07"/></g>`;
}

function cabo(passo) {
    if (passo === "contorno") return `<path d="${CABO}" fill="none" stroke="${C.contorno}" stroke-width="${22 + CONTORNO * 2}" stroke-linecap="round"/>
<g transform="translate(472 326) rotate(-80)"><rect x="-4" y="-24" width="44" height="48" rx="12" ${contornoAttr}/><rect x="38" y="-15" width="26" height="10" rx="5" ${contornoAttr}/><rect x="38" y="5" width="26" height="10" rx="5" ${contornoAttr}/></g>`;
    return `<path d="${CABO}" fill="none" stroke="${C.pele3}" stroke-width="22" stroke-linecap="round"/>
<path d="${CABO}" fill="none" stroke="${C.pele1}" stroke-width="6" stroke-linecap="round" transform="translate(-3 -4)" opacity=".7"/>
<g transform="translate(472 326) rotate(-80)">
  <circle cx="58" cy="0" r="30" fill="url(#brilhoPino)"/>
  <rect x="-4" y="-24" width="44" height="48" rx="12" fill="url(#peleMembro)"/>
  <path d="M8 -24V24M18 -24V24" stroke="${C.tinta}" stroke-width="3" opacity=".4"/>
  <rect x="38" y="-15" width="26" height="10" rx="5" fill="${C.limao2}"/><rect x="38" y="5" width="26" height="10" rx="5" fill="${C.limao2}"/>
  <rect x="42" y="-13" width="16" height="3" rx="1.5" fill="${C.limao1}"/><rect x="42" y="7" width="16" height="3" rx="1.5" fill="${C.limao1}"/>
</g>`;
}

// Corpo com sombra, barriga, luz de borda e a "gola" onde os pinos entram.
function corpo(passo) {
    if (passo === "contorno") return `<path d="${CORPO}" ${contornoAttr}/>`;
    return `<path d="${CORPO}" fill="url(#pele)"/>
<g clip-path="url(#clipCorpo)">
  <path d="${BARRIGA}" fill="${C.barriga}" opacity=".55" filter="url(#desfoqueLeve)"/>
  <ellipse cx="370" cy="330" rx="40" ry="150" fill="${C.pele3}" opacity=".6" filter="url(#desfoque)"/>
  <ellipse cx="196" cy="196" rx="30" ry="16" fill="#ffffff" opacity=".12" transform="rotate(-35 196 196)" filter="url(#desfoqueLeve)"/>
</g>
<path d="M200 150C220 140 292 140 312 150" fill="none" stroke="${C.pele3}" stroke-width="10" stroke-linecap="round" opacity=".7"/>`;
}

// Rosto -------------------------------------------------------------------------------------------
// Olho com íris limão, pupila, dois brilhos e pálpebra de cima (fecha = 0 aberto ... 1 fechado; inclina em graus).
let uid = 0;
function olho(cx, cy, { fecha = 0.12, inclina = 0, olhar = [0, 0], tam = 1, pupila = 1 } = {}) {
    const id = `olho${uid++}`;
    const rx = 29 * tam, ry = 35 * tam;
    const topo = cy - ry - 4 + fecha * (ry * 2 + 8);
    return `<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>
<ellipse cx="${cx}" cy="${cy + 2}" rx="${rx + 5}" ry="${ry + 5}" fill="${C.tinta}" opacity=".55"/>
<g clip-path="url(#${id})">
  <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#iris)"/>
  <ellipse cx="${cx + olhar[0]}" cy="${cy + 5 + olhar[1]}" rx="${14 * pupila}" ry="${18 * pupila}" fill="${C.tinta}"/>
  <circle cx="${cx + olhar[0] + 7 * pupila}" cy="${cy - 5 + olhar[1]}" r="${7 * pupila}" fill="#ffffff"/>
  <circle cx="${cx + olhar[0] - 6 * pupila}" cy="${cy + 13 + olhar[1]}" r="${3 * pupila}" fill="#ffffff" opacity=".85"/>
  <g transform="rotate(${inclina} ${cx} ${cy})"><rect x="${cx - rx - 10}" y="${cy - ry - 60}" width="${rx * 2 + 20}" height="${topo - (cy - ry - 60)}" fill="url(#pele)"/>
  <path d="M${cx - rx - 6} ${topo}H${cx + rx + 6}" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/></g>
</g>`;
}
const olhoFeliz = (cx, cy) => `<path d="M${cx - 26} ${cy + 10}Q${cx} ${cy - 22} ${cx + 26} ${cy + 10}" fill="none" stroke="${C.limao2}" stroke-width="12" stroke-linecap="round"/>`;
const olhoDormindo = (cx, cy) => `<path d="M${cx - 26} ${cy}Q${cx} ${cy + 18} ${cx + 26} ${cy}" fill="none" stroke="${C.limao3}" stroke-width="9" stroke-linecap="round"/><path d="M${cx - 18} ${cy + 9}l-4 8M${cx} ${cy + 13}v9M${cx + 18} ${cy + 9}l4 8" stroke="${C.limao3}" stroke-width="4" stroke-linecap="round"/>`;
const bochechas = (op = 0.4) => `<ellipse cx="178" cy="300" rx="20" ry="11" fill="${C.bochecha}" opacity="${op}" filter="url(#desfoqueLeve)"/><ellipse cx="334" cy="300" rx="20" ry="11" fill="${C.bochecha}" opacity="${op}" filter="url(#desfoqueLeve)"/>`;

const bocas = {
    sorriso: `<path d="M232 298Q256 322 280 298" fill="none" stroke="${C.contorno}" stroke-width="7" stroke-linecap="round"/><path d="M270 304l4 9l5 -11" fill="${C.contorno}"/>`,
    aberta: `<path d="M226 292Q256 290 286 292Q284 334 256 336Q228 334 226 292Z" fill="${C.boca}" stroke="${C.contorno}" stroke-width="5" stroke-linejoin="round"/><path d="M240 324Q256 312 272 324Q264 333 256 333Q248 333 240 324Z" fill="${C.lingua}"/><path d="M270 294l5 10l5 -10Z" fill="#ffffff"/>`,
    pensativa: `<path d="M244 312Q258 304 274 310" fill="none" stroke="${C.contorno}" stroke-width="7" stroke-linecap="round"/>`,
    o: `<ellipse cx="256" cy="314" rx="13" ry="16" fill="${C.boca}" stroke="${C.contorno}" stroke-width="5"/>`,
    dormindo: `<path d="M248 312Q256 318 264 312" fill="none" stroke="${C.contorno}" stroke-width="6" stroke-linecap="round"/>`,
    susto: `<path d="M236 324Q256 300 276 324Q266 330 256 330Q246 330 236 324Z" fill="${C.boca}" stroke="${C.contorno}" stroke-width="5" stroke-linejoin="round"/>`,
};

const rostos = {
    neutro: () => olho(212, 244) + olho(300, 244) + bochechas() + bocas.sorriso,
    feliz: () => olhoFeliz(212, 250) + olhoFeliz(300, 250) + bochechas(0.55) + bocas.aberta,
    pensando: () => olho(212, 242, { fecha: 0.32, inclina: -8, olhar: [9, -10] }) + olho(300, 242, { fecha: 0.2, inclina: 6, olhar: [9, -10] }) + bochechas(0.3) + bocas.pensativa,
    lupa: () => olho(210, 240, { fecha: 0.05, tam: 1.28, pupila: 1.35 }) + olho(300, 244, { fecha: 0.3, olhar: [-6, 2] }) + bochechas(0.35) + bocas.o,
    dormindo: () => olhoDormindo(212, 250) + olhoDormindo(300, 250) + bochechas(0.45) + bocas.dormindo,
    assustado: () => olho(210, 240, { fecha: 0, tam: 1.14, pupila: 0.55 }) + olho(302, 240, { fecha: 0, tam: 1.14, pupila: 0.55 }) + bochechas(0.2) + bocas.susto,
    acenando: () => olho(212, 244, { fecha: 0.1 }) + olho(300, 244, { fecha: 0.1 }) + bochechas(0.5) + bocas.aberta,
};

// Enfeites ----------------------------------------------------------------------------------------
const zz = `<g fill="none" stroke="${C.contorno}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M376 150H400L376 176H400"/><path d="M412 104H430L412 124H430"/></g>`;
const gota = `<path d="M384 168Q398 192 398 204A14 14 0 0 1 370 204Q370 192 384 168Z" fill="#7dd3fc" stroke="${C.contorno}" stroke-width="5"/><ellipse cx="379" cy="200" rx="3" ry="6" fill="#ffffff" opacity=".8"/>`;
const aceno = ([x, y]) => `<g fill="none" stroke="${C.contorno}" stroke-width="7" stroke-linecap="round"><path d="M${x + 34} ${y - 40}Q${x + 50} ${y - 20} ${x + 42} ${y + 4}"/><path d="M${x + 54} ${y - 58}Q${x + 76} ${y - 26} ${x + 64} ${y + 10}"/></g>`;
const pensamento = `<g fill="${C.contorno}"><circle cx="382" cy="166" r="7"/><circle cx="402" cy="138" r="11"/><circle cx="432" cy="104" r="16"/></g>`;
const lupa = ([x, y]) => `<path d="M${x} ${y}L178 290" stroke="${C.contorno}" stroke-width="24" stroke-linecap="round"/><path d="M${x} ${y}L178 290" stroke="${C.metal3}" stroke-width="13" stroke-linecap="round"/>
<circle cx="208" cy="238" r="50" fill="#bae6fd" fill-opacity=".18" stroke="${C.contorno}" stroke-width="11"/><path d="M178 214A34 34 0 0 1 200 198" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>`;
function confete() {
    const p = [[112, 124, C.limao2, 20], [150, 80, C.contorno, -30], [372, 88, C.lingua, 40], [404, 140, C.limao2, -15], [104, 196, C.lingua, 60], [424, 206, C.contorno, 10], [252, 66, C.limao2, 75], [320, 60, C.contorno, -50]];
    return p.map(([x, y, cor, r]) => `<rect x="${x}" y="${y}" width="20" height="10" rx="3" fill="${cor}" transform="rotate(${r} ${x + 10} ${y + 5})"/>`).join("");
}

// Monta -------------------------------------------------------------------------------------------
function byto({ rosto = "neutro", bracos = [14, 14], frente = "", atras = "", orelhas = [-6, 6], inclina = 0 } = {}) {
    uid = 0;
    const pecas = passo => `${cabo(passo)}${pe(204, passo)}${pe(308, passo)}${orelha(218, orelhas[0], passo)}${orelha(294, orelhas[1], passo)}${corpo(passo)}`;
    const membros = passo => `${braco("e", bracos[0], passo)}${braco("d", bracos[1], passo)}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 20 480 480">
<title>Byto</title>
${defs}
<ellipse cx="262" cy="484" rx="130" ry="16" fill="#000000" opacity=".35" filter="url(#desfoque)"/>
${atras}
<g transform="rotate(${inclina} 256 440)">
${pecas("contorno")}${membros("contorno")}
${pecas("cor")}
${rostos[rosto]()}
${membros("cor")}
</g>
${frente}
</svg>
`;
}

const poses = {
    neutro: byto(),
    acenando: byto({ rosto: "acenando", bracos: [14, 150], frente: aceno(mao("d", 150)), inclina: -3 }),
    feliz: byto({ rosto: "feliz", bracos: [34, 34], orelhas: [-10, 10] }),
    pensando: byto({ rosto: "pensando", bracos: [14, -58], atras: pensamento, orelhas: [-2, 12], inclina: 3 }),
    lupa: byto({ rosto: "lupa", bracos: [-34, 14], frente: lupa(mao("e", -34)) }),
    dormindo: byto({ rosto: "dormindo", bracos: [6, 6], orelhas: [-22, 22], frente: zz, inclina: -4 }),
    assustado: byto({ rosto: "assustado", bracos: [76, 76], orelhas: [6, -6], frente: gota }),
    comemorando: byto({ rosto: "feliz", bracos: [160, 160], atras: confete(), orelhas: [-12, 12] }),
};

for (const [nome, svg] of Object.entries(poses)) writeFileSync(join(OUT, `byto-${nome}.svg`), svg);
console.log(`${Object.keys(poses).length} poses do Byto em docs/marca/svg`);
