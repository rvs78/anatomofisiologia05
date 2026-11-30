// Il·lustracions de les fitxes de repàs (P2): una per targeta. Esquemes SVG animats, làmines de classe amb
// marques numerades i il·lustracions generades (assets/img/fitxa/). Tot text passa per L() (català i castellà).
// Les animacions s'aturen amb «Sense animacions» o amb prefers-reduced-motion i queden en l'estat final.
import { L } from './i18n.js';
import { FIGURES } from '../data/drawings.js';

const IMG = './assets/img/fitxa/';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const svg = (vb, inner, label, cls = '') => `<svg class="fv ${cls}" viewBox="${vb}" role="img" aria-label="${esc(label)}">${inner}</svg>`;
const t = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${o}>${esc(s)}</text>`;
const fig = (html, cap) => `<figure class="fvis">${html}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
const ARROW2 = '<defs><marker id="fvarr2" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#2a5caa"/></marker></defs>';
const ARROW = '<defs><marker id="fvarr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>';

/* ---------------------------------------------------------------- làmina amb marques numerades */
function plate(key, ids, { path, pathCls = 'ray', note = '' } = {}) {
  const F = FIGURES[key];
  const [, , w] = F.viewBox.split(/\s+/).map(Number);
  const r = Math.max(11, w * 0.03);
  const marks = ids.map((id, i) => {
    const [x, y] = F.parts[id].at;
    return `<g class="fvmark" style="--d:${0.25 + i * 0.18}s" transform="translate(${x} ${y})"><circle r="${r}"/><text y="${r * 0.38}" font-size="${r * 1.1}">${i + 1}</text></g>`;
  }).join('');
  const route = path ? `<polyline class="fv${pathCls}" points="${path.map(id => F.parts[id].at.join(',')).join(' ')}" style="stroke-width:${r * 0.32}"/>` : '';
  return fig(`<svg class="fv plate" viewBox="${F.viewBox}" role="img" aria-label="${esc(F.title)}">${F.art}${route}${marks}</svg>
    <ol class="fvlegend">${ids.map(id => `<li>${esc(F.parts[id].name)}</li>`).join('')}</ol>`, note);
}

/* ---------------------------------------------------------------- RA1 */
function nivells() {
  const N = [L('Molècula', 'Molécula'), L('Cèl·lula', 'Célula'), L('Teixit', 'Tejido'), L('Òrgan', 'Órgano'), L('Aparell o sistema', 'Aparato o sistema'), L('Organisme', 'Organismo')];
  const icons = [
    '<g fill="#2a5caa"><circle cx="-14" cy="6" r="9"/><circle cx="14" cy="6" r="9"/><circle cx="0" cy="-14" r="11" fill="#e04a3a"/><path d="M-14 6L0-14L14 6" stroke="#1b1533" stroke-width="3" fill="none"/></g>',
    '<g><circle r="26" fill="#f6d9e4" stroke="#b0457a" stroke-width="3"/><circle cx="4" cy="-2" r="10" fill="#7a3fa0"/></g>',
    '<g fill="#f6d9e4" stroke="#b0457a" stroke-width="2.5">' + [[-18, -10], [0, -10], [18, -10], [-9, 6], [9, 6], [-18, 22], [0, 22], [18, 22]].map(([x, y]) => `<rect x="${x - 8}" y="${y - 16}" width="16" height="15" rx="3"/>`).join('') + '</g>',
    '<path d="M0 26C-30 6-28-22-12-24C-4-25 0-18 0-14C0-18 4-25 12-24C28-22 30 6 0 26Z" fill="#d1495b" stroke="#8b1e2f" stroke-width="3"/>',
    '<g fill="none" stroke="#c0392b" stroke-width="5" stroke-linecap="round"><path d="M0-26V26M0-12L-20-2M0-12L20-2M0 6L-16 20M0 6L16 20"/></g><path d="M0 22C-14 14-14-4-6-6C-2-7 0-4 0-2C0-4 2-7 6-6C14-4 14 14 0 22Z" fill="#d1495b" transform="translate(0 -14) scale(.7)"/>',
    '<g fill="#22194d"><circle cy="-20" r="9"/><path d="M-12-8H12L9 14H4V30H-4V14H-9Z"/><path d="M-12-8L-22 12M12-8L22 12" stroke="#22194d" stroke-width="6" stroke-linecap="round"/></g>',
  ];
  const pos = [[80, 70], [250, 70], [420, 70], [420, 205], [250, 205], [80, 205]];
  const nodes = N.map((n, i) => { const [x, y] = pos[i]; return `<g class="fvpop" style="--d:${i * 0.35}s"><g transform="translate(${x} ${y - 12})">${icons[i]}</g>${t(x, y + 46, n, 'class="fvl" text-anchor="middle"')}</g>`; }).join('');
  const arrows = [[125, 58, 205, 58], [295, 58, 375, 58], [420, 108, 420, 158], [375, 193, 295, 193], [205, 193, 125, 193]]
    .map(([a, b, c, d], i) => `<line class="fvpop fvarrow" style="--d:${0.2 + i * 0.35}s" x1="${a}" y1="${b}" x2="${c}" y2="${d}" marker-end="url(#fvarr)"/>`).join('');
  return fig(svg('0 0 500 270', ARROW + arrows + nodes, L("Nivells d'organització", 'Niveles de organización')), L("Cada nivell està format pels del nivell anterior.", 'Cada nivel está formado por los del nivel anterior.'));
}

function teixits() {
  const T = [['epitelial', L('Epitelial', 'Epitelial'), L('recobreix', 'recubre')], ['connectiu', L('Connectiu', 'Conectivo'), L('uneix i sosté', 'une y sostiene')], ['muscular', L('Muscular', 'Muscular'), L('es contrau', 'se contrae')], ['nervios', L('Nerviós', 'Nervioso'), L('impulsos', 'impulsos')]];
  return fig(`<div class="fvgrid">${T.map(([k, n, d]) => `<div><img src="${IMG}teixit-${k}.webp" alt="${esc(n)}" loading="lazy"><b>${n}</b><small>${d}</small></div>`).join('')}</div>`);
}

function biomol() {
  const leaf = (s, i) => `<span class="fvchip fvpop" style="--d:${0.5 + i * 0.15}s">${s}</span>`;
  return fig(`<div class="fvtree"><span class="fvroot fvpop">${L('Biomolècules', 'Biomoléculas')}</span>
    <div class="fvbranches"><div><b class="fvpop" style="--d:.25s">${L('Inorgàniques', 'Inorgánicas')}</b>${[L('Aigua', 'Agua'), L('Sals minerals', 'Sales minerales')].map(leaf).join('')}</div>
    <div><b class="fvpop" style="--d:.25s">${L('Orgàniques', 'Orgánicas')}</b>${[L('Glúcids', 'Glúcidos'), L('Lípids', 'Lípidos'), L('Proteïnes', 'Proteínas'), L('Àcids nucleics', 'Ácidos nucleicos')].map((s, i) => leaf(s, i + 2)).join('')}</div></div></div>`);
}

function glandules() {
  const drops = (path, n, cls = '') => Array.from({ length: n }, (_, i) => `<circle class="fvdrop ${cls}" r="5" style="offset-path:path('${path}');--d:${i * 0.8}s"/>`).join('');
  const exo = 'M80 190 C80 150 80 110 80 46';
  const endo = 'M300 150 C330 150 350 150 372 150 C372 120 372 80 372 30';
  const inner = `
    <rect x="10" y="30" width="160" height="16" fill="#f6d9e4" stroke="#b0457a"/>${t(90, 22, L('Superfície (pell)', 'Superficie (piel)'), 'class="fvs" text-anchor="middle"')}
    <path d="M70 46V170 M90 46V170" stroke="#b0457a" stroke-width="3" fill="none"/><ellipse cx="80" cy="192" rx="34" ry="26" fill="#f6d9e4" stroke="#b0457a" stroke-width="3"/>
    ${drops(exo, 3)}${t(80, 250, L('Exocrina', 'Exocrina'), 'class="fvl" text-anchor="middle"')}${t(80, 268, L('per un conducte', 'por un conducto'), 'class="fvs" text-anchor="middle"')}
    <g fill="#f6d9e4" stroke="#b0457a" stroke-width="3">${[[270, 130], [300, 120], [285, 160], [255, 158]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17"/>`).join('')}</g>
    <path d="M372 20V230" stroke="#c0392b" stroke-width="30" stroke-linecap="round" opacity=".85"/>${t(410, 60, L('Sang', 'Sangre'), 'class="fvs"')}
    ${drops(endo, 3, 'h')}${t(300, 250, L('Endocrina', 'Endocrina'), 'class="fvl" text-anchor="middle"')}${t(300, 268, L('hormones a la sang', 'hormonas a la sangre'), 'class="fvs" text-anchor="middle"')}`;
  return fig(svg('0 0 470 280', inner, L('Glàndules exocrines i endocrines', 'Glándulas exocrinas y endocrinas')));
}

/* ---------------------------------------------------------------- RA2 */
function posicio() {
  const one = k => { const F = FIGURES[k]; return `<svg class="fv plate" viewBox="${F.viewBox}" role="img" aria-label="${esc(F.title)}">${F.art}</svg>`; };
  return fig(`<div class="fvpair">${one('front')}${one('back')}</div>`, L('Vista anterior i posterior en posició anatòmica: palmells endavant.', 'Vista anterior y posterior en posición anatómica: palmas hacia delante.'));
}
function plans() {
  return fig(`<div class="fvside"><img src="${IMG}plans.webp" alt="${esc(L('Els tres plans del cos', 'Los tres planos del cuerpo'))}" loading="lazy">
    <ul class="fvkey"><li style="--k:#d64545"><b>${L('Sagital', 'Sagital')}</b>${L('dreta / esquerra', 'derecha / izquierda')}</li><li style="--k:#3f7fd1"><b>${L('Frontal', 'Frontal')}</b>${L('davant / darrere', 'delante / detrás')}</li><li style="--k:#3fa45b"><b>${L('Transversal', 'Transversal')}</b>${L('dalt / baix', 'arriba / abajo')}</li></ul></div>`);
}
function direccions() {
  const F = FIGURES.front;
  const a = (x1, y1, x2, y2, d) => `<line class="fvarrow fvdraw" style="--d:${d}s" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-start="url(#fvarr2)" marker-end="url(#fvarr2)"/>`;
  const lab = (x, y, s, anchor = 'middle') => t(x, y, s, `class="fvbig" text-anchor="${anchor}"`);
  const inner = `${ARROW2}${F.art}<line x1="385" y1="60" x2="385" y2="1330" class="fvmid"/>
    ${a(560, 130, 560, 1250, 0.2)}${lab(560, 100, L('Superior', 'Superior'))}${lab(560, 1310, L('Inferior', 'Inferior'))}
    ${a(378, 480, 268, 480, 0.6)}${lab(400, 600, L('Medial', 'Medial'), 'start')}${lab(150, 440, L('Lateral', 'Lateral'), 'start')}
    ${a(232, 380, 196, 790, 1)}${lab(150, 330, L('Proximal', 'Proximal'), 'start')}${lab(150, 880, L('Distal', 'Distal'), 'start')}`;
  return fig(`<svg class="fv plate dirs" viewBox="${F.viewBox}" role="img" aria-label="${esc(L('Termes de direcció', 'Términos de dirección'))}">${inner}</svg>`, L('Línia discontínua: línia mitjana. Anterior = cara que veus; posterior = l\'esquena.', 'Línea discontinua: línea media. Anterior = cara que ves; posterior = la espalda.'));
}
function posicions() {
  const P = [['supi', L('Decúbit supí', 'Decúbito supino'), L('panxa amunt', 'boca arriba')], ['pron', L('Decúbit pron', 'Decúbito prono'), L('panxa avall', 'boca abajo')], ['lateral', L('Decúbit lateral', 'Decúbito lateral'), L('de costat', 'de lado')], ['trendelenburg', 'Trendelenburg', L('cap més baix que els peus', 'cabeza más baja que los pies')]];
  return fig(`<div class="fvgrid wide">${P.map(([k, n, d]) => `<div><img src="${IMG}posicio-${k}.webp" alt="${esc(n)}" loading="lazy"><b>${n}</b><small>${d}</small></div>`).join('')}</div>`);
}
function cavitats() {
  const K = [['#8e4fa0', L('Cranial', 'Craneal'), 'D'], ['#2f8fd8', L('Vertebral', 'Vertebral'), 'D'], ['#d64545', L('Toràcica', 'Torácica'), 'V'], ['#6b1d2a', L('Diafragma (separa)', 'Diafragma (separa)'), 'V'], ['#f0952a', L('Abdominal', 'Abdominal'), 'V'], ['#f2d22e', L('Pelviana', 'Pelviana'), 'V']];
  const li = g => K.filter(k => k[2] === g).map(([c, n]) => `<li style="--k:${c}"><b>${n}</b></li>`).join('');
  return fig(`<div class="fvside"><img class="tall" src="${IMG}cavitats.webp" alt="${esc(L('Cavitats del cos, vista lateral', 'Cavidades del cuerpo, vista lateral'))}" loading="lazy">
    <div><p class="fvh">${L('Dorsal', 'Dorsal')}</p><ul class="fvkey">${li('D')}</ul><p class="fvh">${L('Ventral', 'Ventral')}</p><ul class="fvkey">${li('V')}</ul></div></div>`);
}
function abdomen() {
  const F = FIGURES.abdomen, ids = Object.keys(F.parts);
  const regs = ids.map((id, i) => (F.parts[id].shape || []).map(d => `<path class="fvreg" style="--d:${i * 0.12}s" d="${d}"/>`).join('')).join('');
  const nums = ids.map((id, i) => { const [x, y] = F.parts[id].at; return `<text class="fvnum" x="${x}" y="${y + 9}" text-anchor="middle">${i + 1}</text>`; }).join('');
  return fig(`<div class="fvside"><svg class="fv plate" viewBox="${F.viewBox}" role="img" aria-label="${esc(F.title)}">${F.art}${regs}${nums}</svg>
    <ol class="fvlegend grid3">${ids.map(id => `<li>${esc(F.parts[id].name)}</li>`).join('')}</ol></div>`, L('La dreta del pacient és a l\'esquerra de la imatge.', 'La derecha del paciente está a la izquierda de la imagen.'));
}

/* ---------------------------------------------------------------- RA3 */
function salut() {
  const inner = `<defs><linearGradient id="fvsg" x1="0" x2="1"><stop offset="0" stop-color="#13804c"/><stop offset=".5" stop-color="#f2b42c"/><stop offset="1" stop-color="#c0392b"/></linearGradient></defs>
    <rect x="20" y="30" width="460" height="22" rx="11" fill="url(#fvsg)"/><circle class="fvslide" cx="0" cy="41" r="15" fill="#fff" stroke="#22194d" stroke-width="4"/>
    ${t(20, 80, L('Salut', 'Salud'), 'class="fvl"')}${t(480, 80, L('Malaltia', 'Enfermedad'), 'class="fvl" text-anchor="end"')}${t(250, 80, L('estat dinàmic', 'estado dinámico'), 'class="fvs" text-anchor="middle"')}`;
  return fig(svg('0 0 500 95', inner, L('Salut i malaltia', 'Salud y enfermedad')) +
    `<div class="fvflow">${[[L('Etiologia', 'Etiología'), L('causa', 'causa')], [L('Patogènia', 'Patogenia'), L('mecanisme', 'mecanismo')], [L('Manifestacions', 'Manifestaciones'), L('signes i símptomes', 'signos y síntomas')]].map(([a, b], i) => `<span class="fvstep fvpop" style="--d:${0.3 + i * 0.3}s"><b>${a}</b><small>${b}</small></span>`).join('<i class="fvar">→</i>')}</div>`);
}
function manifest() {
  const I = [
    [L('Signe', 'Signo'), L('es mesura o es veu', 'se mide o se ve'), '<rect x="-6" y="-34" width="12" height="46" rx="6" fill="#fff" stroke="#22194d" stroke-width="3"/><circle cy="20" r="11" fill="#c0392b" stroke="#22194d" stroke-width="3"/><rect class="fvthermo" x="-3" y="-20" width="6" height="34" fill="#c0392b"/>'],
    [L('Símptoma', 'Síntoma'), L('ho explica el pacient', 'lo explica el paciente'), `<path d="M-34-26H34V14H-6L-20 30V14H-34Z" fill="#fff" stroke="#22194d" stroke-width="3"/>${t(0, 0, L('Em fa mal', 'Me duele'), 'class="fvs" text-anchor="middle"')}`],
    [L('Síndrome', 'Síndrome'), L('conjunt que apareix junt', 'conjunto que aparece junto'), '<rect x="-34" y="-30" width="68" height="60" rx="10" fill="none" stroke="#22194d" stroke-width="3" stroke-dasharray="6 5"/><circle cx="-14" cy="-10" r="9" fill="#2a5caa"/><circle cx="12" cy="-12" r="9" fill="#c0392b"/><circle cx="-2" cy="12" r="9" fill="#f2b42c"/>'],
  ];
  return fig(svg('0 0 480 150', I.map(([n, d, g], i) => `<g class="fvpop" style="--d:${i * 0.3}s"><g transform="translate(${80 + i * 160} 52)">${g}</g>${t(80 + i * 160, 112, n, 'class="fvl" text-anchor="middle"')}${t(80 + i * 160, 132, d, 'class="fvs" text-anchor="middle"')}</g>`).join(''), L('Manifestacions', 'Manifestaciones')));
}
function fases() {
  const curve = 'M20 170 C120 170 150 166 190 150 S250 110 270 90 S320 40 350 46 S410 120 470 160';
  const inner = `<line x1="20" y1="180" x2="480" y2="180" class="fvaxis"/><line x1="20" y1="110" x2="480" y2="110" class="fvthresh"/>${t(24, 104, L('llindar clínic', 'umbral clínico'), 'class="fvs"')}
    <path class="fvcurve" d="${curve}"/>
    <g class="fvseg">${[[20, 120, L('Prepatogènica', 'Prepatogénica'), L('factors de risc', 'factores de riesgo')], [120, 250, L('Patogènica', 'Patogénica'), L('incubació / latència', 'incubación / latencia')], [250, 480, L('Clínica', 'Clínica'), L('pròdroms → període d\'estat', 'pródromos → período de estado')]].map(([a, b, n, d], i) => `<g class="fvpop" style="--d:${0.6 + i * 0.5}s"><line x1="${a + 4}" y1="196" x2="${b - 4}" y2="196" stroke="${['#13804c', '#b07a00', '#c0392b'][i]}" stroke-width="6" stroke-linecap="round"/>${t((a + b) / 2, 216, n, 'class="fvl" text-anchor="middle"')}${t((a + b) / 2, 234, d, 'class="fvs" text-anchor="middle"')}</g>`).join('')}</g>
    ${t(478, 174, L('resolució', 'resolución'), 'class="fvs" text-anchor="end"')}`;
  return fig(svg('0 0 500 245', inner, L('Fases de la malaltia', 'Fases de la enfermedad')), L('Quan la malaltia supera el llindar clínic apareixen les manifestacions.', 'Cuando la enfermedad supera el umbral clínico aparecen las manifestaciones.'));
}
function incidencies() {
  const R = [
    [L('Complicació', 'Complicación'), L('un problema nou durant la malaltia', 'un problema nuevo durante la enfermedad'), 'M0 40 C30 40 40 10 70 10 S100 0 115 -4 S140 30 180 40'],
    [L('Recaiguda', 'Recaída'), L('torna abans de curar-se', 'vuelve antes de curarse'), 'M0 40 C30 40 40 8 70 8 S100 26 110 26 S130 6 150 10 S170 40 180 40'],
    [L('Recidiva', 'Recidiva'), L('torna després de la curació', 'vuelve después de la curación'), 'M0 40 C20 40 30 10 50 10 S80 40 95 40 L120 40 C135 40 140 14 155 14 S172 40 180 40'],
    [L('Seqüela', 'Secuela'), L('en curar-se, queda una alteració', 'al curarse, queda una alteración'), 'M0 40 C30 40 40 10 70 10 S110 28 130 28 L180 28'],
  ];
  const inner = R.map(([n, d, p], i) => `<g transform="translate(0 ${i * 62})"><g transform="translate(10 6)"><line x1="0" y1="40" x2="180" y2="40" class="fvaxis"/><path class="fvcurve small" style="--d:${i * 0.4}s" d="${p}"/></g>${t(210, 30, n, 'class="fvl"')}${t(210, 50, d, 'class="fvs"')}</g>`).join('');
  return fig(svg('0 0 480 250', inner, L('Incidències', 'Incidencias')), L('Línia de base = sense malaltia.', 'Línea de base = sin enfermedad.'));
}
function diagnostic() {
  const S = [L('Anamnesi', 'Anamnesis'), L('Exploració', 'Exploración'), L('Hipòtesi', 'Hipótesis'), L('Proves complementàries', 'Pruebas complementarias'), L('Diagnòstic definitiu', 'Diagnóstico definitivo')];
  return fig(`<div class="fvflow loop">${S.map((s, i) => `<span class="fvstep" style="--d:${i * 0.8}s"><b>${i + 1}</b> ${s}</span>`).join('<i class="fvar">→</i>')}</div>`, L('Després: pronòstic i tractament.', 'Después: pronóstico y tratamiento.'));
}
function termes() {
  const W = [['ot', '-itis', 'otitis', L("inflamació de l'orella", 'inflamación del oído')], ['gastr', '-àlgia', L('gastràlgia', 'gastralgia'), L("dolor d'estómac", 'dolor de estómago')], ['taqui-', 'càrdia', L('taquicàrdia', 'taquicardia'), L('cor ràpid', 'corazón rápido')]];
  return fig(`<div class="fvwords">${W.map(([a, b, w, d], i) => `<div class="fvword" style="--d:${i * 0.5}s"><span class="wa">${a}</span><span class="wb">${b}</span><span class="eq">=</span><b>${w}</b><small>${d}</small></div>`).join('')}</div>`);
}

/* ---------------------------------------------------------------- RA4 */
function sentit() {
  const path = 'M70 70 L190 70 L330 70 L440 70';
  const inner = `${ARROW}<path d="${path}" class="fvnerve"/><circle class="fvpulse" r="9" style="offset-path:path('${path}')"/>
    <g transform="translate(40 70)"><path d="M-6-26L8-4H-2L6 22L-12-6H-2Z" fill="#f2b42c" stroke="#22194d" stroke-width="2"/></g>
    <g transform="translate(130 70)"><circle r="20" fill="#d8f3e5" stroke="#13804c" stroke-width="3"/><circle r="7" fill="#13804c"/></g>
    <g transform="translate(400 70)"><path d="M-26 8C-34-14-14-30 4-26C22-30 34-12 26 6C26 20 12 22 2 18C-10 26-26 22-26 8Z" fill="#f6d9e4" stroke="#7a3fa0" stroke-width="3"/><path d="M-12-8C-4-2 4-14 12-6M-14 6C-4 10 8 0 16 8" stroke="#7a3fa0" stroke-width="2" fill="none"/></g>
    ${[[40, L('Estímul', 'Estímulo')], [130, L('Receptor', 'Receptor')], [260, L('Nervi sensitiu', 'Nervio sensitivo')], [400, L('Centre nerviós', 'Centro nervioso')]].map(([x, s]) => t(x, 120, s, 'class="fvl" text-anchor="middle"')).join('')}
    ${t(260, 56, L('impuls', 'impulso'), 'class="fvs" text-anchor="middle"')}${t(400, 140, L('sensació → resposta', 'sensación → respuesta'), 'class="fvs" text-anchor="middle"')}`;
  return fig(svg('0 0 480 150', inner, L('Com funciona un sentit', 'Cómo funciona un sentido')));
}
function receptors() {
  const I = {
    foto: '<path d="M-24 0C-12-16 12-16 24 0C12 16-12 16-24 0Z" fill="#fff" stroke="#22194d" stroke-width="3"/><circle r="8" fill="#2a5caa"/>',
    meca: '<path d="M-20-14C-10-4-10 4-20 14M-8-20C6-6 6 6-8 20M4-26C22-8 22 8 4 26" fill="none" stroke="#22194d" stroke-width="3" stroke-linecap="round"/>',
    quimio: '<g stroke="#22194d" stroke-width="2.5"><line x1="-14" y1="8" x2="0" y2="-10"/><line x1="0" y1="-10" x2="16" y2="6"/></g><circle cx="-14" cy="8" r="8" fill="#13804c"/><circle cy="-10" r="9" fill="#f2b42c"/><circle cx="16" cy="6" r="8" fill="#c0392b"/>',
    termo: '<rect x="-5" y="-26" width="10" height="38" rx="5" fill="#fff" stroke="#22194d" stroke-width="3"/><circle cy="16" r="9" fill="#c0392b" stroke="#22194d" stroke-width="3"/>',
    noci: '<path d="M-4-26L10-4H0L8 24L-14-6H-2Z" fill="#c0392b" stroke="#22194d" stroke-width="2"/>',
  };
  const R = [['foto', L('Foto-', 'Foto-'), L('llum', 'luz')], ['meca', L('Mecano-', 'Mecano-'), L('pressió, so', 'presión, sonido')], ['quimio', L('Quimio-', 'Quimio-'), L('gust, olor', 'gusto, olor')], ['termo', L('Termo-', 'Termo-'), L('temperatura', 'temperatura')], ['noci', L('Noci-', 'Noci-'), L('dolor', 'dolor')]];
  return fig(svg('0 0 500 120', R.map(([k, n, d], i) => `<g class="fvpop" style="--d:${i * 0.2}s"><g transform="translate(${50 + i * 100} 40)">${I[k]}</g>${t(50 + i * 100, 90, n, 'class="fvl" text-anchor="middle"')}${t(50 + i * 100, 110, d, 'class="fvs" text-anchor="middle"')}</g>`).join(''), L('Tipus de receptors', 'Tipos de receptores')));
}
function patologies() {
  const P = [['ull-cataracta', L('Cataracta', 'Catarata')], ['timpa-otitis', L('Otitis (timpà)', 'Otitis (tímpano)')], ['nas-rinitis', L('Rinitis', 'Rinitis')], ['pell-cremada', L('Cremada solar', 'Quemadura solar')]];
  return fig(`<div class="fvgrid wide">${P.map(([k, n]) => `<div><img src="./assets/img/${k}.webp" alt="${esc(n)}" loading="lazy"><b>${n}</b></div>`).join('')}</div>`);
}

/* ---------------------------------------------------------------- mapa estació → targetes (mateix ordre en ca i es) */
const VIS = {
  ra1: [nivells, () => plate('cell', ['membrana', 'nucli', 'mitocondri', 'ribosoma', 'rer', 'rel', 'golgi', 'lisosoma']), teixits, biomol, glandules],
  ra2: [posicio, plans, direccions, posicions, cavitats, abdomen],
  ra3: [salut, manifest, fases, incidencies, diagnostic, termes],
  ra4: [sentit, receptors,
    () => plate('ull', ['cornia', 'pupil', 'cristal', 'vitri', 'retina', 'fovea', 'nervi'], { path: ['cornia', 'pupil', 'cristal', 'vitri', 'fovea', 'nervi'], note: L('La línia mostra el camí de la llum.', 'La línea muestra el camino de la luz.') }),
    () => plate('orella', ['pavello', 'conducte', 'timpa', 'martell', 'enclusa', 'estrep', 'coclea', 'canals', 'nervi8'], { path: ['pavello', 'conducte', 'timpa', 'martell', 'enclusa', 'estrep', 'oval', 'coclea', 'nervi8'], pathCls: 'sound', note: L('La línia mostra el camí del so.', 'La línea muestra el camino del sonido.') }),
    () => `<div class="fvpair">${plate('nas', ['epiteli', 'bulb', 'csup', 'cmig', 'cinf'])}${plate('llengua', ['caliciformes', 'fungiformes', 'filiformes', 'boto'])}</div>`,
    () => plate('pell', ['epidermis', 'dermis', 'hipodermis', 'meissner', 'pacini', 'lliures', 'melanocits']),
    patologies],
};

/** HTML de la il·lustració de la targeta i de l'estació st (o cadena buida si no n'hi ha). */
export function fitxaVisual(stId, i) {
  const f = VIS[stId]?.[i];
  try { return f ? f() : ''; } catch (e) { console.warn('fitxa', stId, i, e); return ''; }
}
export const VIS_COUNT = Object.fromEntries(Object.entries(VIS).map(([k, v]) => [k, v.length]));
