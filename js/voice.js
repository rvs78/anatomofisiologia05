// Veu dels pacients i de les càpsules: MP3 pregenerats amb IA (OpenRouter · google/gemini-3.8-flash-tts) en català i en
// castellà, tallats i alineats amb Whisper (tools/build_voices.py). El manifest de cada idioma porta, per a cada frase,
// la durada, l'envolupant d'energia (sincronia labial del pacient) i els subtítols amb temps.
// Si l'àudio està desactivat o el navegador el bloqueja, la frase «es diu» igualment (boca i subtítols amb el mateix
// temps), de manera que la seqüència no s'atura mai.
import { LANG } from './i18n.js';

const KEY = 'granrepas-veu';
let manifest = null, current = null, timer = null;

export async function init() {
  try { manifest = await (await fetch(`./assets/audio/${LANG}/manifest.json`, { cache: 'no-cache' })).json(); } catch { manifest = { files: {} }; }
}
export const enabled = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
export function toggle() { const on = !enabled(); try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* */ } if (!on) stop(); return on; }
export const has = id => !!manifest?.files?.[id];
export const info = id => manifest?.files?.[id] || null;

export function stop() {
  if (current) { current.pause(); current.removeAttribute('src'); current = null; }
  if (timer) { cancelAnimationFrame(timer); timer = null; }
}

/** Nivell d'obertura de la boca (0–9) en l'instant t (s) d'una frase. */
export function levelAt(id, t) {
  const e = info(id)?.env; if (!e) return 0;
  const i = Math.floor(t * 25);
  return i >= 0 && i < e.length ? +e[i] : 0;
}
/** Subtítol actiu en l'instant t: { i, text, from, to } o null. */
export function cueAt(id, t) {
  const c = info(id)?.cues || [];
  for (let i = 0; i < c.length; i++) if (t >= c[i][0] - 0.05 && t <= c[i][1] + 0.25) return { i, from: c[i][0], to: c[i][1], text: c[i][2] };
  return null;
}

/**
 * Diu la frase `id`. onFrame(t, level, cue) es crida a cada fotograma (boca i subtítols).
 * Resol amb true si s'ha sentit l'àudio, false si s'ha simulat (veu desactivada o bloquejada).
 * `fallbackMs` és la durada si la frase no té àudio.
 */
export function play(id, { onFrame, fallbackMs = 2500 } = {}) {
  stop();
  const d = info(id)?.d;
  const run = (getT, dur, audible, resolve) => {
    const tick = () => {
      const t = getT();
      onFrame?.(t, levelAt(id, t), cueAt(id, t));
      if (t >= dur) { timer = null; onFrame?.(dur, 0, null); resolve(audible); return; }
      timer = requestAnimationFrame(tick);
    };
    timer = requestAnimationFrame(tick);
  };
  return new Promise(resolve => {
    const simulate = () => { const t0 = performance.now(); run(() => (performance.now() - t0) / 1000, d || fallbackMs / 1000, false, resolve); };
    if (!enabled() || !has(id)) return simulate();
    const a = new Audio(`./assets/audio/${LANG}/${id}.mp3`);
    current = a;
    let started = false;
    a.onended = () => { if (current === a) current = null; };
    a.onerror = () => { if (!started) { current = null; simulate(); } };
    a.play().then(() => {
      started = true;
      run(() => (a.ended ? Math.max(a.currentTime, d || 0) : a.currentTime), d || a.duration || 3, true, ok => { if (current === a) current = null; resolve(ok); });
    }).catch(() => { if (current === a) current = null; simulate(); });
  });
}

/** Identificador estable d'una frase: el fan servir l'app i el generador de veus. */
export const lineId = (caseId, key) => `${caseId}-${key}`;
