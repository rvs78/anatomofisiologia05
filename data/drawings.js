// Làmines pròpies del Gran Repàs (RA1 i RA2) i adaptador de les làmines RA4 de anatomofisiologia04.
// Cada figura: { title, viewBox, art (SVG), parts: { id: { name, at: [x, y], shape? } } }
//   · at    = punt d'ancoratge per arrossegar i deixar (motor label)
//   · shape = forma SVG clicable (motor region)
import { ORGANS, plateArt } from './ra4-drawings.js';
import { RA4_PLATES } from './ra4-plates.js';
import { NAMES_ES } from './es/names.js';
import { LANG } from '../js/i18n.js';

const INK = '#3a3252';
const poly = pts => `M${pts.map(p => p.join(' ')).join(' L')} Z`;

/* =========================================================================
   RA1 i RA2 · Il·lustracions realistes (OpenRouter · google/gemini-3.1-flash-image, 29-11-2026) a partir de
   plantilles pròpies (tools/refs/ref-*.png). Coordenades en píxels de cada imatge, revisades sobre la imatge.
   ========================================================================= */
const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;
const img = (src, x, y, w, h) => `<image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
// regió amb una forma (o dues, per a les parelles dreta/esquerra): [cx, cy, rx, ry]
const R = (name, ...es) => ({ name, at: [es[0][0], es[0][1]], shape: es.map(e => ell(...e)) });

function cell() {
  const P = (name, x, y) => ({ name, at: [x, y] });
  return {
    title: 'Cèl·lula eucariota animal', viewBox: '200 90 800 720', image: true,
    art: img('./assets/img/cellula.webp', 0, 0, 1200, 896),
    parts: {
      membrana: P('Membrana plasmàtica', 262, 450), citoplasma: P('Citoplasma', 470, 645), nucli: P('Nucli', 610, 470),
      nucleol: P('Nuclèol', 702, 440), rer: P('Reticle endoplasmàtic rugós (RER)', 800, 470), rel: P('Reticle endoplasmàtic llis (REL)', 450, 565),
      golgi: P('Aparell de Golgi', 500, 300), mitocondri: P('Mitocondri', 828, 280), lisosoma: P('Lisosoma', 360, 447),
      vacuola: P('Vacúol', 368, 650), centriol: P('Centríols', 498, 455), ribosoma: P('Ribosomes', 655, 215),
    },
  };
}

// Vista anterior: la dreta del pacient queda a l'esquerra de la pantalla. Imatge 768 × 1376.
function front() {
  return {
    title: 'Cos humà · vista anterior', viewBox: '120 20 528 1340', image: true, regionFill: 'rgba(255,255,255,0)',
    art: img('./assets/img/cos-anterior.webp', 0, 0, 768, 1376),
    parts: {
      frontal: R('Regió frontal', [385, 100, 58, 24]), orbitaria: R('Regió orbitària', [348, 145, 25, 13], [420, 145, 25, 13]),
      nasal: R('Regió nasal', [385, 178, 15, 20]), oral: R('Regió oral', [385, 214, 26, 11]), mentoniana: R('Regió mentoniana', [385, 243, 24, 12]),
      genia: R('Regió geniana (galta)', [332, 195, 20, 24], [438, 195, 20, 24]), cervical: R('Regió cervical anterior', [385, 282, 40, 22]),
      deltoidal: R('Regió deltoïdal', [232, 352, 32, 42], [538, 352, 32, 42]), pectoral: R('Regió pectoral', [318, 418, 52, 42], [452, 418, 52, 42]),
      esternal: R('Regió esternal', [385, 420, 13, 55]), abdominal: R('Regió abdominal', [385, 545, 92, 68]),
      inguinal: R('Regió inguinal', [318, 712, 24, 42], [452, 712, 24, 42]), pubica: R('Regió púbica', [385, 700, 26, 30]),
      braquial: R('Regió braquial', [222, 468, 24, 68], [548, 468, 24, 68]), antebraquial: R('Regió antebraquial', [205, 650, 23, 78], [565, 650, 23, 78]),
      carpiana: R('Regió carpiana', [192, 758, 22, 13], [580, 758, 22, 13]), palmar: R('Regió palmar', [190, 802, 28, 26], [582, 802, 28, 26]),
      digital: R('Regió digital', [192, 866, 24, 28], [580, 866, 24, 28]), femoral: R('Regió femoral', [328, 890, 44, 72], [442, 890, 44, 72]),
      patellar: R('Regió patel·lar', [326, 1008, 28, 28], [440, 1008, 28, 28]), crural: R('Regió crural', [324, 1130, 27, 82], [446, 1130, 27, 82]),
      tarsal: R('Regió tarsal (turmell)', [336, 1266, 22, 14], [434, 1266, 22, 14]), pedia: R('Regió pèdia (dors del peu)', [330, 1316, 34, 24], [440, 1316, 34, 24]),
    },
  };
}
// Vista posterior: la dreta del pacient queda a la dreta de la pantalla.
function back() {
  return {
    title: 'Cos humà · vista posterior', viewBox: '120 20 528 1340', image: true, regionFill: 'rgba(255,255,255,0)',
    art: img('./assets/img/cos-posterior.webp', 0, 0, 768, 1376),
    parts: {
      parietal: R('Regió parietal', [385, 75, 62, 28]), occipital: R('Regió occipital', [385, 150, 58, 34]), nucal: R('Regió nucal (clatell)', [385, 240, 38, 24]),
      deltoidal: R('Regió deltoïdal', [235, 355, 32, 42], [535, 355, 32, 42]), escapular: R('Regió escapular', [305, 382, 44, 55], [465, 382, 44, 55]),
      vertebral: R('Regió vertebral', [385, 430, 13, 105]), lumbar: R('Regió lumbar', [385, 580, 95, 34]), sacra: R('Regió sacra', [385, 662, 28, 24]),
      glutia: R('Regió glútia', [330, 748, 48, 52], [440, 748, 48, 52]), femoral: R('Regió femoral posterior', [330, 900, 42, 68], [440, 900, 42, 68]),
      poplitia: R('Regió poplítia', [330, 1010, 28, 24], [440, 1010, 28, 24]), sural: R('Regió sural (panxell)', [325, 1100, 30, 60], [445, 1100, 30, 60]),
      calcania: R('Regió calcània (taló)', [335, 1330, 25, 18], [435, 1330, 25, 18]), braquial: R('Regió braquial posterior', [222, 470, 24, 68], [548, 470, 24, 68]),
      antebraquial: R('Regió antebraquial posterior', [210, 650, 23, 78], [560, 650, 23, 78]), carpiana: R('Regió carpiana posterior', [195, 760, 22, 13], [580, 760, 22, 13]),
      dorsal_ma: R('Regió dorsal de la mà', [190, 805, 28, 26], [580, 805, 28, 26]), digital: R('Regió digital', [190, 868, 24, 28], [580, 868, 24, 28]),
      tarsal: R('Regió tarsal posterior', [335, 1288, 22, 12], [435, 1288, 22, 12]),
    },
  };
}
// Abdomen: retall de la vista anterior (x 240–530, y 440–790). Línies medioclaviculars i plans subcostal i intertubercular.
function abdomen() {
  const X = [262, 322, 448, 508], Y = [455, 535, 650, 775];
  const ids = [['hcd', 'epigastri', 'hce'], ['flancd', 'mesogastri', 'flance'], ['fid', 'hipogastri', 'fie']];
  const names = {
    hcd: 'Hipocondri dret', epigastri: 'Epigastri', hce: 'Hipocondri esquerre', flancd: 'Flanc dret', mesogastri: 'Mesogastri (regió umbilical)',
    flance: 'Flanc esquerre', fid: 'Fossa ilíaca dreta', hipogastri: 'Hipogastri', fie: 'Fossa ilíaca esquerra',
  };
  const parts = {};
  ids.forEach((row, r) => row.forEach((id, c) => {
    parts[id] = { name: names[id], at: [(X[c] + X[c + 1]) / 2, (Y[r] + Y[r + 1]) / 2], shape: [poly([[X[c], Y[r]], [X[c + 1], Y[r]], [X[c + 1], Y[r + 1]], [X[c], Y[r + 1]]])] };
  }));
  const overlay = `<g pointer-events="none" stroke="#fffdf8" stroke-width="2.5" stroke-dasharray="7 5" fill="none">${X.map(x => `<line x1="${x}" y1="${Y[0]}" x2="${x}" y2="${Y[3]}"/>`).join('')}${Y.map(y => `<line x1="${X[0]}" y1="${y}" x2="${X[3]}" y2="${y}"/>`).join('')}</g>
    <g pointer-events="none" font-size="13" font-weight="700" fill="#22194d"><text x="246" y="785">DRETA del pacient</text><text x="440" y="785">ESQUERRA</text></g>`;
  return { title: 'Abdomen · 9 regions', viewBox: '240 440 290 355', image: true, art: img('./assets/img/abdomen.webp', 240, 440, 290, 350), overlay, parts, regionFill: 'rgba(255,255,255,0)', grid: true };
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

const BUILT = {
  cell: cell(), front: front(), back: back(), abdomen: abdomen(),
  ull: ra4('ull'), orella: ra4('orella'), pell: ra4('pell'), nas: ra4('nas'), llengua: ra4('llengua'),
};
/** Mateixes figures amb els noms en castellà (els identificadors, les coordenades i les formes no canvien). */
export function localized(lang) {
  if (lang !== 'es') return BUILT;
  return Object.fromEntries(Object.entries(BUILT).map(([k, F]) => {
    const N = NAMES_ES[k] || { parts: {} };
    const parts = Object.fromEntries(Object.entries(F.parts).map(([id, p]) => [id, { ...p, name: N.parts[id] || p.name }]));
    const overlay = F.overlay?.replace('DRETA del pacient', 'DERECHA del paciente').replace('>ESQUERRA<', '>IZQUIERDA<');
    return [k, { ...F, title: N.title || F.title, parts, ...(overlay ? { overlay } : {}) }];
  }));
}
export const FIGURES = localized(LANG);
export const partName = (fig, id) => FIGURES[fig]?.parts[id]?.name || id;
