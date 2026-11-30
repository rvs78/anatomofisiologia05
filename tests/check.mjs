// Comprovacions de dades i de lògica (node tests/check.mjs). Surt amb codi 1 si alguna falla.
// Es comprova cada idioma (data/ca i data/es) tal com el veurà cada una de les 6 taules, i la paritat entre idiomes.
import { readFileSync, existsSync } from 'node:fs';
import { resolve, TAULES } from '../js/variants.js';
import { grade, accuracy, conceptCoverage, openScore, groupShuffle, rubric, toGrade, normalize, coopLevel, coevalScore } from '../js/grading.js';
import { localized } from '../data/drawings.js';

const LANGS = {};
for (const lang of ['ca', 'es']) {
  LANGS[lang] = {
    ...(await import(`../data/${lang}/cases.js`)), ...(await import(`../data/${lang}/stations.js`)),
    ...(await import(`../data/${lang}/curriculum.js`)), ...(await import(`../data/${lang}/glossary.js`)), FIGURES: localized(lang),
  };
}

let fails = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { fails++; console.error('✗', msg); } };
let CA, FIGURES, raOf, lang;
// cada tasca es comprova tal com la veurà cada una de les 6 taules
function checkTask(t0, where) {
  const variants = new Set();
  for (let taula = 1; taula <= TAULES; taula++) {
    const t = resolve({ ...t0, uid: where }, taula);
    variants.add(JSON.stringify(t));
    checkOne(t, `${where}·T${taula}`);
  }
  return variants.size;
}
function checkOne(t, where) {
  const W = `${where} [${t.engine}]`;
  ok(!('alts' in t) && !('n' in t), `${W}: variant sense resoldre`);
  ok(!t.ca || CA[t.ca], `${W}: CA desconegut ${t.ca}`);
  for (const it of t.items || []) if (Array.isArray(it) && it[3]) ok(CA[it[3]], `${W}: CA d'ítem desconegut ${it[3]}`);
  switch (t.engine) {
    case 'mcq': ok(t.options[t.answer] != null, `${W}: resposta fora de rang`); ok(new Set(t.options).size === t.options.length, `${W}: opcions repetides`); break;
    case 'quiz': t.items.forEach((q, i) => { ok(q.options[q.answer] != null, `${W}.${i}: resposta fora de rang`); ok(!q.ca || CA[q.ca], `${W}.${i}: CA`); }); break;
    case 'tf': ok(t.items.length >= 2, `${W}: pocs ítems`); t.items.forEach(([s, v]) => ok(typeof v === 'boolean' && s, `${W}: ítem V/F mal format`)); break;
    case 'bins': t.items.forEach(([s, b]) => ok(t.bins[b] != null, `${W}: «${s}» a columna inexistent`)); ok(t.bins.every((_, i) => t.items.some(it => it[1] === i)), `${W}: columna buida`); break;
    case 'label': ok(FIGURES[t.plate], `${W}: làmina ${t.plate}`); t.parts.forEach(p => ok(FIGURES[t.plate]?.parts[p], `${W}: part ${p} no existeix a ${t.plate}`)); break;
    case 'region': ok(FIGURES[t.figure], `${W}: figura`); t.answer.forEach(a => ok(FIGURES[t.figure]?.parts[a]?.shape, `${W}: regió ${a}`)); break;
    case 'match': ok(new Set(t.pairs.map(p => p[1])).size === t.pairs.length, `${W}: definicions repetides`); break;
    case 'order': ok(new Set(t.items).size === t.items.length, `${W}: elements repetits`); break;
    case 'cloze': { const ans = [...t.text.matchAll(/\{([^}]+)\}/g)].map(m => m[1]); ok(ans.length >= 2, `${W}: pocs buits`); (t.bank || []).forEach(b => ok(!ans.includes(b), `${W}: el distractor «${b}» també és resposta`)); break; }
    case 'open': ok(t.concepts.length >= 3 && t.checklist.length >= 2 && t.model.length > 60, `${W}: oberta incompleta`); ok(conceptCoverage(t.model, t.concepts).cov >= 0.75, `${W}: la resposta model no cobreix els conceptes (${conceptCoverage(t.model, t.concepts).cov})`); break;
    case 'decide': ok(t.options.filter(o => o.v === 'best').length === 1, `${W}: ha de tenir una sola opció millor`); break;
    case 'multi': { const k = t.options.filter(o => o.ok).length; ok(k >= 1 && k <= 2 && t.options.length >= 4, `${W}: 1 o 2 correctes de 4+`); break; }
    default: ok(false, `${W}: motor desconegut`);
  }
}

const MAN = { ca: JSON.parse(readFileSync('assets/audio/ca/manifest.json', 'utf8')), es: JSON.parse(readFileSync('assets/audio/es/manifest.json', 'utf8')) };
const VIS = JSON.parse(readFileSync('assets/img/visemes/visemes.json', 'utf8'));
let totalVar = 0, p2var = 0, allCA = new Set();
for (lang of ['ca', 'es']) {
  const D = LANGS[lang];
  ({ CA, FIGURES, raOf } = D);
  const { CASES, FINAL_QUIZ, STATIONS, BOSS, GLOSSARY } = D;
  totalVar = 0; p2var = 0;
/* P1 */
ok(CASES.length === 8, `[${lang}] P1 ha de tenir 8 casos`);
const caP1 = new Set(['3f']);
for (const c of CASES) {
  const W = `[${lang}] cas ${c.id}`;
  ok(c.ra.length >= 3, `${W}: ha de tocar 3 RA o més`);
  ok(c.anamnesis.options.length === 6 && c.anamnesis.options.filter(o => o.key).length === 2 && c.anamnesis.options.filter(o => o.ok).length === 1 && c.anamnesis.pick === 3, `${W}: anamnesi amb 6 opcions (2 clau, 1 important) i fins a 3 preguntes`);
  ok(c.anamnesis.options.some(o => o.bad), `${W}: anamnesi sense opció inadequada`);
  c.steps.forEach((s, i) => { checkTask(s, `${W}.s${i}`); if (s.ca) caP1.add(s.ca); (s.items || []).forEach(it => Array.isArray(it) && it[3] && caP1.add(it[3])); });
  checkTask({ ...c.decide, engine: 'decide' }, `${W}.decide`);
  checkTask({ ...c.justify, engine: 'multi' }, `${W}.justify`);
  totalVar += c.steps.reduce((a, st, i) => a + (checkTask(st, `${W}.v${i}`) > 1 ? 1 : 0), 0);
  const rasInSteps = new Set(c.steps.flatMap(s => [raOf(s.ca), ...(s.items || []).filter(it => Array.isArray(it) && it[3]).map(it => raOf(it[3]))]));
  c.ra.forEach(r => ok(rasInSteps.has(r) || r === 'RA3', `${W}: declara ${r} però cap pas no l'avalua`));
  ok(c.scene && existsSync(`assets/img/${c.scene}.webp`) && c.voice, `${W}: escena i veu`);
  if (c.image) ok(existsSync(`assets/img/${c.image.src}.webp`), `${W}: imatge ${c.image.src}`);
  const audio = [...c.intro.map((_, i) => `intro${i}`), ...c.anamnesis.options.map((_, i) => `a${i}`), 'bye'];
  audio.forEach(k => { ok(existsSync(`assets/audio/${lang}/${c.id}-${k}.mp3`), `${W}: falta l'àudio ${lang} ${k}`); const f = MAN[lang].files[`${c.id}-${k}`]; ok(f && f.env.length > 5 && f.cues.length >= 1, `${W}: manifest ${lang} ${k}`); });
  ok(VIS[c.scene.replace('escena-', '')]?.a && VIS[c.scene.replace('escena-', '')]?.b, `${W}: visemes del pacient`);
  ['parla', 'escolta'].forEach(k => ok(existsSync(`assets/video/pacients/${c.scene.replace('escena-', '')}-${k}.mp4`), `${W}: clip de vídeo «${k}»`));
}
checkTask({ ...FINAL_QUIZ, engine: 'quiz' }, `[${lang}] repte final`);
['RA1', 'RA2', 'RA3', 'RA4'].forEach(r => ok([...caP1].some(ca => raOf(ca) === r), `P1 no avalua ${r}`));

/* P2 */
const caP2 = new Set();
for (const st of [...STATIONS, BOSS]) {
  st.tasks.forEach((t, i) => { checkTask(t, `[${lang}] ${st.id}.t${i}`); if (t.ca) caP2.add(t.ca); (t.items || []).forEach(q => q.ca && caP2.add(q.ca)); });
  ok(st.tasks.some(t => t.engine === 'open'), `${st.id}: sense pregunta oberta`);
  if (st.video) [st.video.src, ...(st.video.extra || []).map(e => e[0])].forEach(v => ['mp4', 'vtt'].forEach(ext => ok(existsSync(`assets/video/${v}.${ext}`), `${st.id}: falta ${v}.${ext}`)));
}
for (const st of [...STATIONS, BOSS]) st.tasks.forEach((t, i) => { if (checkTask(t, `${st.id}.var${i}`) > 1) p2var++; });
ok(totalVar >= 16, `P1: poques tasques amb variants per taula (${totalVar})`);
ok(p2var >= 20, `P2: poques tasques amb variants per taula (${p2var})`);
const engines = new Set(STATIONS.flatMap(s => s.tasks.map(t => t.engine)));
['label', 'bins', 'order', 'match', 'open', 'quiz', 'cloze', 'region', 'tf'].forEach(e => ok(engines.has(e), `P2 no fa servir el motor ${e}`));
allCA = new Set([...caP1, ...caP2]);
Object.keys(CA).forEach(k => ok(allCA.has(k), `cap ítem avalua el CA ${k}`));

/* figures */
for (const [k, F] of Object.entries(FIGURES)) Object.entries(F.parts).forEach(([id, p]) => ok(Array.isArray(p.at) && p.at.every(Number.isFinite), `figura ${k}.${id}: ancoratge`));

/* glossari */
ok(GLOSSARY.length >= 80, `[${lang}] glossari amb ${GLOSSARY.length} termes (< 80)`);

}

/* paritat entre idiomes: mateixa estructura, respostes i identificadors; textos traduïts */
function shape(x, path = '') {
  if (Array.isArray(x)) return `[${x.map((v, i) => shape(v, path + i)).join(',')}]`;
  if (x && typeof x === 'object') return `{${Object.keys(x).sort().map(k => `${k}:${k === 'concepts' ? x[k].length : shape(x[k], path + '.' + k)}`).join(',')}}`;
  return typeof x === 'string' ? 's' : JSON.stringify(x);
}
const keep = new Set(['id', 'engine', 'ca', 'kind', 'plate', 'figure', 'scene', 'voice', 'src', 'ra', 'icon', 'v', 'unlock']);
function ids(x) { // valors que no es tradueixen
  if (Array.isArray(x)) return x.map(ids);
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'concepts' ? v.length : keep.has(k) || k === 'parts' || k === 'answer' ? v : ids(v)]));
  return typeof x === 'string' ? 's' : x;
}
for (const key of ['CASES', 'FINAL_QUIZ', 'BOSS']) {
  ok(shape(LANGS.ca[key]) === shape(LANGS.es[key]), `paritat ${key}: l'estructura ca/es no coincideix`);
  ok(JSON.stringify(ids(LANGS.ca[key])) === JSON.stringify(ids(LANGS.es[key])), `paritat ${key}: identificadors o respostes diferents`);
}
LANGS.ca.STATIONS.forEach((st, i) => {
  const es = LANGS.es.STATIONS[i];
  const strip = o => ({ ...o, video: undefined });
  ok(shape(strip(st)) === shape(strip(es)), `paritat estació ${st.id}`);
  ok(JSON.stringify(ids(strip(st))) === JSON.stringify(ids(strip(es))), `paritat estació ${st.id}: identificadors o respostes`);
  ok(es.video.src.endsWith('-es'), `estació ${st.id}: vídeo en castellà`);
});
ok(LANGS.ca.GLOSSARY.length === LANGS.es.GLOSSARY.length, 'paritat del glossari');
ok(Object.keys(LANGS.ca.CA).join() === Object.keys(LANGS.es.CA).join(), 'paritat dels CA');
// el castellà no ha de quedar en català: textos amb marques catalanes inequívoques
const CAT = /(l·l|\b(amb|els|aquest|aquesta|també|perquè|però|només|doncs|això|seva|teva|Següent)\b)/;
const esText = JSON.stringify([LANGS.es.CASES, LANGS.es.STATIONS, LANGS.es.BOSS, LANGS.es.FINAL_QUIZ, LANGS.es.GLOSSARY, LANGS.es.RUBRIC, LANGS.es.PROPOSALS, LANGS.es.TIPS]);
const leftovers = [...esText.matchAll(new RegExp(CAT.source, 'g'))].map(m => esText.slice(Math.max(0, m.index - 30), m.index + 30));
ok(!leftovers.length, `textos en català dins data/es: ${leftovers.slice(0, 3).join(' | ')}`);
// interfície: cada L('ca', 'es') ha de tenir les dues versions diferents quan hi ha marques catalanes
for (const f of ['app', 'p1', 'p2', 'engines', 'report', 'ui', 'grading']) {
  const src = readFileSync(`js/${f}.js`, 'utf8');
  for (const m of src.matchAll(/L\((['"`])((?:\\.|(?!\1).)*?)\1,\s*(['"`])((?:\\.|(?!\3).)*?)\3\)/gs)) {
    ok(!CAT.test(m[4]), `js/${f}.js: el text castellà sembla català: «${m[4].slice(0, 60)}»`);
  }
}

/* lògica */
const { WEIGHTS, RUBRIC } = LANGS.ca;
ok(Math.abs(WEIGHTS.K + WEIGHTS.A + WEIGHTS.W - 1) < 1e-9, 'pesos de la nota');
ok(toGrade(1) === 10 && toGrade(0) === 1, 'escala 1–10');
ok(accuracy([{ r: 'hit' }, { r: 'miss' }, { r: 'hint' }]) === 1 / 2.5, 'fórmula d\'encert');
const perfect = grade([{ k: 'K', r: 'hit' }, { k: 'A', r: 'hit' }], [{ score: 1 }]);
ok(perfect.final === 10, 'tot correcte = 10');
ok(grade([{ k: 'K', r: 'miss' }], []).final === 1, 'tot incorrecte = 1');
ok(openScore(1, [1, 1, 1]) === 1 && openScore(0, [0, 0]) === 0 && openScore(0.5, [1, 0]) === 0.5, 'puntuació oberta');
ok(normalize("L'oïda, cèl·lula") === 'l oida cellula', 'normalització');
ok(JSON.stringify(groupShuffle([1, 2, 3, 4, 5], 'TAULA3', 'P1')) === JSON.stringify(groupShuffle([1, 2, 3, 4, 5], 'TAULA3', 'P1')), 'el codi de grup dona el mateix ordre');
ok(JSON.stringify(groupShuffle([1, 2, 3, 4, 5, 6, 7, 8], 'A', 'P1')) !== JSON.stringify(groupShuffle([1, 2, 3, 4, 5, 6, 7, 8], 'B', 'P1')), 'codis diferents, ordres diferents');
ok(rubric([], [], []).length === RUBRIC.length, 'rúbrica completa');
// coavaluació: una per interacció registrada; C7 = ½ interaccions + ½ coavaluacions fetes
const two = [{ t: 1, type: 'consult', with: 'Anna' }, { t: 2, type: 'help', with: 'Pau' }];
const full = { role: 'consult', name: 'Anna Puig', a: 0, b: 1, why: "M'ho ha explicat amb un dibuix." };
ok(coevalScore([], {}) === null && coevalScore(two, {}) === 0, 'sense coavaluacions, 0');
ok(coevalScore(two, { 1: full }) === 0.5 && coevalScore(two, { 1: full, 2: { ...full, role: 'help', why: '' } }) === 0.875, 'compleció i argumentació');
ok(coopLevel(two, {}).acc === 0.4 && coopLevel(two, {}).pending === 2 && coopLevel(two, { 1: full, 2: { ...full, role: 'help' } }).acc === 0.9, 'C7 amb coavaluacions');
ok(coopLevel(two, { 2: { ...full, role: 'consult' } }).consults === 2, 'el rol triat a la coavaluació preval');
ok(rubric([], [], two, { 1: full, 2: { ...full, role: 'help' } }).at(-1).acc === 0.9, 'la rúbrica fa servir les coavaluacions');
ok(accuracy([{ r: 'hit' }, { r: 'hint', free: 1 }]) === 1, 'mode NESE: pista sense penalització');
for (const l of ['ca', 'es']) ok(Object.keys(MAN[l].files).length >= 72 + 16, `manifest d'àudio ${l}`);
// fitxes: una il·lustració per targeta, en tots dos idiomes, i fitxers d'imatge presents
{ const { VIS_COUNT, fitxaVisual } = await import('../js/fitxavis.js');
  for (const l of ['ca', 'es']) for (const st of LANGS[l].STATIONS) {
    ok(VIS_COUNT[st.id] === st.fitxa.length, `[${l}] ${st.id}: ${st.fitxa.length} targetes i ${VIS_COUNT[st.id]} il·lustracions`);
    st.fitxa.forEach((_, i) => { const h = fitxaVisual(st.id, i); ok(h.includes('fvis'), `${st.id}.${i}: sense il·lustració`);
      for (const m of h.matchAll(/src="\.\/([^"]+)"/g)) ok(existsSync(m[1]), `${st.id}.${i}: falta ${m[1]}`); });
  } }

console.log(`${checks - fails}/${checks} comprovacions correctes (ca + es) · CA coberts: ${allCA.size}/${Object.keys(CA).length} · tasques amb variants per taula: P1 ${totalVar}, P2 ${p2var}`);
process.exit(fails ? 1 : 0);
