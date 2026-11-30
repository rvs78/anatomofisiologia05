// Gran Repàs · entrada, panell d'inici, eines comunes (instruccions, glossari, rúbrica, estadístiques, consulta entre iguals)
// i encaminador cap a P1 (Farmàcia de guàrdia), P2 (Expedició pel cos) i l'informe.
import * as A11y from './a11y.js';
import { AUTHOR, authorLine } from './author.js';
import { L, LANG, setLang, needsChoice, locale } from './i18n.js';
import * as St from './state.js';
import * as voice from './voice.js';
import * as fx from './fx.js';
import { $, $$, esc, ic, modal, toast, raPill, pct } from './ui.js';
import { PROPOSALS, TIPS, RA, CA, RUBRIC, LEVELS } from '../data/curriculum.js';
import { GLOSSARY } from '../data/glossary.js';
import { CASES } from '../data/cases.js';
import { STATIONS } from '../data/stations.js';
import { byRA, byCA, grade, formatTime, hashStr, seeded } from './grading.js';
import * as P1 from './p1.js';
import * as P2 from './p2.js';
import * as Report from './report.js';

export const PASSWORD = 'alumnesfar';
export const EMAIL_RE = /^[^@\s]+@isvh\.cat$/i;
const app = $('#app');
let hintFn = null, currentItem = null;

/* ================================================================ API compartida amb p1/p2/report */
export const api = {
  get S() { return St.get(); },
  save: St.save, go, header, setItem: (id, label) => { currentItem = { id, label }; },
  makeCtx, progress, hintButton,
};

function go(view) { const S = St.get(); S.view = view; if (view.mode) S.mode = view.mode; St.save(); render(); window.scrollTo(0, 0); }

function render() {
  voice.stop(); hintFn = null; currentItem = null; P1.cleanup(); P2.cleanup?.();
  const S = St.get();
  if (!S) return login();
  const v = S.view || { screen: 'home' };
  document.body.dataset.screen = v.screen;
  header();
  if (v.screen === 'p1') { S.mode = 'P1'; return P1.render(app, api); }
  if (v.screen === 'p2') { S.mode = 'P2'; return P2.render(app, api); }
  if (v.screen === 'report') { S.mode = v.mode; return Report.render(app, api, v.mode); }
  return home();
}

/* ================================================================ capçalera */
function header() {
  const S = St.get(), tools = $('#tools'), score = $('#score'), crumb = $('#crumb');
  if (!S) { tools.innerHTML = ''; score.innerHTML = ''; crumb.textContent = 'RA1 · RA2 · RA3 · RA4'; saveBar(); return; }
  const v = S.view || {};
  crumb.textContent = v.screen === 'p1' ? PROPOSALS.P1.name : v.screen === 'p2' ? PROPOSALS.P2.name : v.screen === 'report' ? L('Informe', 'Informe') : 'RA1 · RA2 · RA3 · RA4';
  tools.innerHTML = `
    <button class="tbtn menu" data-t="menu" aria-expanded="false" aria-controls="tools">${ic('list')}<span>${L("Menú", "Menú")}</span></button>
    ${v.screen !== 'home' ? `<button class="tbtn" data-t="home">${ic('back')}<span>${L("Inici", "Inicio")}</span></button>` : ''}
    <button class="tbtn peer" data-t="peer">${ic('users')}<span>${L("Consulta un company", "Consulta a un compañero")}</span></button>
    <button class="tbtn" data-t="gloss">${ic('book')}<span>${L("Glossari", "Glosario")}</span></button>
    <button class="tbtn" data-t="stats">${ic('chart')}<span>${L("Estadístiques", "Estadísticas")}</span></button>
    <button class="tbtn" data-t="rubric">${ic('list')}<span>${L("Rúbrica", "Rúbrica")}</span></button>
    <button class="tbtn" data-t="help">${ic('help')}<span>${L("Instruccions", "Instrucciones")}</span></button>
    <button class="tbtn icon langb" data-t="lang" lang="${LANG === 'es' ? 'ca' : 'es'}" title="${L('Cambiar a español', 'Canviar a català')}" aria-label="${L('Cambiar a español', 'Canviar a català')}"><b>${L('ES', 'CA')}</b></button>
    <button class="tbtn icon" data-t="a11y" title="${L('Accessibilitat', 'Accesibilidad')}" aria-label="${L('Accessibilitat', 'Accesibilidad')}">${ic('a11y')}</button>
    <button class="tbtn icon" data-t="voice" aria-pressed="${voice.enabled()}" title="${L('Veu dels pacients', 'Voz de los pacientes')}" aria-label="${L('Veu dels pacients', 'Voz de los pacientes')}">${ic(voice.enabled() ? 'voice' : 'mute')}</button>
    <button class="tbtn icon" data-t="sound" aria-pressed="${fx.sound.enabled()}" title="${L('Efectes de so', 'Efectos de sonido')}" aria-label="${L('Efectes de so', 'Efectos de sonido')}">${ic(fx.sound.enabled() ? 'sound' : 'mute')}</button>
    <button class="tbtn icon" data-t="exit" title="${L('Surt', 'Salir')}" aria-label="${L('Surt', 'Salir')}">${ic('exit')}</button>`;
  $$('.tbtn', tools).forEach(b => b.onclick = () => ({
    menu: () => { const o = tools.classList.toggle('open'); b.setAttribute('aria-expanded', o); },
    home: () => go({ screen: 'home' }), lang: () => setLang(LANG === 'es' ? 'ca' : 'es'), peer: peerModal, gloss: glossaryModal, stats: statsModal, rubric: rubricModal, help: () => instructions(true),
    a11y: a11yModal, voice: () => { voice.toggle(); header(); }, sound: () => { fx.sound.toggle?.() ?? toggleSound(); header(); },
    exit: () => { if (confirm(L('Vols sortir? El progrés queda desat en aquest ordinador.', '¿Quieres salir? El progreso queda guardado en este ordenador.'))) { St.logout(); render(); } },
  })[b.dataset.t]());
  $$('.tbtn:not(.menu)', tools).forEach(b => b.addEventListener('click', () => tools.classList.remove('open')));
  updateScore();
}
/* ================================================================ barra inferior: desa el progrés */
const hhmm = t => new Date(t).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
function saveBar() {
  const bar = $('#savebar'), S = St.get();
  if (!bar) return;
  if (!S) { bar.hidden = true; document.body.classList.remove('has-savebar'); return; }
  bar.hidden = false; document.body.classList.add('has-savebar');
  bar.innerHTML = `<button class="btn small" data-save>${ic('check')} ${L('Desa el progrés', 'Guardar el progreso')}</button>
    <button class="btn ghost small" data-export title="${L('Per continuar en un altre ordinador o mòbil', 'Para continuar en otro ordenador o móvil')}">${ic('pdf')} ${L('Descarrega la partida', 'Descargar la partida')}</button>
    <p class="small"><b>${L('Desat a les', 'Guardado a las')} ${hhmm(S.savedAt || Date.now())}</b> · ${S.game.points} ${L('punts', 'puntos')} · ${L('taula', 'mesa')} ${S.taula}<span class="savehint"> · ${L('En aquest navegador, entra amb el mateix correu. En un altre dispositiu, descarrega la partida i carrega-la a la pantalla d\'entrada.', 'En este navegador, entra con el mismo correo. En otro dispositivo, descarga la partida y cárgala en la pantalla de entrada.')}</span></p>`;
  $('[data-export]', bar).onclick = exportGame;
  $('[data-save]', bar).onclick = () => {
    St.save();
    const ok = (() => { try { return !!localStorage.getItem(`far-granrepas-v2:${S.email}`); } catch { return false; } })();
    saveBar();
    toast(ok ? `${ic('check')} ${L('Progrés desat en aquest navegador: partida, punts i respostes. Pots tancar i continuar més tard; si deixes una tasca a mitges, en tornar la començaràs de nou.', 'Progreso guardado en este navegador: partida, puntos y respuestas. Puedes cerrar y continuar más tarde; si dejas una tarea a medias, al volver la empezarás de nuevo.')}`
      : L("No s'ha pogut desar: el navegador no deixa guardar dades (mode privat?).", 'No se ha podido guardar: el navegador no deja guardar datos (¿modo privado?).'), ok ? 'ok' : 'ko', 3600);
    fx.sound.play(ok ? 'bonus' : 'miss');
  };
}
/* ================================================================ partida en fitxer (canvi de dispositiu, sense servidor) */
function exportGame() {
  const f = St.exportFile(); if (!f) return;
  const d = new Date(), stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`;
  const name = `${L('GranRepas', 'GranRepaso')}_${f.email.split('@')[0]}_${stamp}.granrepas.json`;
  const blob = new Blob([JSON.stringify(f)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  toast(`${ic('check')} ${L(`Partida descarregada (${name}). Guarda-la al teu Drive o envia-te-la per correu i, a l'altre dispositiu, prem «Carrega una partida» a la pantalla d'entrada.`, `Partida descargada (${name}). Guárdala en tu Drive o envíatela por correo y, en el otro dispositivo, pulsa «Cargar una partida» en la pantalla de entrada.`)}`, 'ok', 6000);
}
function importGame(onDone) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => {
    const file = inp.files?.[0]; if (!file) return;
    let obj; try { obj = JSON.parse(await file.text()); } catch { obj = null; }
    let r = St.readFile(obj);
    if (!r.ok && r.why === 'newer' && confirm(L(`En aquest navegador ja hi ha una partida de ${r.email} més recent que la del fitxer. Vols substituir-la per la del fitxer?`, `En este navegador ya hay una partida de ${r.email} más reciente que la del archivo. ¿Quieres sustituirla por la del archivo?`))) r = St.readFile(obj, { force: true });
    if (!r.ok) {
      if (r.why !== 'newer') toast(r.why === 'sig' ? L("El fitxer s'ha modificat i no es pot carregar.", 'El archivo se ha modificado y no se puede cargar.') : r.why === 'storage' ? L('El navegador no deixa guardar dades (mode privat?).', 'El navegador no deja guardar datos (¿modo privado?).') : L("Aquest fitxer no és una partida del Gran Repàs.", 'Este archivo no es una partida del Gran Repaso.'), 'ko', 4000);
      return;
    }
    toast(`${ic('check')} ${L(`Partida de ${r.email} carregada. Escriu la contrasenya de classe i entra.`, `Partida de ${r.email} cargada. Escribe la contraseña de clase y entra.`)}`, 'ok', 4500);
    onDone?.(r);
  };
  inp.click();
}
function toggleSound() { try { localStorage.setItem('vq-sound', fx.sound.enabled() ? 'off' : 'on'); } catch { /* */ } }
window.addEventListener('granrepas:score', () => updateScore());
function updateScore() {
  const S = St.get(); if (!S) return;
  saveBar();
  $('#score').innerHTML = `<button class="taulab" title="${L('La teva taula', 'Tu mesa')}" onclick="window.__taula?.()">${L('Taula', 'Mesa')} <b>${S.taula}</b></button><span class="pts" title="${L('Punts', 'Puntos')}">${ic('star')} <b>${S.game.points}</b></span><span class="streak ${S.game.streak >= 3 ? 'hot' : ''}" title="${L('Ratxa', 'Racha')}">×${S.game.streak}</span>`;
}

/* ================================================================ context per als motors */
function makeCtx(base, { onDone, rnd } = {}) {
  const S = St.get();
  const R = rnd || seeded(hashStr(`taula${S.taula}|${base.uid || ''}`));
  return {
    rnd: R,
    hit(meta, el) { const bonus = St.record({ m: S.mode, ...meta }, 'hit'); fx.sound.play(bonus ? 'bonus' : 'hit'); if (el) fx.burst(el, bonus ? `+${10 + bonus}` : '+10', 'gain'); updateScore(); },
    miss(meta, el, extra) { St.record({ m: S.mode, ...meta }, 'miss', extra || {}); fx.sound.play('miss'); if (el) fx.burst(el, '−3', 'loss'); updateScore(); },
    setHint(fn) { hintFn = fn; const b = $('[data-hint]'); if (b) b.hidden = !fn; },
    saveOpen(o) { St.recordOpen({ m: S.mode, ...o }); },
    previousOpen(id) { return S.opens.find(o => o.m === S.mode && o.id === id); },
    saveDecision(id, v, t) { (S.decisions ||= {})[`${S.mode}:${id}`] = { v, t }; St.save(); },
    done() { onDone?.(); },
  };
}
function hintButton() {
  return A11y.nese()
    ? `<button class="btn ghost small" data-hint hidden title="${L('Mode NESE: les pistes no resten', 'Modo NESE: las pistas no restan')}">${ic('bulb')} ${L('Pista', 'Pista')}</button>`
    : `<button class="btn ghost small" data-hint hidden title="${L('Cada pista resta 5 punts', 'Cada pista resta 5 puntos')}">${ic('bulb')} ${L('Pista', 'Pista')} <small>−5</small></button>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-hint]'); if (!b || !hintFn) return;
  const S = St.get();
  const msg = hintFn();
  if (!msg) { toast(L('No queden pistes per a aquesta tasca.', 'No quedan pistas para esta tarea.'), 'info'); return; }
  St.record({ m: S.mode, id: currentItem?.id || 'pista', k: 'K', ra: currentItem?.ra, ca: currentItem?.ca, ...(A11y.nese() ? { free: 1 } : {}) }, 'hint');
  fx.sound.play('hint'); updateScore(); toast(`${ic('bulb')} ${esc(msg)}`, 'hint', 3000);
});

/** Barra de progrés de passos. */
function progress(labels, at) {
  return `<ol class="steps" aria-label="${L('Passos', 'Pasos')}">${labels.map((l, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}" ${i === at ? 'aria-current="step"' : ''}><span>${i < at ? ic('check') : i + 1}</span><em>${esc(l)}</em></li>`).join('')}</ol>`;
}

/* ================================================================ entrada */
function login() {
  document.body.dataset.screen = 'login'; header();
  app.innerHTML = `
  <section class="login">
    <div class="loginart">
      <img src="./assets/img/portada-granrepas.webp" alt="" onerror="this.src='./assets/img/portada.webp'">
      <div class="logintitle"><span class="kicker">MP0061 · FAR 1L · ${L('2 hores', '2 horas')}</span><h1>${L('Gran Repàs', 'Gran Repaso')}</h1><p>${L('De la cèl·lula als sentits: repassa els quatre RA del primer trimestre fent de tècnic de farmàcia.', 'De la célula a los sentidos: repasa los cuatro RA del primer trimestre haciendo de técnico de farmacia.')}</p>
        <div class="rarow">${Object.keys(RA).map(raPill).join('')}</div></div>
    </div>
    <form id="login" class="card" novalidate>
      <h2>${L('Entra', 'Entra')}</h2>
      <label class="field">${L('Nom i cognoms', 'Nombre y apellidos')}<input name="name" autocomplete="name" required></label>
      <label class="field">${L('Correu del centre', 'Correo del centro')}<input name="email" type="email" autocomplete="email" placeholder="nom.cognom@isvh.cat" required></label>
      <label class="field">${L('Contrasenya de classe', 'Contraseña de clase')}<input name="password" type="password" autocomplete="current-password" required></label>
      <div class="fb ok" id="resume" hidden></div>
      <div class="fb ko" id="fb" hidden></div>
      <button type="button" class="btn ghost small loadgame" data-import>${ic('upload')} ${L('Carrega una partida (des d\'un altre dispositiu)', 'Cargar una partida (desde otro dispositivo)')}</button>
      <div class="row between tight"><button type="button" class="linkbtn" data-lang>${ic('chat')} ${L('Canvia a español', 'Cambiar a català')}</button><button type="button" class="linkbtn" data-a11y>${ic('a11y')} ${L('Accessibilitat', 'Accesibilidad')}</button></div>
      <button class="btn big" type="submit">${ic('arrow')} ${L('Comença', 'Empieza')}</button>
      <p class="muted small">${L('El progrés es desa en aquest navegador. En entrar et tocarà una <b>taula del 1 al 6</b>: els companys amb el mateix número tenen els mateixos exercicis.', 'El progreso se guarda en este navegador. Al entrar te tocará una <b>mesa del 1 al 6</b>: los compañeros con el mismo número tienen los mismos ejercicios.')}</p>
      ${authorLine()}
    </form>
  </section>`;
  const last = St.lastUser(); if (last) $('[name=email]').value = last;
  const resume = () => {
    const sm = St.summary(String($('[name=email]').value).trim().toLowerCase()), box = $('#resume');
    box.hidden = !sm;
    if (sm?.name && !$('[name=name]').value.trim()) $('[name=name]').value = sm.name;
    if (sm) box.innerHTML = `${ic('check')} <span>${L('Hi ha una partida desada', 'Hay una partida guardada')} (${L('taula', 'mesa')} ${sm.taula} · ${sm.points} ${L('punts', 'puntos')} · ${L('Farmàcia', 'Farmacia')} ${sm.p1}/8 · ${L('Expedició', 'Expedición')} ${sm.p2}/5 · ${new Date(sm.savedAt).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}). ${L('En entrar, continuaràs on ho vas deixar.', 'Al entrar, continuarás donde lo dejaste.')}</span>`;
  };
  $('[name=email]').addEventListener('input', resume); resume();
  $('[data-lang]').onclick = () => setLang(LANG === 'es' ? 'ca' : 'es');
  $('[data-a11y]').onclick = a11yModal;
  $('[data-import]').onclick = () => importGame(r => { $('[name=email]').value = r.email; if (r.name) $('[name=name]').value = r.name; resume(); $('[name=password]').focus(); });
  $('#login').onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target), fail = m => { const fb = $('#fb'); fb.hidden = false; fb.innerHTML = `${ic('x')}<span>${m}</span>`; fx.shake($('#login')); fx.sound.play('miss'); };
    const email = String(f.get('email')).trim().toLowerCase(), name = String(f.get('name')).trim();
    if (!name) return fail(L('Escriu el teu nom i cognoms.', 'Escribe tu nombre y apellidos.'));
    if (!EMAIL_RE.test(email)) return fail(L('Fes servir el correu del centre (@isvh.cat).', 'Usa el correo del centro (@isvh.cat).'));
    if (f.get('password') !== PASSWORD) return fail(L('La contrasenya no és correcta. Demana-la al professor.', 'La contraseña no es correcta. Pídesela al profesor.'));
    St.start(email, name); fx.sound.play('level');
    render();
    if (!St.get().seen.instructions) instructions();
  };
}

/* ================================================================ panell d'inici */
function home() {
  const S = St.get();
  const p1done = CASES.filter(c => S.P1.cases[c.id]?.done).length, p2done = STATIONS.filter(s => S.P2.st[s.id]?.done).length + (S.P2.st.boss?.done ? 1 : 0);
  const g1 = grade(St.logOf('P1'), St.opensOf('P1')), g2 = grade(St.logOf('P2'), St.opensOf('P2'));
  const card = (P, done, total, g, screen, img) => `
    <article class="pcard" style="--pc:${P.color}">
      <div class="pimg"><img src="./assets/img/${img}.webp" alt="" onerror="this.src='./assets/img/portada.webp'"><span class="ptag">${esc(P.tag)}</span></div>
      <div class="pbody">
        <span class="kicker">${L('Proposta', 'Propuesta')} ${P.id.slice(1)} · ${P.minutes} min</span>
        <h2>${esc(P.name)}</h2><p>${esc(P.blurb)}</p>
        <div class="rarow">${Object.keys(RA).map(raPill).join('')}</div>
        <div class="pprog"><i style="--w:${Math.round(done / total * 100)}%"></i><span>${done} ${L('de', 'de')} ${total} ${P.id === 'P1' ? L('pacients', 'pacientes') : L('parades', 'paradas')}</span>${g.final != null ? `<b>${L('Nota provisional', 'Nota provisional')} ${g.final.toFixed(1).replace('.', ',')}</b>` : ''}</div>
        <div class="row">
          <button class="btn big" data-go="${screen}">${ic(done ? 'arrow' : 'play')} ${done ? L('Continua', 'Continúa') : L('Comença', 'Empieza')}</button>
          <button class="btn ghost" data-rep="${P.id}" ${done ? '' : 'disabled'}>${ic('pdf')} ${L('Informe', 'Informe')}</button>
        </div>
      </div>
    </article>`;
  app.innerHTML = `
  <section class="home">
    <div class="hello">
      <div class="taulabig" title="${L('Número de taula', 'Número de mesa')}">${L('Taula', 'Mesa')}<b>${S.taula}</b></div><div><span class="kicker">${L('Hola', 'Hola')}, ${esc(S.name.split(' ')[0])}</span>
      <h1>${L("Tria la proposta que t'ha indicat el professor", 'Elige la propuesta que te ha indicado el profesor')}</h1>
      <p>${L('Totes dues repassen els quatre RA i acaben amb un informe en PDF per lliurar a Classroom.', 'Las dos repasan los cuatro RA y terminan con un informe en PDF para entregar en Classroom.')}</p></div>
      <div class="hellotools"><button class="btn ghost dark" data-x="help">${ic('help')} ${L('Instruccions', 'Instrucciones')}</button><button class="btn ghost dark" data-x="rubric">${ic('list')} ${L('Rúbrica', 'Rúbrica')}</button><button class="btn ghost dark" data-x="group">${ic('users')} ${L('Taula', 'Mesa')} ${S.taula}</button><button class="btn ghost dark" data-x="lang">${ic('chat')} ${L('Español', 'Català')}</button></div>
    </div>
    <div class="pcards">${card(PROPOSALS.P1, p1done, CASES.length, g1, 'p1', 'portada-farmacia')}${card(PROPOSALS.P2, p2done, STATIONS.length + 1, g2, 'p2', 'portada-expedicio')}</div>
    <section class="tips card"><h3>${ic('bulb')} ${L('Recomanacions per treballar bé', 'Recomendaciones para trabajar bien')}</h3><ol>${TIPS.map(([h, p]) => `<li><b>${esc(h)}.</b> ${esc(p)}</li>`).join('')}</ol></section>
  </section>`;
  $$('[data-go]').forEach(b => b.onclick = () => go({ screen: b.dataset.go, mode: b.dataset.go.toUpperCase() }));
  $$('[data-rep]').forEach(b => b.onclick = () => go({ screen: 'report', mode: b.dataset.rep }));
  $$('[data-x]').forEach(b => b.onclick = () => ({ help: () => instructions(true), rubric: rubricModal, group: groupModal, lang: () => setLang(LANG === 'es' ? 'ca' : 'es') })[b.dataset.x]());
}

window.__taula = () => groupModal();
function groupModal() {
  const S = St.get();
  const { el, close } = modal(`<h2>${ic('users')} ${L('La teva taula', 'Tu mesa')}: ${S.taula}</h2>
    <p>${L(`Hi ha <b>6 taules</b> amb exercicis semblants però diferents. Els companys amb el <b>mateix número</b> tenen exactament els mateixos exercicis: per demanar ajuda, pregunta a la classe «qui té la taula ${S.taula}?».`, `Hay <b>6 mesas</b> con ejercicios parecidos pero diferentes. Los compañeros con el <b>mismo número</b> tienen exactamente los mismos ejercicios: para pedir ayuda, pregunta a la clase «¿quién tiene la mesa ${S.taula}?».`)}</p>
    <p class="muted small">${L("Només cal canviar-la si el professor t'ho indica. En canviar de taula, els exercicis que encara no has fet seran els de la nova taula.", 'Solo hay que cambiarla si el profesor te lo indica. Al cambiar de mesa, los ejercicios que aún no has hecho serán los de la nueva mesa.')}</p>
    <div class="taulapick">${[1, 2, 3, 4, 5, 6].map(n => `<button class="btn ${n === S.taula ? '' : 'ghost'}" data-t="${n}">${n}</button>`).join('')}</div>`, { label: L('Taula', 'Mesa') });
  $$('[data-t]', el).forEach(b => b.onclick = () => { S.taula = +b.dataset.t; St.save(); close(); render(); });
}

/* ================================================================ instruccions */
function instructions(force = false) {
  const S = St.get();
  const pages = LANG === 'es' ? [
    ['Bienvenida', `<p>Hoy haces un <b>repaso de 2 horas</b> de los cuatro resultados de aprendizaje del trimestre:</p><div class="rarow big">${Object.entries(RA).map(([k, r]) => `<span class="rapill" style="--ra:${r.color}">${k} · ${esc(r.name)}</span>`).join('')}</div><p>El profesor te dirá qué propuesta haces: <b>Farmacia de guardia</b> o <b>Expedición por el cuerpo</b>.</p>`],
    ['Farmacia de guardia', `<p>Estás en el mostrador. Llegan <b>8 pacientes</b>. Para cada uno:</p><ol class="flow"><li>${ic('voice')} Lo escuchas: te mira y te habla (con subtítulos).</li><li>${ic('chat')} Le haces <b>hasta 3 preguntas, de una en una</b>: preguntas, escuchas la respuesta y eliges la siguiente. Hay 2 preguntas clave y 1 importante.</li><li>${ic('body')} Localizas el problema en el cuerpo.</li><li>${ic('cell')} Analizas: signos, términos, estructuras, tejidos.</li><li>${ic('cross')} Decides: consejo, farmacéutico, médico o urgencias.</li><li>${ic('card')} Eliges cómo se lo explicas (1 o 2 respuestas).</li></ol><p class="note">${ic('alert')} El técnico no diagnostica ni receta. Si hay un signo de alarma, se deriva.</p>`],
    ['Expedición por el cuerpo', `<p>Cinco paradas: <b>Célula → Topografía → Enfermedad → Sentidos → Caso integrador</b>. En cada estación:</p><ol class="flow"><li>${ic('card')} Una <b>ficha</b> de consulta.</li><li>${ic('film')} Una <b>cápsula</b> de vídeo con voz.</li><li>${ic('star')} De 5 a 7 <b>retos</b>: test, arrastrar, clasificar, ordenar, relacionar y una pregunta abierta.</li></ol><p>Las estaciones se hacen en el orden que quieras. El caso integrador se abre cuando has terminado tres.</p>`],
    ['Puntos, nota y rúbrica', `<table class="mini"><tr><td>Acierto</td><td><b>+10</b></td></tr><tr><td>Error</td><td><b>−3</b></td></tr><tr><td>Pista</td><td><b>−5</b></td></tr><tr><td>3 aciertos seguidos</td><td><b>+15</b></td></tr></table><p>Los puntos son para motivarte. La <b>nota</b> (1–10) se calcula con el conocimiento (60 %), la actuación profesional (25 %) y las respuestas abiertas de la Expedición (15 %). La <b>rúbrica</b> muestra tu nivel (AE, AN, AS, NA) en siete criterios.</p>`],
    ['Tu mesa', `<p>Cada uno con su portátil, pero <b>no estás solo</b>:</p><ul><li>Te ha tocado la <b>mesa ${S.taula}</b>. Hay 6 mesas con ejercicios parecidos; los compañeros con el <b>mismo número</b> tienen exactamente los mismos.</li><li>Para pedir ayuda, pregunta «¿quién tiene la mesa ${S.taula}?» y resolvedlo juntos. Después pulsa <b>${ic('users')} Consulta a un compañero</b> y apunta qué habéis aclarado: no resta puntos y cuenta para la rúbrica de cooperación.</li><li>Si ayudas a alguien, regístralo también.</li></ul>`],
    ['Entrega', `<p>Cuando termines, abre el <b>Informe</b>, pulsa <b>${ic('pdf')} Guardar en PDF</b> (en la ventana de impresión, elige «Guardar como PDF») y sube el archivo a la tarea de <b>Google Classroom</b>.</p><p>Cada vez que pulsas <b>Consulta a un compañero</b> (tanto si te han ayudado como si has ayudado tú), en el informe aparece una pestaña de <b>coevaluación</b>: identifica al compañero y valóralo según si te ha aconsejado o si le has ayudado. Hay que hacerlas todas antes de guardar el PDF; cuentan para C7 · Cooperación.</p>`],
  ] : [
    ['Benvinguda', `<p>Avui fas un <b>repàs de 2 hores</b> dels quatre resultats d'aprenentatge del trimestre:</p><div class="rarow big">${Object.entries(RA).map(([k, r]) => `<span class="rapill" style="--ra:${r.color}">${k} · ${esc(r.name)}</span>`).join('')}</div><p>El professor et dirà quina proposta fas: <b>Farmàcia de guàrdia</b> o <b>Expedició pel cos</b>.</p>`],
    ['Farmàcia de guàrdia', `<p>Ets al taulell. Arriben <b>8 pacients</b>. Per a cadascun:</p><ol class="flow"><li>${ic('voice')} L'escoltes: et mira i et parla (amb subtítols).</li><li>${ic('chat')} Li fas <b>fins a 3 preguntes, d'una en una</b>: preguntes, escoltes la resposta i tries la següent. Hi ha 2 preguntes clau i 1 d'important.</li><li>${ic('body')} Localitzes el problema al cos.</li><li>${ic('cell')} Analitzes: signes, termes, estructures, teixits.</li><li>${ic('cross')} Decideixes: consell, farmacèutic, metge o urgències.</li><li>${ic('card')} Tries com li ho expliques (1 o 2 respostes).</li></ol><p class="note">${ic('alert')} El tècnic no diagnostica ni recepta. Si hi ha un signe d'alarma, es deriva.</p>`],
    ['Expedició pel cos', `<p>Cinc parades: <b>Cèl·lula → Topografia → Malaltia → Sentits → Cas integrador</b>. A cada estació:</p><ol class="flow"><li>${ic('card')} Una <b>fitxa</b> de consulta.</li><li>${ic('film')} Una <b>càpsula</b> de vídeo amb veu.</li><li>${ic('star')} De 5 a 7 <b>reptes</b>: test, arrossegar, classificar, ordenar, relacionar i una pregunta oberta.</li></ol><p>Les estacions es fan en l'ordre que vulguis. El cas integrador s'obre quan n'has acabat tres.</p>`],
    ['Punts, nota i rúbrica', `<table class="mini"><tr><td>Encert</td><td><b>+10</b></td></tr><tr><td>Error</td><td><b>−3</b></td></tr><tr><td>Pista</td><td><b>−5</b></td></tr><tr><td>3 encerts seguits</td><td><b>+15</b></td></tr></table><p>Els punts són per motivar-te. La <b>nota</b> (1–10) es calcula amb el coneixement (60 %), l'actuació professional (25 %) i les respostes obertes de l'Expedició (15 %). La <b>rúbrica</b> mostra el teu nivell (AE, AN, AS, NA) en set criteris.</p>`],
    ['La teva taula', `<p>Cadascú amb el seu portàtil, però <b>no estàs sol</b>:</p><ul><li>T'ha tocat la <b>taula ${S.taula}</b>. Hi ha 6 taules amb exercicis semblants; els companys amb el <b>mateix número</b> tenen exactament els mateixos.</li><li>Per demanar ajuda, pregunta «qui té la taula ${S.taula}?» i resoleu-ho junts. Després prem <b>${ic('users')} Consulta un company</b> i apunta què heu aclarit: no resta punts i compta per a la rúbrica de cooperació.</li><li>Si ajudes algú, registra-ho també.</li></ul>`],
    ['Lliurament', `<p>Quan acabis, obre l'<b>Informe</b>, prem <b>${ic('pdf')} Desa en PDF</b> (a la finestra d'impressió, tria «Desa com a PDF») i puja el fitxer a la tasca de <b>Google Classroom</b>.</p><p>Cada vegada que prems <b>Consulta un company</b> (tant si t'han ajudat com si has ajudat tu), a l'informe apareix una pestanya de <b>coavaluació</b>: identifica el company i valora'l segons si t'ha aconsellat o si l'has ajudat. Cal fer-les totes abans de desar el PDF; compten per a C7 · Cooperació.</p>`],
  ];
  let i = 0;
  const { el, close } = modal(`<div class="envelope"><div class="envhead"><span class="kicker">${L('Instruccions', 'Instrucciones')}</span><h2></h2></div><div class="envbody"></div>
    <div class="row between"><div class="dots">${pages.map((_, k) => `<i data-k="${k}"></i>`).join('')}</div><div class="row"><button class="btn ghost" data-prev>${ic('back')}</button><button class="btn" data-next>${L('Següent', 'Siguiente')} ${ic('arrow')}</button></div></div></div>`,
    { cls: 'wide', label: L('Instruccions', 'Instrucciones'), onClose: () => { S.seen.instructions = true; St.save(); } });
  const show = () => {
    $('.envhead h2', el).textContent = pages[i][0]; $('.envbody', el).innerHTML = pages[i][1];
    $$('.dots i', el).forEach((d, k) => d.classList.toggle('on', k === i));
    $('[data-prev]', el).disabled = i === 0; $('[data-next]', el).innerHTML = i === pages.length - 1 ? `${ic('check')} ${L('Som-hi!', '¡Vamos!')}` : `${L('Següent', 'Siguiente')} ${ic('arrow')}`;
  };
  $('[data-prev]', el).onclick = () => { i--; show(); };
  $('[data-next]', el).onclick = () => { if (i === pages.length - 1) close(); else { i++; show(); fx.sound.play('open'); } };
  show();
}

/* ================================================================ consulta entre iguals */
function peerModal() {
  const S = St.get();
  if (!S.mode) S.mode = 'P1';
  const { el, close } = modal(`<h2>${ic('users')} ${L('Consulta un company', 'Consulta a un compañero')}</h2>
    <div class="seg wide" role="group"><button class="on" data-type="consult">${L('He consultat un company', 'He consultado a un compañero')}</button><button data-type="help">${L('He ajudat un company', 'He ayudado a un compañero')}</button></div>
    ${currentItem ? `<p class="muted small">${L('Tasca actual', 'Tarea actual')}: ${esc(currentItem.label || currentItem.id)}</p>` : ''}
    <p class="muted small">${L(`Pregunta a la classe «qui té la taula ${S.taula}?»: tenen els mateixos exercicis que tu.`, `Pregunta a la clase «¿quién tiene la mesa ${S.taula}?»: tienen los mismos ejercicios que tú.`)}</p>
    <label class="field">${L('Amb qui?', '¿Con quién?')}<input name="with" autofocus autocomplete="off" placeholder="${L('Nom del company o companya', 'Nombre del compañero o compañera')}"></label>
    <label class="field">${L('Què heu aclarit?', '¿Qué habéis aclarado?')}<textarea name="what" rows="3" placeholder="${L('Una frase: p. ex. «la diferència entre signe i símptoma»', 'Una frase: p. ej. «la diferencia entre signo y síntoma»')}"></textarea></label>
    <label class="check"><input type="checkbox" name="helped" checked> ${L("M'ha servit (o li ha servit)", 'Me ha servido (o le ha servido)')}</label>
    <p class="muted small">${L("A l'informe final hi haurà una pestanya per valorar aquest company.", 'En el informe final habrá una pestaña para valorar a este compañero.')}</p>
    <div class="row end"><button class="btn" data-ok>${ic('check')} ${L('Registra', 'Registrar')}</button></div>`, { label: L('Consulta un company', 'Consulta a un compañero') });
  let type = 'consult';
  $$('[data-type]', el).forEach(b => b.onclick = () => { type = b.dataset.type; $$('[data-type]', el).forEach(x => x.classList.toggle('on', x === b)); });
  $('[data-ok]', el).onclick = () => {
    const w = $('[name=with]', el).value.trim(), what = $('[name=what]', el).value.trim();
    if (!w || !what) { fx.shake(el); toast(L('Escriu amb qui i què heu aclarit.', 'Escribe con quién y qué habéis aclarado.'), 'ko'); return; }
    St.addPeer({ type, with: w, what, helped: $('[name=helped]', el).checked, item: currentItem?.label || currentItem?.id || '' });
    close(); toast(`${ic('users')} ${L('Registrat. Bona feina en equip!', 'Registrado. ¡Buen trabajo en equipo!')}`, 'ok'); fx.sound.play('bonus');
  };
}

/* ================================================================ glossari */
function glossaryModal() {
  const { el } = modal(`<h2>${ic('book')} ${L('Glossari', 'Glosario')}</h2><div class="row"><input class="search" placeholder="${L('Cerca un terme…', 'Busca un término…')}" autofocus aria-label="${L('Cerca', 'Buscar')}"><div class="seg" role="group">${['Tots', 'RA1', 'RA2', 'RA3', 'RA4'].map((r, i) => `<button data-r="${r}" class="${i ? '' : 'on'}">${r === 'Tots' ? L('Tots', 'Todos') : r}</button>`).join('')}</div></div><dl class="gloss"></dl>`, { cls: 'wide', label: L('Glossari', 'Glosario') });
  let ra = 'Tots';
  const draw = () => {
    const q = $('.search', el).value.toLowerCase();
    $('.gloss', el).innerHTML = GLOSSARY.filter(([t, d, r]) => (ra === 'Tots' || r === ra) && (t + d).toLowerCase().includes(q))
      .map(([t, d, r]) => `<div><dt>${raPill(r)} ${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('') || `<p class="muted">${L('Cap resultat.', 'Ningún resultado.')}</p>`;
  };
  $('.search', el).oninput = draw;
  $$('[data-r]', el).forEach(b => b.onclick = () => { ra = b.dataset.r; $$('[data-r]', el).forEach(x => x.classList.toggle('on', x === b)); draw(); });
  draw();
}

/* ================================================================ rúbrica */
export function rubricTable(rows) {
  return `<table class="rubric"><thead><tr><th>${L('Criteri', 'Criterio')}</th>${LEVELS.map(l => `<th style="--lv:${l.color}">${l.id}<small>${esc(l.name.replace('Assoliment ', '').replace('Logro ', ''))}</small></th>`).join('')}</tr></thead><tbody>
    ${rows.map(c => `<tr><th>${c.id} · ${esc(c.name)}${c.acc !== undefined ? `<small>${c.acc == null ? L('sense evidències', 'sin evidencias') : pct(c.acc)}</small>` : ''}</th>${LEVELS.map(l => `<td class="${c.level === l.id ? 'hit' : ''}" style="--lv:${l.color}">${esc(c.desc[l.id])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function rubricModal() {
  modal(`<h2>${ic('list')} ${L("Rúbrica d'avaluació", 'Rúbrica de evaluación')}</h2><p>${L('Nivells: <b>AE</b> ≥ 90 % · <b>AN</b> 75–89 % · <b>AS</b> 50–74 % · <b>NA</b> &lt; 50 %. C1–C6 es calculen amb les teves respostes; C7 (cooperació) la valida el professor amb les consultes registrades i la coavaluació.', 'Niveles: <b>AE</b> ≥ 90 % · <b>AN</b> 75–89 % · <b>AS</b> 50–74 % · <b>NA</b> &lt; 50 %. C1–C6 se calculan con tus respuestas; C7 (cooperación) la valida el profesor con las consultas registradas y la coevaluación.')}</p>${rubricTable(RUBRIC)}`, { cls: 'wide', label: L('Rúbrica', 'Rúbrica') });
}

/* ================================================================ estadístiques */
export function statsHTML(mode) {
  const S = St.get(), log = mode ? St.logOf(mode) : S.log, opens = mode ? St.opensOf(mode) : S.opens;
  const ra = byRA(log), ca = byCA(log.filter(e => e.k === 'K')), g = grade(log, opens);
  const hits = log.filter(e => e.r === 'hit').length, miss = log.filter(e => e.r === 'miss').length, hints = log.filter(e => e.r === 'hint').length;
  const bar = (label, v, color) => `<div class="hbar"><span>${label}</span><i style="--w:${v == null ? 0 : Math.round(v * 100)}%;--c:${color}"></i><b>${pct(v)}</b></div>`;
  return `<div class="statgrid">
    <div class="kpis"><div><b>${g.final == null ? '—' : g.final.toFixed(1).replace('.', ',')}</b><span>${L('nota provisional', 'nota provisional')}</span></div><div><b>${hits}</b><span>${L('encerts', 'aciertos')}</span></div><div><b>${miss}</b><span>${L('errors', 'errores')}</span></div><div><b>${hints}</b><span>${L('pistes', 'pistas')}</span></div><div><b>${S.game.best}</b><span>${L('millor ratxa', 'mejor racha')}</span></div><div><b>${St.peersOf(mode).length}</b><span>${L('consultes i ajudes', 'consultas y ayudas')}</span></div></div>
    <section><h4>${L('Domini per RA', 'Dominio por RA')}</h4>${Object.entries(RA).map(([k, r]) => bar(`${k} · ${esc(r.name)}`, ra[k], r.color)).join('')}
      <h4>${L('Components de la nota', 'Componentes de la nota')}</h4>${bar(L('Coneixement (60 %)', 'Conocimiento (60 %)'), g.K, '#22194d')}${bar(L('Actuació professional (25 %)', 'Actuación profesional (25 %)'), g.A, '#1f8a4c')}${bar(L('Respostes obertes (15 %)', 'Respuestas abiertas (15 %)'), g.W, '#b07a00')}</section>
    <section><h4>${L("Per criteri d'avaluació", 'Por criterio de evaluación')}</h4><table class="catab">${Object.entries(ca).sort().map(([k, v]) => `<tr><td>${raPill(v.ra)} ${k}</td><td>${esc(CA[k] || '')}</td><td><b>${pct(v.acc)}</b></td></tr>`).join('') || `<tr><td>${L('Encara no hi ha dades.', 'Todavía no hay datos.')}</td></tr>`}</table></section>
  </div>`;
}
function statsModal() {
  const S = St.get();
  const { el } = modal(`<h2>${ic('chart')} ${L('Estadístiques', 'Estadísticas')}</h2><div class="seg" role="group"><button data-m="P1" class="${S.mode !== 'P2' ? 'on' : ''}">${esc(PROPOSALS.P1.name)}</button><button data-m="P2" class="${S.mode === 'P2' ? 'on' : ''}">${esc(PROPOSALS.P2.name)}</button></div><div class="statbody"></div>`, { cls: 'wide', label: L('Estadístiques', 'Estadísticas') });
  const draw = m => { $('.statbody', el).innerHTML = statsHTML(m); };
  $$('[data-m]', el).forEach(b => b.onclick = () => { $$('[data-m]', el).forEach(x => x.classList.toggle('on', x === b)); draw(b.dataset.m); });
  draw(S.mode === 'P2' ? 'P2' : 'P1');
}

/* ================================================================ arrencada */
/* ================================================================ tria d'idioma (primera pantalla) */
function langScreen() {
  document.body.dataset.screen = 'lang';
  $('#tools').innerHTML = ''; $('#score').innerHTML = ''; $('#crumb').textContent = 'RA1 · RA2 · RA3 · RA4';
  app.innerHTML = `
  <section class="langpick">
    <img class="langart" src="./assets/img/portada-granrepas.webp" alt="" onerror="this.src='./assets/img/portada.webp'">
    <div class="langcard card">
      <span class="kicker">MP0061 · FAR 1L</span>
      <h1>Gran Repàs <small>· Gran Repaso</small></h1>
      <p>Tria l'idioma de l'activitat.<br><span class="muted">Elige el idioma de la actividad.</span></p>
      <div class="langbtns">
        <button class="langbtn" data-lang="ca" lang="ca"><b>Català</b><span>Textos, veus i subtítols en català</span></button>
        <button class="langbtn" data-lang="es" lang="es"><b>Español</b><span>Textos, voces y subtítulos en castellano</span></button>
      </div>
      <p class="muted small">Es pot canviar més endavant des del menú · Se puede cambiar más adelante desde el menú.</p>
      <button type="button" class="linkbtn" data-a11y>${ic('a11y')} Accessibilitat · Accesibilidad</button>
      <p class="author small">Aplicació creada per · Aplicación creada por <b>${AUTHOR.name}</b><br>Institut FP Sanitària Vall d’Hebron (${AUTHOR.school}) · <a href="mailto:${AUTHOR.email}">${AUTHOR.email}</a></p>
    </div>
  </section>`;
  $$('[data-lang]').forEach(b => b.onclick = () => setLang(b.dataset.lang));
  $('[data-a11y]').onclick = a11yModal;
}

/* ================================================================ accessibilitat */
function a11yModal() {
  const { el } = modal(A11y.panelHTML(), { label: L('Accessibilitat', 'Accesibilidad'), cls: 'a11ymodal' });
  A11y.bindPanel(el, k => { if (k === 'nese' && St.get()) { const b = $('[data-hint]'); if (b) { const hid = b.hidden; b.outerHTML = hintButton(); $('[data-hint]').hidden = hid; } } });
}

(async function boot() {
  if (needsChoice()) return langScreen();
  await voice.init();
  const last = St.lastUser();
  if (last && St.load(last)) { const s = St.start(last); if (s.view?.screen === 'report' && !s.view.mode) s.view = { screen: 'home' }; }
  render();
})();
