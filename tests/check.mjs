// Comprovacions de dades i de lògica (node tests/check.mjs). Surt amb codi 1 si alguna falla.
import { readFileSync, existsSync } from 'node:fs';
import { CASES, FINAL_DUO } from '../data/cases.js';
import { STATIONS, BOSS } from '../data/stations.js';
import { CA, RUBRIC, WEIGHTS, raOf } from '../data/curriculum.js';
import { GLOSSARY } from '../data/glossary.js';
import { grade, accuracy, conceptCoverage, openScore, groupShuffle, rubric, toGrade, normalize } from '../js/grading.js';

// drawings.js importa dades pures: es pot carregar a node
const { FIGURES } = await import('../data/drawings.js');

let fails = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { fails++; console.error('✗', msg); } };

function checkTask(t, where) {
  const W = `${where} [${t.engine}]`;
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
    default: ok(false, `${W}: motor desconegut`);
  }
}

/* P1 */
ok(CASES.length === 8, 'P1 ha de tenir 8 casos');
const caP1 = new Set(['3f']);
for (const c of CASES) {
  const W = `cas ${c.id}`;
  ok(c.ra.length >= 3, `${W}: ha de tocar 3 RA o més`);
  ok(c.anamnesis.options.length === 6 && c.anamnesis.options.filter(o => o.key).length === 2, `${W}: anamnesi amb 6 opcions i 2 clau`);
  ok(c.anamnesis.options.some(o => o.bad), `${W}: anamnesi sense opció inadequada`);
  c.steps.forEach((s, i) => { checkTask(s, `${W}.s${i}`); if (s.ca) caP1.add(s.ca); (s.items || []).forEach(it => Array.isArray(it) && it[3] && caP1.add(it[3])); });
  checkTask({ ...c.decide, engine: 'decide' }, `${W}.decide`);
  checkTask({ ...c.open, engine: 'open' }, `${W}.open`);
  const rasInSteps = new Set(c.steps.flatMap(s => [raOf(s.ca), ...(s.items || []).filter(it => Array.isArray(it) && it[3]).map(it => raOf(it[3]))]));
  c.ra.forEach(r => ok(rasInSteps.has(r) || r === 'RA3', `${W}: declara ${r} però cap pas no l'avalua`));
  ok(c.look && c.voice, `${W}: aspecte i veu`);
  if (c.image) ok(existsSync(`assets/img/${c.image.src}.webp`), `${W}: imatge ${c.image.src}`);
  const audio = [...c.intro.map((_, i) => `intro${i}`), ...c.anamnesis.options.map((_, i) => `a${i}`), 'bye'];
  audio.forEach(k => ok(existsSync(`assets/audio/${c.id}-${k}.mp3`), `${W}: falta l'àudio ${k}`));
}
checkTask({ ...FINAL_DUO, engine: 'open' }, 'repte en parella');
['RA1', 'RA2', 'RA3', 'RA4'].forEach(r => ok([...caP1].some(ca => raOf(ca) === r), `P1 no avalua ${r}`));

/* P2 */
const caP2 = new Set();
for (const st of [...STATIONS, BOSS]) {
  st.tasks.forEach((t, i) => { checkTask(t, `${st.id}.t${i}`); if (t.ca) caP2.add(t.ca); (t.items || []).forEach(q => q.ca && caP2.add(q.ca)); });
  ok(st.tasks.some(t => t.engine === 'open'), `${st.id}: sense pregunta oberta`);
  if (st.video) [st.video.src, ...(st.video.extra || []).map(e => e[0])].forEach(v => ['mp4', 'vtt'].forEach(ext => ok(existsSync(`assets/video/${v}.${ext}`), `${st.id}: falta ${v}.${ext}`)));
}
const engines = new Set(STATIONS.flatMap(s => s.tasks.map(t => t.engine)));
['label', 'bins', 'order', 'match', 'open', 'quiz', 'cloze', 'region', 'tf'].forEach(e => ok(engines.has(e), `P2 no fa servir el motor ${e}`));
const allCA = new Set([...caP1, ...caP2]);
Object.keys(CA).forEach(k => ok(allCA.has(k), `cap ítem avalua el CA ${k}`));

/* figures */
for (const [k, F] of Object.entries(FIGURES)) Object.entries(F.parts).forEach(([id, p]) => ok(Array.isArray(p.at) && p.at.every(Number.isFinite), `figura ${k}.${id}: ancoratge`));

/* glossari */
ok(GLOSSARY.length >= 80, `glossari amb ${GLOSSARY.length} termes (< 80)`);

/* lògica */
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
const man = JSON.parse(readFileSync('assets/audio/manifest.json', 'utf8'));
ok(Object.keys(man.files).length >= 72, 'manifest d\'àudio');

console.log(`${checks - fails}/${checks} comprovacions correctes · CA coberts: ${allCA.size}/${Object.keys(CA).length}`);
process.exit(fails ? 1 : 0);
