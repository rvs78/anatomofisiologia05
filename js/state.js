// Estat de l'alumne (localStorage). Una clau per correu: diversos alumnes poden fer servir el mateix portàtil.
import { applyScore, hashStr } from './grading.js';
import { randomTaula } from './variants.js';

const ROOT = 'far-granrepas-v2';
let S = null;

const blank = (email, name) => ({
  v: 2, email, name, taula: randomTaula(), created: Date.now(),
  mode: null, view: { screen: 'home' },
  P1: { cases: {}, idx: 0, t0: null, t1: null, duo: null },
  P2: { st: {}, t0: null, t1: null },
  log: [],      // { m: 'P1'|'P2', id, ra, ca, k: 'K'|'A', r: 'hit'|'miss'|'hint', t, danger? }
  opens: [],    // { m, id, ra, ca, prompt, text, cov, self, score, t, partner? }
  peers: [],    // { m, t, item, with, what, helped, type: 'consult'|'help' }
  game: { points: 0, streak: 0, best: 0 },
  seen: {},
});

const key = email => `${ROOT}:${email}`;
export function load(email) {
  try { const raw = localStorage.getItem(key(email)); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
export function lastUser() { try { return localStorage.getItem(`${ROOT}:last`); } catch { return null; } }
export function start(email, name) {
  S = load(email) || blank(email, name);
  if (name) S.name = name;
  if (!S.taula) S.taula = randomTaula();
  try { localStorage.setItem(`${ROOT}:last`, email); } catch { /* sense emmagatzematge */ }
  save(); return S;
}
export const get = () => S;
export function save() { if (!S) return; S.savedAt = Date.now(); try { localStorage.setItem(key(S.email), JSON.stringify(S)); } catch { /* ple o bloquejat */ } }
export function logout() { try { localStorage.removeItem(`${ROOT}:last`); } catch { /* */ } S = null; }
export function resetMode(m) {
  if (!S) return;
  if (m === 'P1') S.P1 = blank().P1; else S.P2 = blank().P2;
  S.log = S.log.filter(e => e.m !== m); S.opens = S.opens.filter(o => o.m !== m);
  save();
}

/** Registra un esdeveniment puntuat. meta = { m, id, ra, ca, k }. Retorna el bonus de ratxa. */
export function record(meta, r, extra = {}) {
  const e = { m: S.mode, k: 'K', ...meta, r, t: Date.now(), ...extra };
  S.log.push(e);
  const bonus = e.free ? 0 : applyScore(S.game, r);
  save();
  return bonus;
}
export function recordOpen(o) {
  S.opens = S.opens.filter(x => !(x.m === o.m && x.id === o.id));
  S.opens.push({ ...o, t: Date.now() }); save();
}
export function addPeer(p) { S.peers.push({ m: S.mode, t: Date.now(), ...p }); save(); }

export const logOf = m => S.log.filter(e => e.m === m);
export const opensOf = m => S.opens.filter(o => o.m === m);
/** Coavaluacions de l'informe: una per interacció registrada (clau = hora de la consulta). */
export function setCoeval(m, key, v) { S.coevals ||= {}; (S.coevals[m] ||= {})[key] = { ...v, t: Date.now() }; save(); }
export const coevalOf = m => S.coevals?.[m] || {};
export const peersOf = m => S.peers.filter(p => !m || p.m === m);
/** Esborra les entrades d'un pas que es torna a començar (p. ex., en recarregar la pàgina a mig pas). */
export function purge(m, prefix) {
  S.log = S.log.filter(e => !(e.m === m && String(e.id || '').startsWith(prefix)));
  // la puntuació torna a la de l'inici del pas, perquè en reprendre'l no es dupliquin punts
  const k = `${m}:${prefix}`;
  if (S.snap?.k === k) S.game = { ...S.snap.game }; else S.snap = { k, game: { ...S.game } };
  save();
  try { window.dispatchEvent(new Event('granrepas:score')); } catch { /* sense finestra */ }
}
/* ---------------------------------------------------------------- partida en fitxer (per canviar de dispositiu) */
const FILE_APP = 'granrepas-partida';
const sign = json => hashStr(`GR·${json}·FAR1L`).toString(36);

/** Fitxer de partida de l'alumne actual: { app, v, exported, email, sig, state }. La signatura detecta fitxers editats a mà. */
export function exportFile() {
  if (!S) return null;
  save();
  const json = JSON.stringify(S);
  return { app: FILE_APP, v: 1, exported: Date.now(), email: S.email, sig: sign(json), state: json };
}

/** Comprova i desa al navegador una partida d'un fitxer. Retorna { ok, email, name, newerLocal } o { ok: false, why }. */
export function readFile(obj, { force = false } = {}) {
  if (!obj || obj.app !== FILE_APP || typeof obj.state !== 'string') return { ok: false, why: 'format' };
  if (sign(obj.state) !== obj.sig) return { ok: false, why: 'sig' };
  let st; try { st = JSON.parse(obj.state); } catch { return { ok: false, why: 'format' }; }
  if (st?.v !== 2 || !st.email || !Array.isArray(st.log) || !st.P1 || !st.P2 || !st.game) return { ok: false, why: 'format' };
  const local = load(st.email);
  if (!force && local && (local.savedAt || 0) > (st.savedAt || 0)) return { ok: false, why: 'newer', email: st.email, local: local.savedAt, file: st.savedAt };
  try { localStorage.setItem(key(st.email), obj.state); localStorage.setItem(`${ROOT}:last`, st.email); } catch { return { ok: false, why: 'storage' }; }
  return { ok: true, email: st.email, name: st.name };
}

/** Resum d'una partida desada (per a la pantalla d'entrada). */
export function summary(email) {
  const s = load(email); if (!s) return null;
  const p1 = Object.values(s.P1?.cases || {}).filter(c => c.done).length, p2 = Object.values(s.P2?.st || {}).filter(c => c.done).length;
  return { name: s.name, taula: s.taula, points: s.game?.points || 0, p1, p2, savedAt: s.savedAt || s.created };
}
