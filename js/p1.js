// P1 · Farmàcia de guàrdia (spec REQ-20 a REQ-25).
import * as St from './state.js';
import * as voice from './voice.js';
import * as fx from './fx.js';
import { $, $$, esc, ic, raPills, raPill, wait, toast } from './ui.js';
import { ENGINES } from './engines.js';
import { CASES, FINAL_QUIZ } from '../data/cases.js';
import { resolve } from './variants.js';
import { raOf } from '../data/curriculum.js';
import { groupShuffle, formatTime } from './grading.js';

let api = null, root = null, token = 0;
const byId = Object.fromEntries(CASES.map(c => [c.id, c]));
const img = name => `./assets/img/${name}.webp`;

export function cleanup() { voice.stop(); token++; }

export function render(host, A) {
  cleanup(); api = A; root = host;
  const S = api.S, P = S.P1;
  P.order ||= groupShuffle(CASES.map(c => c.id), `taula${S.taula}`, 'P1');
  P.t0 ||= Date.now(); api.save();
  host.innerHTML = `
  <section class="p1">
    <div class="stage">
      <div class="photo-scene" id="scene"><img class="bg" src="./assets/img/farmacia-buida.webp" alt="Interior de la farmàcia vist des del taulell."><img class="who" alt=""><span class="ai">Imatge generada amb IA</span><span class="talking" aria-hidden="true"><i></i><i></i><i></i></span></div>
      <div class="caseinfo" id="caseinfo"></div>
      <div class="bubble" id="bubble" hidden aria-live="polite"><div class="bwho"></div><p></p><button class="iconbtn" data-replay title="Torna a escoltar" aria-label="Torna a escoltar">${ic('replay')}</button></div>
      <ol class="queue" id="queue" aria-label="Pacients"></ol>
    </div>
    <div class="panel"><div id="steps"></div><div class="task" id="task"></div>
      <div class="taskbar">${api.hintButton()}<button class="btn ghost small" data-peer>${ic('users')} Consulta un company</button></div></div>
  </section>`;
  $('[data-peer]', host).onclick = () => $('#tools [data-t="peer"]').click();
  next(true);
}

/* -------------------------------------------------------------- navegació entre pacients */
function queue() {
  const P = api.S.P1;
  $('#queue').innerHTML = P.order.map((id, i) => {
    const c = byId[id], cs = P.cases[id];
    return `<li class="${cs?.done ? 'done' : i === P.idx ? 'now' : ''}" title="${esc(c.name)}"><span>${esc(c.name[0])}</span>${cs?.done ? `<i>${ic('check')}</i>` : ''}</li>`;
  }).join('');
}

async function next(first = false) {
  const S = api.S, P = S.P1;
  queue();
  if (P.idx >= P.order.length) return finalDuo();
  const c = byId[P.order[P.idx]];
  const cs = (P.cases[c.id] ||= { step: 0, t0: Date.now() });
  $('#caseinfo').innerHTML = `<span class="kicker">Pacient ${P.idx + 1} de ${P.order.length}</span><h2>${esc(c.name)}, ${c.age} anys</h2><p>${esc(c.title)}</p><div class="rarow">${raPills(c.ra)}</div>`;
  const my = ++token;
  await scene.enter(c);
  if (my !== token) return;
  runStep(c, cs);
}

const stepList = c => ['arribada', 'anamnesi', ...c.steps.map((_, i) => `s${i}`), 'decideix', 'justifica', 'fitxa'];
const stepLabel = (c, s) => s === 'arribada' ? 'Arribada' : s === 'anamnesi' ? 'Anamnesi' : s === 'decideix' ? 'Decideix' : s === 'justifica' ? 'Justifica' : s === 'fitxa' ? 'Fitxa'
  : raOf(c.steps[+s.slice(1)].ca) === 'RA2' ? 'Localitza' : 'Analitza';

function runStep(c, cs) {
  const list = stepList(c), s = list[cs.step];
  $('#steps').innerHTML = api.progress(list.map(x => stepLabel(c, x)), cs.step);
  const task = $('#task');
  task.scrollTop = 0;
  const advance = () => { cs.step++; api.save(); runStep(c, cs); };
  const uid = `${c.id}.${s}`;
  if (s !== 'arribada' && s !== 'anamnesi' && s !== 'fitxa') { voice.stop(); $('#bubble').hidden = true; scene?.speaking(false); }
  api.setItem(uid, `${c.name} · ${stepLabel(c, s)}`);
  if (s === 'arribada') return arrival(c, task, advance);
  if (s === 'anamnesi') { St.purge('P1', uid); return anamnesis(c, task, uid, advance); }
  if (s === 'fitxa') return summary(c, cs, task);
  let cfg;
  if (s === 'decideix') cfg = { ...c.decide, engine: 'decide', ca: '3f', uid };
  else if (s === 'justifica') cfg = { ...c.justify, engine: 'multi', ca: '3f', kind: 'A', uid };
  else cfg = resolve({ ...c.steps[+s.slice(1)], uid }, api.S.taula);
  St.purge('P1', uid);
  const ctx = api.makeCtx(cfg, { onDone: advance });
  task.innerHTML = '<div class="engine"></div>';
  ENGINES[cfg.engine]($('.engine', task), cfg, ctx);
}

/* -------------------------------------------------------------- escena fotogràfica */
const scene = {
  async enter(c) {
    const who = $('#scene .who'); if (!who) return;
    who.classList.remove('in'); who.alt = `${c.name} al taulell de la farmàcia.`;
    await new Promise(r => { who.onload = r; who.onerror = r; who.src = img(c.scene); });
    void who.offsetWidth; who.classList.add('in');
    await wait(fx.reduced() ? 0 : 700);
  },
  async leave() { $('#scene .who')?.classList.remove('in'); await wait(fx.reduced() ? 0 : 500); },
  speaking(on) { $('#scene')?.classList.toggle('speaking', !!on); },
};

/* -------------------------------------------------------------- veu i bafarada */
async function say(c, key, text) {
  const b = $('#bubble'); if (!b) return;
  b.hidden = false; $('.bwho', b).textContent = c.name; $('p', b).textContent = text;
  b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  $('[data-replay]', b).onclick = () => say(c, key, text);
  scene?.speaking(true);
  const played = await voice.play(voice.lineId(c.id, key));
  if (!played) await wait(Math.min(6000, 900 + text.length * 45));
  scene?.speaking(false);
}

async function arrival(c, task, advance) {
  task.innerHTML = `<div class="engine"><header class="taskhead"><p class="prompt">${ic('voice')} Escolta ${c.voice === 'ona' ? 'la' : 'el'} ${esc(c.name)}.</p></header>
    <div class="chat" id="chat"></div>
    ${c.image ? `<figure class="caseimg"><img src="${img(c.image.src)}" alt="${esc(c.image.alt)}"><figcaption>${esc(c.image.note || c.image.alt)} <span class="ai">Il·lustració generada amb IA</span></figcaption></figure>` : ''}
    <div class="row end"><button class="btn ghost" data-again>${ic('replay')} Torna a escoltar</button><button class="btn" data-next disabled>Comença l'anamnesi ${ic('arrow')}</button></div></div>`;
  api.makeCtx({}).setHint(null);
  const chat = $('#chat'), my = token;
  const play = async () => {
    chat.innerHTML = '';
    for (let i = 0; i < c.intro.length; i++) {
      if (my !== token) return;
      chat.insertAdjacentHTML('beforeend', `<p class="msg them"><b>${esc(c.name)}</b>${esc(c.intro[i])}</p>`);
      await say(c, `intro${i}`, c.intro[i]);
    }
    const nb = $('[data-next]', task); if (nb) nb.disabled = false;
  };
  $('[data-again]', task).onclick = play;
  $('[data-next]', task).onclick = () => { voice.stop(); advance(); };
  // si l'àudio no és disponible, no cal esperar per continuar
  setTimeout(() => { const b = $('[data-next]', task); if (b) b.disabled = false; }, 2500);
  play();
}

/* -------------------------------------------------------------- anamnesi (triar 3 de 6) */
function anamnesis(c, task, uid, advance) {
  const ctx = api.makeCtx({ uid });
  const opts = groupShuffle(c.anamnesis.options.map((o, i) => ({ ...o, i })), api.S.group || api.S.email, uid);
  const N = c.anamnesis.pick;
  task.innerHTML = `<div class="engine"><header class="taskhead"><p class="prompt">${raPill('RA3')} Tria les <b>${N}</b> preguntes més importants per a ${esc(c.name)}. Pensa en la seguretat: hi ha cap signe d'alarma?</p></header>
    <div class="picks">${opts.map(o => `<button class="pick" data-i="${o.i}" aria-pressed="false">${ic('chat')}<span>${esc(o.q)}</span></button>`).join('')}</div>
    <div class="row between"><span class="muted" id="picked">0 de ${N}</span><button class="btn" data-ask>${ic('chat')} Pregunta</button></div><div id="answers"></div></div>`;
  const chosen = new Set();
  ctx.setHint(() => { const k = c.anamnesis.options.findIndex((o, i) => o.key && !chosen.has(i)); if (k < 0) return null; const b = $(`.pick[data-i="${k}"]`, task); b?.classList.add('hinted'); return 'Aquesta pregunta és clau.'; });
  $$('.pick', task).forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    if (chosen.has(i)) chosen.delete(i); else if (chosen.size < N) chosen.add(i); else { fx.shake(b); toast(`Només pots triar ${N} preguntes. Desmarca'n una.`, 'info'); return; }
    b.setAttribute('aria-pressed', chosen.has(i)); b.classList.toggle('on', chosen.has(i));
    $('#picked').textContent = `${chosen.size} de ${N}`;
  });
  $('[data-ask]', task).onclick = async () => {
    if (chosen.size !== N) { fx.shake($('.picks', task)); toast(`Tria ${N} preguntes abans de continuar.`, 'info'); return; }
    ctx.setHint(null);
    $$('.pick', task).forEach(b => b.disabled = true); $('[data-ask]', task).disabled = true;
    const box = $('#answers'), my = token;
    for (const i of [...chosen]) {
      if (my !== token) return;
      const o = c.anamnesis.options[i];
      const tag = o.key ? ['Clau', 'ok'] : o.ok ? ['Útil', 'ok'] : o.bad ? ['Inadequada', 'ko'] : ['Poc rellevant', 'mid'];
      box.insertAdjacentHTML('beforeend', `<p class="msg me"><b>Tu</b>${esc(o.q)}</p><p class="msg them"><b>${esc(c.name)}</b>${esc(o.a)}</p>
        <p class="why ${tag[1]}"><span class="tag">${tag[0]}</span> ${esc(o.why)}</p>`);
      const m = { id: `${uid}.${i}`, ca: '3f', ra: 'RA3', k: 'A' };
      const el = box.lastElementChild;
      if (o.key || o.ok) ctx.hit(m, el); else { ctx.miss(m, el); if (o.bad) ctx.miss({ ...m, id: m.id + 'b' }, el); }
      el.scrollIntoView({ block: 'nearest', behavior: fx.reduced() ? 'auto' : 'smooth' });
      await say(c, `a${i}`, o.a);
    }
    const missed = c.anamnesis.options.map((o, i) => ({ ...o, i })).filter(o => o.key && !chosen.has(o.i));
    missed.forEach(o => St.record({ m: 'P1', id: `${uid}.miss${o.i}`, ca: '3f', ra: 'RA3', k: 'A' }, 'miss'));
    box.insertAdjacentHTML('beforeend', missed.length
      ? `<div class="fb ko">${ic('x')}<div><strong>T'has deixat ${missed.length === 1 ? 'una pregunta clau' : 'preguntes clau'}:</strong><ul>${missed.map(o => `<li>${esc(o.q)} <small>${esc(o.why)}</small></li>`).join('')}</ul></div></div>`
      : `<div class="fb ok">${ic('check')}<div><strong>Molt bé!</strong> Has fet les preguntes clau.</div></div>`);
    box.insertAdjacentHTML('beforeend', `<div class="row end"><button class="btn" data-next>Continua ${ic('arrow')}</button></div>`);
    $('[data-next]', box).onclick = advance; $('[data-next]', box).focus();
  };
}

/* -------------------------------------------------------------- fitxa del cas */
async function summary(c, cs, task) {
  api.makeCtx({}).setHint(null);
  if (!cs.done) { cs.done = true; cs.t1 = Date.now(); api.save(); fx.sound.play('level'); }
  task.innerHTML = `<div class="engine fitxa"><span class="kicker">Fitxa del cas · ${formatTime(cs.t1 - cs.t0)}</span><h3>${esc(c.summary.what)}</h3><p>${esc(c.summary.why)}</p>
    <h4>Per recordar</h4><ul class="remember">${c.summary.remember.map(r => `<li>${ic('flag')} ${esc(r)}</li>`).join('')}</ul>
    <div class="rarow">${raPills(c.ra)}</div>
    <div class="row end"><button class="btn big" data-next>${api.S.P1.idx + 1 < api.S.P1.order.length ? `Següent pacient ${ic('arrow')}` : `Repte final ${ic('flag')}`}</button></div></div>`;
  $('[data-next]', task).onclick = async () => {
    voice.stop(); api.S.P1.idx++; api.save();
    $('#bubble').hidden = true; $('#task').innerHTML = '<p class="muted center">Entra el pacient següent…</p>';
    await scene.leave(); next();
  };
  await say(c, 'bye', c.bye);
}

/* -------------------------------------------------------------- repte final de taula */
function finalDuo() {
  const P = api.S.P1;
  $('#caseinfo').innerHTML = `<span class="kicker">Fi del torn</span><h2>Repte final</h2><p>Has atès els ${P.order.length} pacients. Repassa els signes d'alarma.</p>`;
  $('#steps').innerHTML = ''; $('#bubble').hidden = true; scene.leave();
  const task = $('#task'), uid = 'final';
  if (P.duo) return closing(task);
  api.setItem(uid, 'Repte final');
  St.purge('P1', uid);
  const cfg = resolve({ ...FINAL_QUIZ, engine: 'quiz', uid }, api.S.taula);
  const ctx = api.makeCtx(cfg, { onDone: () => { P.duo = true; P.t1 = Date.now(); api.save(); fx.sound.play('level'); closing(task); } });
  task.innerHTML = '<div class="engine"></div>';
  ENGINES.quiz($('.engine', task), cfg, ctx);
}
function closing(task) {
  task.innerHTML = `<div class="engine fitxa center"><div class="trophy">${ic('star')}</div><h3>Torn acabat!</h3><p>Ara obre l'informe, demana la coavaluació a un company de la teva taula i desa-ho en PDF per a Classroom.</p>
    <div class="row center"><button class="btn big" data-rep>${ic('pdf')} Obre l'informe</button></div></div>`;
  $('[data-rep]', task).onclick = () => api.go({ screen: 'report', mode: 'P1' });
}
