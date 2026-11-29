// Idioma de l'aplicació (català o castellà). Es tria a la primera pantalla i es desa en aquest navegador.
// L(ca, es) retorna el text en l'idioma actiu. Les dades (casos, estacions, glossari…) tenen una versió per idioma a data/ca i data/es.
export const LANGS = ['ca', 'es'];
const KEY = 'granrepas-lang';

function read() {
  try {
    const q = new URLSearchParams(globalThis.location?.search || '').get('lang');
    if (LANGS.includes(q)) { localStorage.setItem(KEY, q); return q; }
    const s = globalThis.localStorage?.getItem(KEY);
    if (LANGS.includes(s)) return s;
  } catch { /* sense emmagatzematge (node, mode privat) */ }
  return null;
}
const chosen = read();
/** Idioma actiu ('ca' per defecte, també a node). */
export const LANG = chosen || 'ca';
/** Cert si l'alumne encara no ha triat idioma en aquest navegador. */
export const needsChoice = () => !chosen;
export const locale = () => (LANG === 'es' ? 'es-ES' : 'ca-ES');
export const L = (ca, es) => (LANG === 'es' && es != null ? es : ca);
/** Desa l'idioma i torna a carregar l'aplicació (les dades es carreguen en l'idioma nou; el progrés es conserva). */
export function setLang(l, reload = true) {
  try { localStorage.setItem(KEY, l); } catch { /* */ }
  if (reload) { const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.toString()); }
}
if (globalThis.document) {
  document.documentElement.lang = LANG;
  if (LANG === 'es') {
    document.title = 'Gran Repaso · RA1–RA4 · Anatomofisiología FAR 1L';
    addEventListener('DOMContentLoaded', () => { const b = document.getElementById('brandname'); if (b) b.textContent = 'Gran Repaso'; });
    const b = document.getElementById('brandname'); if (b) b.textContent = 'Gran Repaso';
  }
}
