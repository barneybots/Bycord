// Gera o Byto e o kit de expressões em SVG. Rode: node docs/marca/gerar-byto.mjs
// O Byto é um bichinho-tomada: as orelhas são os pinos, o rabo é o cabo (termina numa tomada com pinos limão,
// como no logo) e os olhos são limão. Contorno fino e constante; volume com uma sombra de um tom.
import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";

const OUT = join(import.meta.dirname, "svg");
mkdirSync(OUT, { recursive: true });

const C = {
    corpo: "#26262b", sombra: "#1c1c20", brilho: "#34343a", linha: "#f4f4f5",
    metal: "#e4e4e7", metalSombra: "#a1a1aa", limao: "#a3e635", pupila: "#0b0b0d", lingua: "#f472b6",
};
const L = 9; // espessura do contorno
const traco = (cor = C.linha, w = L) => `stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

// Partes ------------------------------------------------------------------------------------------
const orelhas = (inclina = 0) => `
<g transform="rotate(${-inclina} 214 150)"><rect x="196" y="78" width="36" height="96" rx="16" fill="${C.metal}" ${traco()}/><rect x="203" y="86" width="9" height="62" rx="4.5" fill="#ffffff" opacity=".7"/></g>
<g transform="rotate(${inclina} 298 150)"><rect x="280" y="78" width="36" height="96" rx="16" fill="${C.metal}" ${traco()}/><rect x="287" y="86" width="9" height="62" rx="4.5" fill="#ffffff" opacity=".7"/></g>`;

const CABO = "M336 392C388 410 418 380 430 344S452 286 470 286";
const cabo = () => `
<path d="${CABO}" fill="none" stroke="${C.linha}" stroke-width="${20 + 2 * L}" stroke-linecap="round"/>
<path d="${CABO}" fill="none" stroke="${C.corpo}" stroke-width="20" stroke-linecap="round"/>
<g transform="translate(470 286) rotate(-28)">
  <rect x="-6" y="-22" width="40" height="44" rx="10" fill="${C.corpo}" ${traco()}/>
  <rect x="32" y="-14" width="22" height="9" rx="4.5" fill="${C.limao}" ${traco(C.linha, 5)}/>
  <rect x="32" y="5" width="22" height="9" rx="4.5" fill="${C.limao}" ${traco(C.linha, 5)}/>
</g>`;

const corpo = () => `
<defs><clipPath id="corpo"><rect x="146" y="140" width="220" height="270" rx="104"/></clipPath></defs>
<rect x="146" y="140" width="220" height="270" rx="104" fill="${C.corpo}" ${traco()}/>
<g clip-path="url(#corpo)">
  <ellipse cx="380" cy="300" rx="70" ry="190" fill="${C.sombra}"/>
  <ellipse cx="200" cy="200" rx="34" ry="22" fill="${C.brilho}" transform="rotate(-30 200 200)"/>
</g>`;

const pes = () => `
<ellipse cx="208" cy="414" rx="40" ry="24" fill="${C.corpo}" ${traco()}/>
<ellipse cx="304" cy="414" rx="40" ry="24" fill="${C.corpo}" ${traco()}/>`;

// Braços: cápsulas presas no ombro. ang = graus a partir de "para baixo" (positivo = para fora do corpo).
const OMBRO = { e: [160, 296], d: [352, 296] };
function braco(lado, ang) {
    const [x, y] = OMBRO[lado];
    const s = lado === "e" ? 1 : -1;
    return `<g transform="translate(${x} ${y}) rotate(${s * ang})"><rect x="-17" y="-10" width="34" height="76" rx="17" fill="${C.corpo}" ${traco()}/></g>`;
}
// Onde fica a mão (ponta do braço), para pôr objetos nela.
function mao(lado, ang) {
    const [x, y] = OMBRO[lado];
    const r = ((lado === "e" ? 1 : -1) * ang * Math.PI) / 180;
    return [x - Math.sin(r) * 50, y + Math.cos(r) * 50];
}

// Rosto -------------------------------------------------------------------------------------------
const olho = (cx, cy, { olhar = [0, 0], tam = 1, pupila = 1 } = {}) => `
<ellipse cx="${cx}" cy="${cy}" rx="${27 * tam}" ry="${33 * tam}" fill="${C.limao}"/>
<ellipse cx="${cx + olhar[0]}" cy="${cy + 4 + olhar[1]}" rx="${12 * pupila}" ry="${15 * pupila}" fill="${C.pupila}"/>
<circle cx="${cx + olhar[0] + 5 * pupila}" cy="${cy - 4 + olhar[1]}" r="${5 * pupila}" fill="#ffffff"/>`;
const olhoFechado = (cx, cy, feliz = true) => feliz
    ? `<path d="M${cx - 22} ${cy + 8}Q${cx} ${cy - 20} ${cx + 22} ${cy + 8}" fill="none" ${traco(C.limao, 11)}/>`
    : `<path d="M${cx - 22} ${cy}Q${cx} ${cy + 16} ${cx + 22} ${cy}" fill="none" ${traco(C.limao, 10)}/>`;
const sorriso = `<path d="M234 294H278Q276 320 256 320Q236 320 234 294Z" fill="${C.linha}"/>`;
const bocaAberta = `<path d="M226 290H286Q284 334 256 334Q228 334 226 290Z" fill="${C.pupila}" ${traco(C.linha, 6)}/><path d="M240 322Q256 310 272 322Q264 331 256 331Q248 331 240 322Z" fill="${C.lingua}"/>`;

const rostos = {
    neutro: () => olho(214, 248) + olho(298, 248) + sorriso,
    feliz: () => olhoFechado(214, 252) + olhoFechado(298, 252) + bocaAberta,
    pensando: () => olho(214, 246, { olhar: [7, -9] }) + olho(298, 246, { olhar: [7, -9] }) + `<path d="M248 308Q262 302 274 308" fill="none" ${traco(C.linha, 8)}/>`,
    lupa: () => olho(210, 246, { tam: 1.25, pupila: 1.3, olhar: [-2, 0] }) + olho(298, 248, { olhar: [-9, 6] }) + `<ellipse cx="256" cy="308" rx="10" ry="12" fill="${C.pupila}" ${traco(C.linha, 6)}/>`,
    dormindo: () => olhoFechado(214, 252, false) + olhoFechado(298, 252, false) + `<ellipse cx="256" cy="304" rx="9" ry="7" fill="${C.linha}"/>`,
    assustado: () => olho(212, 246, { tam: 1.12, pupila: 0.6 }) + olho(300, 246, { tam: 1.12, pupila: 0.6 }) + `<ellipse cx="256" cy="312" rx="15" ry="19" fill="${C.pupila}" ${traco(C.linha, 6)}/>`,
};

// Enfeites ----------------------------------------------------------------------------------------
const zz = `<g fill="none" ${traco(C.linha, 7)}><path d="M372 150H396L372 176H396"/><path d="M408 104H426L408 124H426"/></g>`;
const gota = `<path d="M380 176Q392 196 392 206A12 12 0 0 1 368 206Q368 196 380 176Z" fill="#7dd3fc" ${traco(C.linha, 5)}/>`;
const aceno = ([x, y]) => `<g fill="none" ${traco(C.linha, 7)}><path d="M${x + 30} ${y - 34}Q${x + 44} ${y - 18} ${x + 38} ${y + 2}"/><path d="M${x + 48} ${y - 50}Q${x + 68} ${y - 22} ${x + 58} ${y + 8}"/></g>`;
const pensamento = `<g fill="${C.linha}"><circle cx="378" cy="168" r="7"/><circle cx="398" cy="142" r="10"/><circle cx="426" cy="110" r="14"/></g>`;
// Lupa na frente do olho esquerdo: o olho aparece aumentado através da lente.
const lupa = ([x, y]) => `<path d="M${x} ${y}L184 286" ${traco(C.linha, 22)}/><path d="M${x} ${y}L184 286" ${traco(C.metalSombra, 12)}/><circle cx="210" cy="246" r="44" fill="#bae6fd" fill-opacity=".22" ${traco(C.linha, 10)}/><path d="M184 224A30 30 0 0 1 204 210" fill="none" ${traco("#ffffff", 6)}/>`;
function confete() {
    const pedacos = [[120, 120, C.limao, 20], [150, 80, C.linha, -30], [370, 90, C.lingua, 40], [400, 140, C.limao, -15], [110, 190, C.lingua, 60], [420, 200, C.linha, 10], [250, 70, C.limao, 75]];
    return pedacos.map(([x, y, cor, r]) => `<rect x="${x}" y="${y}" width="18" height="9" rx="3" fill="${cor}" transform="rotate(${r} ${x + 9} ${y + 4})"/>`).join("");
}

// Monta -------------------------------------------------------------------------------------------
function byto({ rosto = "neutro", bracos = [18, 18], frente = "", atras = "", orelha = 0 } = {}) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="86 40 430 430">
<title>Byto</title>
${atras}
${cabo()}
${pes()}
${orelhas(orelha)}
${corpo()}
${rostos[rosto]()}
${braco("e", bracos[0])}${braco("d", bracos[1])}
${frente}
</svg>
`;
}

const poses = {
    neutro: byto(),
    acenando: byto({ bracos: [18, 150], frente: aceno(mao("d", 150)) }),
    feliz: byto({ rosto: "feliz", bracos: [30, 30] }),
    pensando: byto({ rosto: "pensando", bracos: [18, 128], atras: pensamento }),
    lupa: byto({ rosto: "lupa", bracos: [-30, 18], frente: lupa(mao("e", -30)) }),
    dormindo: byto({ rosto: "dormindo", bracos: [8, 8], orelha: 14, frente: zz }),
    assustado: byto({ rosto: "assustado", bracos: [70, 70], orelha: -8, frente: gota }),
    comemorando: byto({ rosto: "feliz", bracos: [155, 155], atras: confete() }),
};

for (const [nome, svg] of Object.entries(poses)) writeFileSync(join(OUT, `byto-${nome}.svg`), svg);
console.log(`${Object.keys(poses).length} poses do Byto em docs/marca/svg`);
