// Opcions d'accessibilitat i d'atenció a la diversitat (alumnat amb baixa visió o amb NESE).
// Es desen al navegador (no a l'estat de l'alumne) perquè valguin també a la pantalla d'entrada.
import { L, LANG } from './i18n.js';

const KEY = 'granrepas-a11y';
const DEF = { fs: 0, hc: false, space: false, calm: false, read: false, nese: false };
let O = { ...DEF };
try { O = { ...DEF, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* sense emmagatzematge */ }

export const get = () => O;
export const on = k => !!O[k];
export const nese = () => !!O.nese;
export const calm = () => !!O.calm;

function save() { try { localStorage.setItem(KEY, JSON.stringify(O)); } catch { /* */ } }

/** Aplica les opcions al document (atributs a <html> que llegeix styles.css). */
export function apply() {
  const h = document.documentElement;
  h.dataset.fs = String(O.fs || 0);
  h.classList.toggle('hc', !!O.hc);
  h.classList.toggle('spaced', !!O.space);
  h.classList.toggle('calm', !!O.calm);
  readButton();
}

export function set(k, v) { O[k] = v; save(); apply(); }

/** Etiquetes de les adaptacions actives (per a l'informe). */
export function activeLabels() {
  const out = [];
  if (O.fs) out.push(O.fs === 1 ? L('lletra gran', 'letra grande') : L('lletra molt gran', 'letra muy grande'));
  if (O.hc) out.push(L('contrast alt', 'contraste alto'));
  if (O.space) out.push(L('més espai entre lletres i línies', 'más espacio entre letras y líneas'));
  if (O.calm) out.push(L('sense animacions', 'sin animaciones'));
  if (O.read) out.push(L('lectura en veu alta', 'lectura en voz alta'));
  if (O.nese) out.push(L('mode NESE (pistes sense penalització, una opció menys)', 'modo NESE (pistas sin penalización, una opción menos)'));
  return out;
}

/* ---------------------------------------------------------------- lectura en veu alta (Web Speech) */
const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
export const canRead = () => !!synth && typeof SpeechSynthesisUtterance !== 'undefined';

function pickVoice(lang) {
  const vs = synth?.getVoices?.() || [];
  return vs.find(v => v.lang?.toLowerCase().startsWith(lang)) || null;
}

export function speak(text) {
  if (!canRead() || !text) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\s+/g, ' ').trim());
  const lang = LANG === 'es' ? 'es' : 'ca';
  u.lang = lang === 'es' ? 'es-ES' : 'ca-ES';
  const v = pickVoice(lang); if (v) u.voice = v;
  u.rate = 0.95;
  synth.speak(u);
}
export const stopReading = () => { try { synth?.cancel(); } catch { /* */ } };

/** Text de la tasca visible: selecció, o enunciat + opcions + retroacció. */
function taskText() {
  const sel = String(window.getSelection?.() || '').trim();
  if (sel) return sel;
  const root = document.querySelector('#task') || document.querySelector('#app');
  if (!root) return '';
  const vis = el => el.offsetParent !== null || el.getClientRects().length;
  const pick = s => [...root.querySelectorAll(s)].filter(vis).map(e => e.innerText.trim()).filter(Boolean);
  const prompt = pick('.prompt, h1, h2, h3').slice(0, 2);
  const opts = pick('.opt:not([disabled]), .pick, .chip:not(.used):not(.spare)');
  const fb = pick('.fb');
  return [...prompt, opts.length ? `${L('Opcions', 'Opciones')}: ${opts.join('. ')}` : '', ...fb].filter(Boolean).join('. ');
}

function readButton() {
  let b = document.getElementById('readbtn');
  if (!O.read || !canRead()) { b?.remove(); stopReading(); return; }
  if (!b) {
    b = document.createElement('button');
    b.id = 'readbtn'; b.className = 'readbtn no-print'; b.type = 'button';
    b.onclick = () => { if (synth.speaking) { stopReading(); return; } speak(taskText()); };
    document.body.append(b);
  }
  b.innerHTML = `<svg class="ic" aria-hidden="true"><use href="#i-voice"/></svg><span>${L('Llegeix', 'Lee')}</span>`;
  b.title = L('Llegeix en veu alta la tasca (o el text seleccionat). Torna a prémer per aturar.', 'Lee en voz alta la tarea (o el texto seleccionado). Vuelve a pulsar para parar.');
}

/* ---------------------------------------------------------------- panell */
export function panelHTML() {
  const sw = (k, t, d) => `<label class="a11yopt"><input type="checkbox" data-a="${k}"${O[k] ? ' checked' : ''}><span><b>${t}</b><small>${d}</small></span></label>`;
  const fs = [L('Normal', 'Normal'), L('Gran', 'Grande'), L('Molt gran', 'Muy grande')];
  return `<h2><svg class="ic" aria-hidden="true"><use href="#i-a11y"/></svg> ${L('Accessibilitat', 'Accesibilidad')}</h2>
  <p class="muted small">${L("Adapta l'activitat a com hi veus i a com treballes millor. Es desa en aquest navegador i surt a l'informe.", 'Adapta la actividad a cómo ves y a cómo trabajas mejor. Se guarda en este navegador y aparece en el informe.')}</p>
  <fieldset class="a11yfs"><legend><b>${L('Mida de la lletra', 'Tamaño de la letra')}</b></legend>
    <div class="seg" role="radiogroup">${fs.map((t, i) => `<button type="button" role="radio" data-fs="${i}" aria-checked="${(O.fs || 0) === i}" class="${(O.fs || 0) === i ? 'on' : ''}" style="font-size:${1 + i * .18}em">${t}</button>`).join('')}</div></fieldset>
  <h3 class="a11yh">${L('Visió', 'Visión')}</h3>
  ${sw('hc', L('Contrast alt', 'Contraste alto'), L('Text negre sobre blanc, vores gruixudes i focus groc ben visible.', 'Texto negro sobre blanco, bordes gruesos y foco amarillo bien visible.'))}
  ${sw('space', L('Més espai', 'Más espacio'), L('Més separació entre lletres, paraules i línies.', 'Más separación entre letras, palabras y líneas.'))}
  ${canRead() ? sw('read', L('Lectura en veu alta', 'Lectura en voz alta'), L('Apareix el botó «Llegeix»: llegeix la tasca i les opcions, o el text que seleccionis.', 'Aparece el botón «Lee»: lee la tarea y las opciones, o el texto que selecciones.')) : ''}
  ${sw('calm', L('Sense animacions', 'Sin animaciones'), L('Treu moviments i vídeos; el pacient es mostra en imatge fixa.', 'Quita movimientos y vídeos; el paciente se muestra en imagen fija.'))}
  <h3 class="a11yh">${L('Atenció a la diversitat (NESE)', 'Atención a la diversidad (NESE)')}</h3>
  ${sw('nese', L('Mode NESE', 'Modo NESE'), L("Les pistes no resten punts ni encert, i les preguntes de tria tenen una opció incorrecta menys. Activa'l només si el professor t'ho ha indicat.", 'Las pistas no restan puntos ni acierto, y las preguntas de elección tienen una opción incorrecta menos. Actívalo solo si el profesor te lo ha indicado.'))}
  <p class="small muted">${L('Els subtítols dels pacients sempre es veuen; el glossari és al menú.', 'Los subtítulos de los pacientes siempre se ven; el glosario está en el menú.')}</p>`;
}

/** Connecta els controls del panell (dins d'un modal). */
export function bindPanel(el, onChange) {
  el.querySelectorAll('[data-a]').forEach(i => i.onchange = () => { set(i.dataset.a, i.checked); onChange?.(i.dataset.a); });
  el.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => {
    set('fs', +b.dataset.fs);
    el.querySelectorAll('[data-fs]').forEach(x => { const s = x === b; x.classList.toggle('on', s); x.setAttribute('aria-checked', s); });
    onChange?.('fs');
  });
}

if (typeof document !== 'undefined') apply();
