// Càlculs purs de puntuació, nota, rúbrica i domini (spec §4). Sense DOM: es prova a tests/check.mjs.
import { L } from './i18n.js';
import { WEIGHTS, RUBRIC, levelFor, raOf } from '../data/curriculum.js';

export const SCORE = { hit: 10, miss: -3, hint: -5, streakEvery: 3, streakBonus: 15 };

export function normalize(text) {
  return String(text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/l·l|l\.l/g, 'll').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

export function hashStr(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export function seeded(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function shuffle(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Barreja estable per a un codi de grup: els companys amb el mateix codi veuen el mateix ordre. */
export const groupShuffle = (list, group, salt) => shuffle(list, seeded(hashStr(`${group}|${salt}`)));

/** Aplica un esdeveniment de joc ('hit' | 'miss' | 'hint') a game = { points, streak, best }. Retorna el bonus. */
export function applyScore(game, kind) {
  let bonus = 0;
  if (kind === 'hit') {
    game.points += SCORE.hit; game.streak += 1; game.best = Math.max(game.best || 0, game.streak);
    if (game.streak % SCORE.streakEvery === 0) { game.points += SCORE.streakBonus; bonus = SCORE.streakBonus; }
  } else if (kind === 'miss') { game.points += SCORE.miss; game.streak = 0; }
  else if (kind === 'hint') { game.points += SCORE.hint; game.streak = 0; }
  game.points = Math.max(0, game.points);
  return bonus;
}

/** Encert d'un conjunt d'entrades del registre: ok ÷ (ok + err + ½ pistes). */
export function accuracy(entries) {
  let ok = 0, err = 0, hints = 0;
  for (const e of entries) { if (e.r === 'hit') ok++; else if (e.r === 'miss') err++; else if (e.r === 'hint' && !e.free) hints++; }
  const den = ok + err + hints / 2;
  return den ? ok / den : null;
}

/** Puntuació d'una resposta oberta: ½ cobertura de conceptes + ½ autoavaluació (sí 1 · en part 0,5 · no 0). */
export function conceptCoverage(text, concepts) {
  const n = ' ' + normalize(text) + ' ';
  const found = concepts.map(group => group.some(w => n.includes(normalize(w))));
  return { found, cov: concepts.length ? found.filter(Boolean).length / concepts.length : 0 };
}
export function openScore(cov, self) {
  const s = self.length ? self.reduce((a, v) => a + v, 0) / self.length : 0;
  return Math.round((0.5 * cov + 0.5 * s) * 100) / 100;
}

export const round1 = n => Math.round(n * 10) / 10;
export const toGrade = acc => round1(1 + 9 * Math.min(1, Math.max(0, acc ?? 0)));

/** Nota d'una proposta a partir del seu registre i de les respostes obertes. */
export function grade(log, opens, w = WEIGHTS) {
  const K = accuracy(log.filter(e => e.k === 'K')), A = accuracy(log.filter(e => e.k === 'A'));
  const W = opens.length ? opens.reduce((a, o) => a + (o.score || 0), 0) / opens.length : null;
  const parts = [['K', K], ['A', A], ['W', W]].filter(([, v]) => v != null);
  const wsum = parts.reduce((a, [k]) => a + w[k], 0);
  const acc = wsum ? parts.reduce((a, [k, v]) => a + w[k] * v, 0) / wsum : null;
  return { K, A, W, acc, final: acc == null ? null : toGrade(acc) };
}

export const qualif = g => g == null ? '—' : g < 5 ? L('Insuficient', 'Insuficiente') : g < 6 ? L('Suficient', 'Suficiente') : g < 7 ? L('Bé', 'Bien') : g < 9 ? L('Notable', 'Notable') : L('Excel·lent', 'Sobresaliente');

export function byRA(log) {
  const out = {};
  for (const ra of ['RA1', 'RA2', 'RA3', 'RA4']) out[ra] = accuracy(log.filter(e => e.ra === ra && e.k === 'K'));
  return out;
}
export function byCA(log) {
  const out = {};
  for (const e of log) if (e.ca) (out[e.ca] ||= []).push(e);
  return Object.fromEntries(Object.entries(out).map(([ca, es]) => [ca, { acc: accuracy(es), n: es.filter(e => e.r !== 'hint').length, ra: raOf(ca) }]));
}

/** Escala de la coavaluació: Sempre / Sovint / Poc / Mai. */
export const COEVAL_SCALE = [1, 0.75, 0.4, 0];

/** Coavaluació desada vàlida: només compta si hi ha hagut alguna consulta a un company. */
export function coevalScore(peers, ce) {
  if (!ce || !peers.some(p => p.type === 'consult')) return null;
  const v = [ce.a, ce.b].filter(x => x != null && COEVAL_SCALE[x] != null).map(x => COEVAL_SCALE[x]);
  return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
}

/** C7 · Cooperació: base per consultes/ajudes; si hi ha coavaluació, meitat base i meitat coavaluació. */
export function coopLevel(peers, ce) {
  const c = peers.filter(p => p.type === 'consult').length, h = peers.filter(p => p.type === 'help').length;
  const base = (c >= 2 && h >= 1) || c + h >= 4 ? 0.95 : c + h >= 2 ? 0.8 : c + h === 1 ? 0.6 : null;
  const co = coevalScore(peers, ce);
  const acc = co == null ? base : 0.5 * base + 0.5 * co;
  return { consults: c, helps: h, base, coeval: co, acc };
}

/** Rúbrica C1–C7 amb percentatge i nivell. */
export function rubric(log, opens, peers, ce) {
  const ra = byRA(log), g = grade(log, opens), coop = coopLevel(peers, ce);
  return RUBRIC.map(c => {
    const acc = c.src.startsWith('RA') ? ra[c.src] : c.src === 'A' ? g.A : c.src === 'W' ? g.W : coop.acc;
    const lv = levelFor(acc);
    return { ...c, acc, level: lv?.id || null, levelName: lv?.name || 'Sense evidències', text: lv ? c.desc[lv.id] : '' };
  });
}

export function formatTime(ms) {
  if (!ms || ms < 0) return '0:00';
  const s = Math.round(ms / 1000), m = Math.floor(s / 60);
  return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min` : `${m}:${String(s % 60).padStart(2, '0')}`;
}
