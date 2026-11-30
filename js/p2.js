// P2 · Expedició pel cos (spec REQ-30 a REQ-34): mapa de 5 parades i estacions amb fitxa, càpsula, reptes i insígnia.
import { L, LANG } from './i18n.js';
import * as St from './state.js';
import * as fx from './fx.js';
import { $, $$, esc, ic, raPill, modal, pct } from './ui.js';
import { ENGINES } from './engines.js';
import { STATIONS, BOSS } from '../data/stations.js';
import { RA } from '../data/curriculum.js';
import { accuracy, formatTime } from './grading.js';
import { resolve } from './variants.js';
import { fitxaVisual } from './fitxavis.js';

let api = null;
const ALL = [...STATIONS, BOSS];
const byId = Object.fromEntries(ALL.map(s => [s.id, s]));
const starsFor = acc => acc == null ? 0 : acc >= 0.9 ? 3 : acc >= 0.75 ? 2 : acc >= 0.5 ? 1 : 0;
const stars = n => `<span class="stars" aria-label="${n} ${L('estrelles', 'estrellas')}">${[0, 1, 2].map(i => ic('star', i < n ? 'on' : '')).join('')}</span>`;
const colorOf = st => st.ra ? RA[st.ra].color : '#1f8a4c';
const steps = st => st.id === 'boss' ? ['historia', ...st.tasks.map((_, i) => `t${i}`), 'insignia'] : ['fitxa', 'capsula', ...st.tasks.map((_, i) => `t${i}`), 'insignia'];
const stepName = (st, s) => ({ fitxa: L('Fitxa', 'Ficha'), capsula: L('Càpsula', 'Cápsula'), historia: L('El cas', 'El caso'), insignia: L('Insígnia', 'Insignia') }[s] || `${L('Repte', 'Reto')} ${+s.slice(1) + 1}`);
const doneCount = S => STATIONS.filter(s => S.P2.st[s.id]?.done).length;

export function cleanup() { $$('video').forEach(v => v.pause()); }

export function render(host, A) {
  api = A;
  const S = api.S, P = S.P2;
  P.t0 ||= Date.now(); api.save();
  const v = S.view;
  if (v.station && byId[v.station]) return station(host, byId[v.station]);
  map(host);
}

/* -------------------------------------------------------------- mapa */
function map(host) {
  const S = api.S, P = S.P2, nDone = doneCount(S);
  const pos = [[12, 70], [32, 30], [52, 68], [72, 28], [90, 62]];
  host.innerHTML = `
  <section class="p2map">
    <div class="maphead"><div><span class="kicker">${L('Expedició pel cos', 'Expedición por el cuerpo')} · ${nDone} ${L('de 4 estacions', 'de 4 estaciones')}${P.st.boss?.done ? L(' · cas integrador fet', ' · caso integrador hecho') : ''}</span><h1>${L('Tria la parada', 'Elige la parada')}</h1>
      <p>${L("Les estacions es poden fer en qualsevol ordre. El cas integrador s'obre quan n'has acabat tres.", 'Las estaciones se pueden hacer en cualquier orden. El caso integrador se abre cuando has terminado tres.')}</p></div>
      ${P.st.boss?.done || nDone === 4 ? `<button class="btn" data-rep>${ic('pdf')} ${L('Informe', 'Informe')}</button>` : ''}</div>
    <div class="mapboard">
      <svg class="road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M12 70 C 20 40, 25 30, 32 30 S 45 68, 52 68 S 65 28, 72 28 S 85 62, 90 62" /></svg>
      ${ALL.map((st, i) => {
        const ss = P.st[st.id], locked = st.id === 'boss' && nDone < BOSS.unlock;
        const n = st.tasks.length, at = ss ? Math.max(0, Math.min(n, ss.step - (st.id === 'boss' ? 1 : 2))) : 0;
        return `<button class="stop ${ss?.done ? 'done' : ''} ${locked ? 'locked' : ''}" style="--x:${pos[i][0]}%;--y:${pos[i][1]}%;--c:${colorOf(st)}" data-st="${st.id}" ${locked ? 'aria-disabled="true"' : ''}>
          <span class="badge">${ic(locked ? 'lock' : st.icon)}</span>
          <span class="stoplabel"><small>${st.ra ? st.ra : L('Final', 'Final')}</small><b>${esc(st.short || L('Cas integrador', 'Caso integrador'))}</b>${ss?.done ? stars(ss.stars) : `<em>${at} ${L('de', 'de')} ${n} ${L('reptes', 'retos')}</em>`}</span>
        </button>`;
      }).join('')}
    </div>
  </section>`;
  $$('.stop', host).forEach(b => b.onclick = () => {
    if (b.classList.contains('locked')) { fx.shake(b); return; }
    api.go({ screen: 'p2', mode: 'P2', station: b.dataset.st });
  });
  $('[data-rep]', host)?.addEventListener('click', () => api.go({ screen: 'report', mode: 'P2' }));
}

/* -------------------------------------------------------------- estació */
function station(host, st) {
  const S = api.S, ss = (S.P2.st[st.id] ||= { step: 0, t0: Date.now() });
  host.innerHTML = `
  <section class="p2st" style="--c:${colorOf(st)}">
    <div class="sthead"><button class="btn ghost dark small" data-map>${ic('map')} ${L('Mapa', 'Mapa')}</button>
      <div class="sttitle">${st.ra ? raPill(st.ra) : ''}<h1>${esc(st.title)}</h1></div>
      ${st.fitxa ? `<button class="btn ghost dark small" data-fitxa>${ic('card')} ${L('Fitxa', 'Ficha')}</button>` : '<span></span>'}</div>
    <div id="steps"></div>
    <div class="stbody"><div class="task" id="task"></div>
      <div class="taskbar">${api.hintButton()}<button class="btn ghost small" data-peer>${ic('users')} ${L('Consulta un company', 'Consulta a un compañero')}</button></div></div>
  </section>`;
  $('[data-map]', host).onclick = () => api.go({ screen: 'p2', mode: 'P2' });
  $('[data-peer]', host).onclick = () => $('#tools [data-t="peer"]').click();
  $('[data-fitxa]', host)?.addEventListener('click', () => modal(`<h2>${ic('card')} ${L('Fitxa', 'Ficha')} · ${esc(st.title)}</h2>${fitxaHTML(st)}`, { cls: 'wide', label: L('Fitxa', 'Ficha') }));
  run(st, ss);
}

function run(st, ss) {
  const list = steps(st), s = list[ss.step], task = $('#task');
  $('#steps').innerHTML = api.progress(list.map(x => stepName(st, x)), ss.step);
  const advance = () => { ss.step++; api.save(); run(st, ss); window.scrollTo({ top: 0, behavior: fx.reduced() ? 'auto' : 'smooth' }); };
  const uid = `${st.id}.${s}`;
  api.setItem(uid, `${st.title} · ${stepName(st, s)}`);
  api.makeCtx({}).setHint(null);
  if (s === 'fitxa') {
    task.innerHTML = `<div class="engine"><header class="taskhead"><p class="prompt">${ic('card')} ${L('Repassa la fitxa. La pots tornar a obrir en qualsevol moment amb el botó «Fitxa».', 'Repasa la ficha. La puedes volver a abrir en cualquier momento con el botón «Ficha».')}</p></header>${fitxaHTML(st)}<div class="row end"><button class="btn" data-next>${L('Mira la càpsula', 'Mira la cápsula')} ${ic('arrow')}</button></div></div>`;
    $('[data-next]', task).onclick = advance; return;
  }
  if (s === 'capsula') return capsule(st, task, advance);
  if (s === 'historia') {
    task.innerHTML = `<div class="engine boss"><header class="taskhead"><p class="prompt">${ic('cross')} ${L('Cas integrador: aplica els quatre RA.', 'Caso integrador: aplica los cuatro RA.')}</p></header>
      <div class="chat">${st.story.map(p => `<p class="msg them"><b>${L('Farmàcia', 'Farmacia')}</b>${esc(p)}</p>`).join('')}</div><div class="row end"><button class="btn" data-next>${L('Comença', 'Empieza')} ${ic('arrow')}</button></div></div>`;
    $('[data-next]', task).onclick = advance; return;
  }
  if (s === 'insignia') return badge(st, ss, task);
  const cfg = resolve({ ...st.tasks[+s.slice(1)], uid }, api.S.taula);
  St.purge('P2', uid);
  const ctx = api.makeCtx(cfg, { onDone: advance });
  task.innerHTML = '<div class="engine"></div>';
  ENGINES[cfg.engine]($('.engine', task), cfg, ctx);
}

export function fitxaHTML(st) {
  return `<div class="fitxagrid">${st.fitxa.map((f, i) => `<article class="fcard"><h4>${esc(f.h)}</h4>${fitxaVisual(st.id, i)}${f.p ? `<p>${esc(f.p)}</p>` : ''}${f.table ? `<table>${f.table.map(([a, b]) => `<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</table>` : ''}</article>`).join('')}</div>`;
}

function capsule(st, task, advance) {
  const vids = [[st.video.src, st.video.title], ...(st.video.extra || [])];
  const player = src => `<video controls playsinline preload="metadata" poster="./assets/video/${src}.webp">
      <source src="./assets/video/${src}.webm" type="video/webm"><source src="./assets/video/${src}.mp4" type="video/mp4">
      <track kind="captions" srclang="${LANG}" label="${L('Català', 'Español')}" src="./assets/video/${src}.vtt" default></video>`;
  task.innerHTML = `<div class="engine"><header class="taskhead"><p class="prompt">${ic('film')} ${L('Mira la càpsula (amb veu i subtítols). Després comencen els reptes.', 'Mira la cápsula (con voz y subtítulos). Después empiezan los retos.')}</p></header>
    ${vids.length > 1 ? `<div class="seg" role="group">${vids.map(([s, t], i) => `<button data-v="${s}" class="${i ? '' : 'on'}">${esc(t)}</button>`).join('')}</div>` : ''}
    <div class="capvideo">${player(vids[0][0])}</div><p class="muted small">${L("Si l'aula és sorollosa, fes servir auriculars. Les càpsules dels sentits són les de l'app Sentits Clínic.", 'Si el aula es ruidosa, usa auriculares. Las cápsulas de los sentidos son las de la app Sentits Clínic.')}</p>
    <div class="row end"><button class="btn" data-next>${L('Comença els reptes', 'Empieza los retos')} ${ic('arrow')}</button></div></div>`;
  $$('[data-v]', task).forEach(b => b.onclick = () => { $$('[data-v]', task).forEach(x => x.classList.toggle('on', x === b)); $('.capvideo', task).innerHTML = player(b.dataset.v); });
  $('[data-next]', task).onclick = () => { $$('video', task).forEach(v => v.pause()); advance(); };
}

function badge(st, ss, task) {
  const log = St.logOf('P2').filter(e => String(e.id).startsWith(st.id + '.'));
  const acc = accuracy(log);
  if (!ss.done) { ss.done = true; ss.t1 = Date.now(); ss.stars = starsFor(acc); api.save(); fx.sound.play('level'); }
  task.innerHTML = `<div class="engine fitxa center"><div class="insignia" style="--c:${colorOf(st)}">${ic(st.icon)}</div>
    <h3>${L('Insígnia aconseguida', 'Insignia conseguida')}: ${esc(st.short || L('Cas integrador', 'Caso integrador'))}</h3>${stars(ss.stars)}
    <p>${L('Encert', 'Acierto')} ${pct(acc)} · ${L('temps', 'tiempo')} ${formatTime(ss.t1 - ss.t0)}</p>
    <div class="row center"><button class="btn big" data-map>${ic('map')} ${L('Torna al mapa', 'Vuelve al mapa')}</button></div></div>`;
  fx.stamp($('.insignia', task));
  $('[data-map]', task).onclick = () => api.go({ screen: 'p2', mode: 'P2' });
}
