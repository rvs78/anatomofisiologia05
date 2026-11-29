// Làmines pròpies del Gran Repàs (RA1 i RA2) i adaptador de les làmines RA4 de anatomofisiologia04.
// Cada figura: { title, viewBox, art (SVG), parts: { id: { name, at: [x, y], shape? } } }
//   · at    = punt d'ancoratge per arrossegar i deixar (motor label)
//   · shape = forma SVG clicable (motor region)
import { ORGANS, plateArt } from './ra4-drawings.js';
import { RA4_PLATES } from './ra4-plates.js';

const INK = '#3a3252';
const SKIN = '#f6d7bd', SKIN2 = '#eec4a4';

/* =========================================================================
   RA1 · Cèl·lula eucariota animal (viewBox 1000 × 700, dibuix a la franja 250–750)
   ========================================================================= */
function cell() {
  const ribo = [[330, 250], [345, 300], [610, 470], [640, 445], [655, 300], [430, 520], [470, 545], [600, 200]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#5b4b8a"/>`).join('');
  const rerDots = [];
  for (let k = 0; k < 18; k++) { const a = (-40 + k * 8) * Math.PI / 180; rerDots.push([560 + 118 * Math.cos(a), 360 + 118 * Math.sin(a)]); }
  const art = `
  <defs>
    <radialGradient id="cyto" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fff6e3"/><stop offset="1" stop-color="#fde3b8"/></radialGradient>
    <radialGradient id="nuc" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#d9c8f5"/><stop offset="1" stop-color="#a98fd8"/></radialGradient>
  </defs>
  <path d="M500 75 C 690 70 790 190 785 350 C 780 520 670 640 500 635 C 320 630 215 520 218 350 C 221 190 320 80 500 75 Z" fill="url(#cyto)" stroke="${INK}" stroke-width="9"/>
  <path d="M500 75 C 690 70 790 190 785 350 C 780 520 670 640 500 635 C 320 630 215 520 218 350 C 221 190 320 80 500 75 Z" fill="none" stroke="#e8a15a" stroke-width="3" stroke-dasharray="2 9" transform="translate(0 0)"/>
  <!-- RER: cisternes concèntriques al voltant del nucli -->
  ${[104, 120, 136].map(r => `<path d="M ${560 + r * Math.cos(-0.7)} ${360 + r * Math.sin(-0.7)} A ${r} ${r} 0 0 1 ${560 + r * Math.cos(1.05)} ${360 + r * Math.sin(1.05)}" fill="none" stroke="#7a9cd6" stroke-width="9" stroke-linecap="round"/>`).join('')}
  ${rerDots.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="#3d4f8a"/>`).join('')}
  <!-- nucli -->
  <circle cx="560" cy="360" r="92" fill="url(#nuc)" stroke="${INK}" stroke-width="6"/>
  <circle cx="560" cy="360" r="92" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 10" opacity=".7"/>
  <circle cx="585" cy="345" r="30" fill="#6a4aa8" stroke="${INK}" stroke-width="3"/>
  <!-- REL: túbuls -->
  <path d="M300 430 q 25 -30 50 0 t 50 0 t 50 0" fill="none" stroke="#e07fa0" stroke-width="12" stroke-linecap="round"/>
  <path d="M310 470 q 25 -30 50 0 t 50 0" fill="none" stroke="#e07fa0" stroke-width="12" stroke-linecap="round"/>
  <!-- aparell de Golgi -->
  ${[0, 1, 2, 3].map(k => `<path d="M ${355 + k * 4} ${200 + k * 22} q 60 ${-28 + k * 2} 120 0" fill="none" stroke="#d9a21a" stroke-width="11" stroke-linecap="round"/>`).join('')}
  <circle cx="487" cy="210" r="8" fill="#d9a21a"/><circle cx="345" cy="285" r="7" fill="#d9a21a"/>
  <!-- mitocondris -->
  ${[[690, 210, -25], [400, 580, 15], [700, 520, 40]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="52" ry="26" fill="#f08a5d" stroke="${INK}" stroke-width="4"/><path d="M-38 0 q 8 -18 16 0 t 16 0 t 16 0 t 16 0 t 16 0" fill="none" stroke="#a33d1a" stroke-width="4"/></g>`).join('')}
  <!-- lisosomes -->
  <circle cx="300" cy="350" r="22" fill="#8fce8a" stroke="${INK}" stroke-width="4"/><circle cx="294" cy="345" r="3" fill="#2f6b2a"/><circle cx="306" cy="356" r="3" fill="#2f6b2a"/>
  <circle cx="620" cy="590" r="16" fill="#8fce8a" stroke="${INK}" stroke-width="3"/>
  <!-- vacúol -->
  <ellipse cx="300" cy="520" rx="34" ry="26" fill="#cfe9f7" stroke="${INK}" stroke-width="3"/>
  <!-- centríols -->
  <g transform="translate(440 300)"><rect x="-22" y="-8" width="44" height="16" rx="5" fill="#4fa3a5" stroke="${INK}" stroke-width="3"/><rect x="-8" y="-22" width="16" height="44" rx="5" fill="#4fa3a5" stroke="${INK}" stroke-width="3" transform="translate(30 4)"/></g>
  ${ribo}`;
  const parts = {
    membrana: { name: 'Membrana plasmàtica', at: [757, 300] },
    citoplasma: { name: 'Citoplasma', at: [740, 400] },
    nucli: { name: 'Nucli', at: [530, 400] },
    nucleol: { name: 'Nuclèol', at: [585, 345] },
    rer: { name: 'Reticle endoplasmàtic rugós (RER)', at: [632, 262] },
    rel: { name: 'Reticle endoplasmàtic llis (REL)', at: [375, 432] },
    golgi: { name: 'Aparell de Golgi', at: [415, 230] },
    mitocondri: { name: 'Mitocondri', at: [690, 210] },
    lisosoma: { name: 'Lisosoma', at: [300, 350] },
    vacuola: { name: 'Vacúol', at: [300, 520] },
    centriol: { name: 'Centríols', at: [452, 303] },
    ribosoma: { name: 'Ribosomes', at: [345, 300] },
  };
  return { title: 'Cèl·lula eucariota animal', viewBox: '0 0 1000 700', art, parts };
}

/* =========================================================================
   RA2 · Cos humà en posició anatòmica (anterior i posterior) i abdomen en 9 regions.
   El cos es dibuixa amb les mateixes formes de les regions (maniquí segmentat), com a les làmines de topografia.
   Vista anterior: la dreta del pacient queda a l'esquerra de la pantalla.
   ========================================================================= */
const mirror = pts => pts.map(([x, y]) => [400 - x, y]);
const poly = pts => `M${pts.map(p => p.join(' ')).join(' L')} Z`;
const both = pts => [poly(pts), poly(mirror(pts))];

function bodyCommon() {
  // formes compartides per les dues vistes (x 0–400, y 0–900)
  return {
    braquial: both([[118, 214], [92, 230], [82, 330], [106, 336], [124, 262]]),
    antebraquial: both([[82, 336], [106, 340], [98, 448], [74, 446]]),
    carpiana: both([[74, 446], [98, 448], [97, 466], [72, 464]]),
    palmar: both([[72, 464], [97, 466], [102, 512], [66, 512]]),
    digital: both([[66, 512], [102, 512], [96, 552], [70, 552]]),
    crural: both([[150, 640], [196, 640], [190, 790], [160, 790]]),
    tarsal: both([[160, 790], [190, 790], [192, 812], [158, 812]]),
  };
}
function front() {
  const C = bodyCommon();
  const shapes = {
    frontal: [`M148 60 C 150 18 250 18 252 60 L 252 70 L 148 70 Z`],
    orbitaria: [`M162 78 L192 78 L192 98 L162 98 Z`, `M208 78 L238 78 L238 98 L208 98 Z`],
    nasal: [`M190 96 L 210 96 L 214 122 L 186 122 Z`],
    oral: [`M178 124 L 222 124 L 220 140 L 180 140 Z`],
    genia: [`M148 70 L 162 78 L 162 124 L 178 140 L 172 150 L 150 128 Z`, `M252 70 L 238 78 L 238 124 L 222 140 L 228 150 L 250 128 Z`],
    mentoniana: [`M180 140 L 220 140 L 228 150 Q 200 168 172 150 Z`],
    cervical: [`M172 154 Q 200 170 228 154 L 232 192 L 168 192 Z`],
    deltoidal: both([[168, 192], [130, 196], [104, 214], [118, 214], [124, 262], [146, 238]]),
    pectoral: both([[168, 192], [190, 196], [190, 290], [148, 290], [146, 238]]),
    esternal: [poly([[190, 196], [210, 196], [210, 290], [190, 290]])],
    abdominal: [poly([[148, 290], [252, 290], [256, 410], [144, 410]])],
    inguinal: both([[144, 410], [184, 410], [190, 440], [150, 450]]),
    pubica: [poly([[184, 410], [216, 410], [210, 440], [190, 440]])],
    femoral: both([[150, 450], [190, 440], [198, 600], [154, 600]]),
    patellar: both([[154, 600], [198, 600], [196, 640], [150, 640]]),
    pedia: both([[158, 812], [192, 812], [196, 834], [140, 834]]),
    ...C,
  };
  const names = {
    frontal: 'Regió frontal', orbitaria: 'Regió orbitària', nasal: 'Regió nasal', oral: 'Regió oral', genia: 'Regió geniana (galta)',
    mentoniana: 'Regió mentoniana', cervical: 'Regió cervical anterior', deltoidal: 'Regió deltoïdal', pectoral: 'Regió pectoral', esternal: 'Regió esternal',
    abdominal: 'Regió abdominal', inguinal: 'Regió inguinal', pubica: 'Regió púbica', braquial: 'Regió braquial', antebraquial: 'Regió antebraquial',
    carpiana: 'Regió carpiana', palmar: 'Regió palmar', digital: 'Regió digital', femoral: 'Regió femoral', patellar: 'Regió patel·lar',
    crural: 'Regió crural', tarsal: 'Regió tarsal (turmell)', pedia: 'Regió pèdia (dors del peu)',
  };
  return figureFromShapes('Cos humà · vista anterior', shapes, names, frontHead());
}
function back() {
  const C = bodyCommon();
  const shapes = {
    parietal: [`M148 70 C 148 18 252 18 252 70 L 252 90 L 148 90 Z`],
    occipital: [`M148 90 L 252 90 C 250 130 232 148 200 150 C 168 148 150 130 148 90 Z`],
    nucal: [`M172 150 Q 200 156 228 150 L 232 192 L 168 192 Z`],
    deltoidal: both([[168, 192], [130, 196], [104, 214], [118, 214], [124, 262], [146, 238]]),
    escapular: both([[168, 192], [190, 196], [190, 290], [148, 290], [146, 238]]),
    vertebral: [poly([[190, 196], [210, 196], [210, 330], [190, 330]])],
    lumbar: both([[148, 290], [190, 290], [190, 380], [146, 380]]).concat([poly([[190, 330], [210, 330], [210, 380], [190, 380]])]),
    sacra: [poly([[178, 380], [222, 380], [214, 430], [186, 430]])],
    glutia: both([[146, 380], [178, 380], [186, 430], [192, 452], [148, 456], [142, 420]]),
    femoral: both([[148, 456], [192, 452], [198, 600], [154, 600]]),
    poplitia: both([[154, 600], [198, 600], [196, 640], [150, 640]]),
    sural: both([[150, 640], [196, 640], [190, 790], [160, 790]]),
    calcania: both([[158, 812], [192, 812], [190, 834], [162, 834]]),
    braquial: C.braquial, antebraquial: C.antebraquial, carpiana: C.carpiana, dorsal_ma: both([[72, 464], [97, 466], [102, 512], [66, 512]]),
    digital: C.digital, tarsal: C.tarsal,
  };
  const names = {
    parietal: 'Regió parietal', occipital: 'Regió occipital', nucal: 'Regió nucal (clatell)', deltoidal: 'Regió deltoïdal', escapular: 'Regió escapular',
    vertebral: 'Regió vertebral', lumbar: 'Regió lumbar', sacra: 'Regió sacra', glutia: 'Regió glútia', femoral: 'Regió femoral posterior',
    poplitia: 'Regió poplítia', sural: 'Regió sural (panxell)', calcania: 'Regió calcània (taló)', braquial: 'Regió braquial posterior',
    antebraquial: 'Regió antebraquial posterior', carpiana: 'Regió carpiana posterior', dorsal_ma: 'Regió dorsal de la mà', digital: 'Regió digital', tarsal: 'Regió tarsal posterior',
  };
  return figureFromShapes('Cos humà · vista posterior', shapes, names, '');
}
function frontHead() {
  // trets suaus perquè es reconegui la cara (no són zones clicables)
  return `<g pointer-events="none" stroke="${INK}" stroke-width="2.4" fill="none" opacity=".75">
    <path d="M168 87 q 9 -6 18 0"/><path d="M214 87 q 9 -6 18 0"/>
    <circle cx="177" cy="88" r="3.2" fill="${INK}"/><circle cx="223" cy="88" r="3.2" fill="${INK}"/>
    <path d="M196 102 q 4 14 -2 18 q 6 3 12 0"/><path d="M188 132 q 12 6 24 0"/></g>`;
}
function centroid(d) {
  const nums = (d.match(/-?\d+(\.\d+)?/g) || []).map(Number), pts = [];
  for (let i = 0; i + 1 < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  return [Math.round((Math.min(...xs) + Math.max(...xs)) / 2), Math.round((Math.min(...ys) + Math.max(...ys)) / 2)];
}
function figureFromShapes(title, shapes, names, overlay) {
  const parts = {};
  for (const [id, ds] of Object.entries(shapes)) {
    const at = id === 'orbitaria' ? [177, 87] : centroid(ds[0]);
    parts[id] = { name: names[id] || id, at, shape: ds };
  }
  // les orelles (regió òtica) només es dibuixen; no es pregunten
  const base = `<ellipse cx="200" cy="86" rx="53" ry="70" fill="${SKIN}" stroke="${INK}" stroke-width="3" pointer-events="none"/>`;
  const ears = base + `<g pointer-events="none"><ellipse cx="146" cy="96" rx="9" ry="16" fill="${SKIN2}" stroke="${INK}" stroke-width="3"/><ellipse cx="254" cy="96" rx="9" ry="16" fill="${SKIN2}" stroke="${INK}" stroke-width="3"/></g>`;
  return { title, viewBox: '40 0 320 850', art: ears, overlay, parts, regionFill: SKIN, regionFill2: SKIN2 };
}

function abdomen() {
  // quadrícula 3 × 3 sobre un tronc: línies medioclaviculars (verticals) i subcostal / intertubercular (horitzontals)
  const X = [80, 200, 300, 420], Y = [70, 190, 300, 420];
  const ids = [['hcd', 'epigastri', 'hce'], ['flancd', 'mesogastri', 'flance'], ['fid', 'hipogastri', 'fie']];
  const names = {
    hcd: 'Hipocondri dret', epigastri: 'Epigastri', hce: 'Hipocondri esquerre', flancd: 'Flanc dret', mesogastri: 'Mesogastri (regió umbilical)',
    flance: 'Flanc esquerre', fid: 'Fossa ilíaca dreta', hipogastri: 'Hipogastri', fie: 'Fossa ilíaca esquerra',
  };
  const parts = {};
  ids.forEach((row, r) => row.forEach((id, c) => {
    parts[id] = { name: names[id], at: [(X[c] + X[c + 1]) / 2, (Y[r] + Y[r + 1]) / 2], shape: [poly([[X[c], Y[r]], [X[c + 1], Y[r]], [X[c + 1], Y[r + 1]], [X[c], Y[r + 1]]])] };
  }));
  const art = `<path d="M70 40 Q 250 0 430 40 L 440 300 Q 445 430 360 470 L 250 500 L 140 470 Q 55 430 60 300 Z" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>
    <path d="M110 70 Q 250 150 390 70" fill="none" stroke="${INK}" stroke-width="3" opacity=".45"/>`;
  const overlay = `<g pointer-events="none"><circle cx="250" cy="250" r="7" fill="none" stroke="${INK}" stroke-width="3"/>
    <text x="40" y="500" font-size="22" fill="${INK}" font-weight="700">DRETA del pacient</text><text x="320" y="500" font-size="22" fill="${INK}" font-weight="700">ESQUERRA</text></g>`;
  return { title: 'Abdomen · 9 regions', viewBox: '30 0 440 520', art, overlay, parts, regionFill: 'rgba(255,255,255,.01)', grid: true };
}

/* RA4: làmines de anatomofisiologia04 (imatge realista + punts revisats) */
function ra4(key) {
  const O = ORGANS[key], P = RA4_PLATES[key];
  const parts = {};
  for (const [id, at] of O.parts) if (P.parts[id]) parts[id] = { name: P.parts[id], at };
  // es retalla la franja central (on hi ha el dibuix); les columnes laterals eren per als forats de Pissarra Quest
  const CROP = { ull: '215 40 570 500', orella: '205 110 590 470', pell: '230 10 540 660', nas: '220 70 520 470', llengua: '220 40 540 640' };
  return { title: P.title, viewBox: CROP[key] || '0 0 1000 700', art: plateArt(O), parts, image: true };
}

export const FIGURES = {
  cell: cell(), front: front(), back: back(), abdomen: abdomen(),
  ull: ra4('ull'), orella: ra4('orella'), pell: ra4('pell'), nas: ra4('nas'), llengua: ra4('llengua'),
};
export const partName = (fig, id) => FIGURES[fig]?.parts[id]?.name || id;
