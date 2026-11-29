// Veu dels pacients i de les càpsules: MP3 pregenerats amb Piper (tools/gen_voices.py) + subtítols sempre visibles.
// Si un àudio no hi és o el navegador el bloqueja, el text continua i la seqüència no s'atura.
const KEY = 'granrepas-veu';
let manifest = null, current = null;

export async function init() {
  try { manifest = await (await fetch('./assets/audio/manifest.json', { cache: 'no-cache' })).json(); } catch { manifest = { files: {} }; }
}
export const enabled = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
export function toggle() { const on = !enabled(); try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* */ } if (!on) stop(); return on; }
export const has = id => !!manifest?.files?.[id];
export function stop() { if (current) { current.pause(); current.src = ''; current = null; } }

/** Reprodueix l'àudio `id`. Resol quan acaba (o de seguida si no hi ha àudio). */
export function play(id, { onStart } = {}) {
  stop();
  onStart?.();
  if (!enabled() || !has(id)) return Promise.resolve(false);
  return new Promise(resolve => {
    const a = new Audio(`./assets/audio/${id}.mp3`);
    current = a;
    const done = ok => { if (current === a) current = null; resolve(ok); };
    a.onended = () => done(true); a.onerror = () => done(false);
    a.play().catch(() => done(false));
  });
}

/** Identificador estable d'una frase: el fan servir l'app i el generador de veus. */
export const lineId = (caseId, key) => `${caseId}-${key}`;
