// P1 · Farmàcia de guàrdia (spec REQ-20 a REQ-25).
// El pacient és una persona real (fotografia generada amb IA) al taulell: et mira, parpelleja, respira i parla amb
// sincronia labial a partir de l'àudio (visemes generats amb IA sobre la mateixa imatge) i subtítols alineats amb Whisper.
import * as St from './state.js';
import * as voice from './voice.js';
import * as fx from './fx.js';
import { $, $$, esc, ic, raPills, raPill, wait, toast } from './ui.js';
import { ENGINES } from './engines.js';
import { CASES, FINAL_QUIZ } from '../data/cases.js';
import { resolve } from './variants.js';
import { raOf } from '../data/curriculum.js';
import { groupShuffle, formatTime } from './grading.js';
import { L } from './i18n.js';

let api = null, root = null, token = 0;
const byId = Object.fromEntries(CASES.map(c => [c.id, c]));
const img = name => `./assets/img/${name}.webp`;
const W = 1376, H = 768; // mida de les fotografies de l'escena
const narrow = () => window.matchMedia('(max-width: 900px)').matches;

export function cleanup() { voice.stop(); avatar.stop(); token++; }

export function render(host, A) {
  cleanup(); api = A; root = host;
  const S = api.S, P = S.P1;
  P.order ||= groupShuffle(CASES.map(c => c.id), `taula${S.taula}`, 'P1');
  P.t0 ||= Date.now(); api.save();
  host.innerHTML = `
  <section class="p1">
    <div class="stage">
      <div class="photo-scene" id="scene">
        <div class="frame"><img class="bg" src="./assets/img/farmacia-buida.webp" alt="${L('Interior de la farmàcia vist des del taulell.', 'Interior de la farmacia visto desde el mostrador.')}">
          <img class="who" alt=""><img class="vis mouth-o" alt="" hidden><img class="vis mouth-a" alt="" hidden><img class="vis eyes" alt="" hidden>
          <video class="clip idle" muted playsinline loop preload="auto" aria-hidden="true"></video><video class="clip talk" muted playsinline loop preload="auto" aria-hidden="true"></video></div>
        <span class="ai">${L('Persona i veu generades amb IA', 'Persona y voz generadas con IA')}</span>
        <p class="subs" id="subs" aria-hidden="true"></p>
      </div>
      <div class="caseinfo" id="caseinfo"></div>
      <div class="bubble" id="bubble" hidden aria-live="polite"><div class="bwho"></div><p></p><button class="iconbtn" data-replay title="${L('Torna a escoltar', 'Vuelve a escuchar')}" aria-label="${L('Torna a escoltar', 'Vuelve a escuchar')}">${ic('replay')}</button></div>
      <ol class="queue" id="queue" aria-label="${L('Pacients', 'Pacientes')}"></ol>
    </div>
    <div class="panel"><div id="steps"></div><div class="task" id="task"></div>
      <div class="taskbar">${api.hintButton()}<button class="btn ghost small" data-peer>${ic('users')} ${L('Consulta un company', 'Consulta a un compañero')}</button></div></div>
  </section>`;
  $('[data-peer]', host).onclick = () => $('#tools [data-t="peer"]').click();
  avatar.mount($('#scene'));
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

async function next() {
  const S = api.S, P = S.P1;
  queue();
  if (P.idx >= P.order.length) return finalDuo();
  const c = byId[P.order[P.idx]];
  const cs = (P.cases[c.id] ||= { step: 0, t0: Date.now() });
  $('#caseinfo').innerHTML = `<span class="kicker">${L('Pacient', 'Paciente')} ${P.idx + 1} ${L('de', 'de')} ${P.order.length}</span><h2>${esc(c.name)}, ${c.age} ${L('anys', 'años')}</h2><p>${esc(c.title)}</p><div class="rarow">${raPills(c.ra)}</div>`;
  const my = ++token;
  await avatar.enter(c);
  if (my !== token) return;
  runStep(c, cs);
}

const stepList = c => ['arribada', 'anamnesi', ...c.steps.map((_, i) => `s${i}`), 'decideix', 'justifica', 'fitxa'];
const stepLabel = (c, s) => s === 'arribada' ? L('Arribada', 'Llegada') : s === 'anamnesi' ? L('Anamnesi', 'Anamnesis') : s === 'decideix' ? L('Decideix', 'Decide') : s === 'justifica' ? L('Justifica', 'Justifica') : s === 'fitxa' ? L('Fitxa', 'Ficha')
  : raOf(c.steps[+s.slice(1)].ca) === 'RA2' ? L('Localitza', 'Localiza') : L('Analitza', 'Analiza');

function runStep(c, cs) {
  const list = stepList(c), s = list[cs.step];
  $('#steps').innerHTML = api.progress(list.map(x => stepLabel(c, x)), cs.step);
  const task = $('#task');
  task.scrollTop = 0;
  const advance = () => { cs.step++; api.save(); runStep(c, cs); };
  const uid = `${c.id}.${s}`;
  if (s !== 'arribada' && s !== 'anamnesi' && s !== 'fitxa') { voice.stop(); $('#bubble').hidden = true; avatar.quiet(); }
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

/* -------------------------------------------------------------- el pacient al taulell
   1) Clips de vídeo (Veo 3.1 Lite, a partir de la mateixa foto, comencen i acaben en el mateix fotograma i fan bucle):
      «parla» mentre sona la veu i, si n'hi ha, «escolta» la resta del temps. Es mouen, gesticulen i et miren.
   2) Si el vídeo no es pot reproduir (o l'alumne prefereix menys moviment), capes sobre la foto: boca entreoberta («o»),
      boca oberta («a») sincronitzades amb l'envolupant de l'àudio, i ulls tancats (parpelleig cada 2,5–5,5 s). */
let VIS = null;
const CLIPS = { talk: ['laia', 'jordi', 'montserrat', 'pere', 'nuria', 'antoni', 'rosa', 'marc'], idle: ['laia'] };
const clipSrc = (name, kind) => CLIPS[kind].includes(name) ? `./assets/video/pacients/${name}-${kind === 'talk' ? 'parla' : 'escolta'}.mp4` : '';
const avatar = {
  el: null, blinkT: null, c: null,
  mount(scene) {
    this.el = scene;
    if (!VIS) fetch('./assets/img/visemes/visemes.json').then(r => r.json()).then(j => { VIS = j; if (this.c) this.layers(this.c); }).catch(() => { VIS = {}; });
    // l'escena fa «cover» com una foto: el marc conserva la proporció i les capes hi queden alineades
    const fit = () => {
      const f = $('.frame', scene); if (!f) return;
      const cw = scene.clientWidth, ch = scene.clientHeight, s = Math.max(cw / W, ch / H);
      const w = W * s, h = H * s;
      Object.assign(f.style, { width: `${w}px`, height: `${h}px`, left: `${(cw - w) / 2}px`, top: `${(ch - h) * 0.4}px` });
    };
    this.ro?.disconnect(); this.ro = new ResizeObserver(fit); this.ro.observe(scene); fit();
  },
  clips(c) {
    const name = c.scene.replace('escena-', '');
    for (const kind of ['talk', 'idle']) {
      const v = $(`video.clip.${kind}`, this.el); if (!v) continue;
      v.classList.remove('on', 'ready'); v.pause();
      const src = fx.reduced() ? '' : clipSrc(name, kind);
      if (!src) { v.removeAttribute('src'); v.load(); continue; }
      v.oncanplay = () => { v.classList.add('ready'); if (kind === 'idle' && !this.talking) this.idle(); };
      v.onerror = () => v.classList.remove('ready');
      v.src = src; v.load();
    }
  },
  /** el vídeo «parla» és a punt? (si no, es fan servir els visemes) */
  get clipTalk() { const v = this.el && $('video.clip.talk', this.el); return v && v.classList.contains('ready') ? v : null; },
  idle() {
    const v = this.el && $('video.clip.idle', this.el);
    if (!v || !v.classList.contains('ready') || this.talking) return;
    v.classList.add('on'); v.play().catch(() => v.classList.remove('on'));
  },
  layers(c) {
    const name = c.scene.replace('escena-', ''), v = VIS?.[name]; if (!this.el) return;
    for (const [cls, k] of [['mouth-o', 'o'], ['mouth-a', 'a'], ['eyes', 'b']]) {
      const im = $(`.vis.${cls}`, this.el); if (!im) continue;
      if (!v?.[k]) { im.hidden = true; im.removeAttribute('src'); continue; }
      const r = v[k];
      im.src = `./assets/img/visemes/${name}-${k}.webp`;
      Object.assign(im.style, { left: `${r.x / W * 100}%`, top: `${r.y / H * 100}%`, width: `${r.w / W * 100}%`, height: `${r.h / H * 100}%` });
      im.hidden = false; im.classList.remove('on');
    }
  },
  async enter(c) {
    const who = $('#scene .who'); if (!who) return;
    this.c = c; this.quiet();
    who.classList.remove('in'); this.el.classList.remove('present');
    who.alt = L(`${c.name} al taulell de la farmàcia, mirant-te.`, `${c.name} en el mostrador de la farmacia, mirándote.`);
    await new Promise(r => { who.onload = r; who.onerror = r; who.src = img(c.scene); });
    this.layers(c); this.clips(c);
    void who.offsetWidth; who.classList.add('in'); this.el.classList.add('present');
    this.blink();
    await wait(fx.reduced() ? 0 : 700);
  },
  async leave() {
    this.stop(); $('#scene .who')?.classList.remove('in'); this.el?.classList.remove('present');
    $$('video.clip', this.el || document).forEach(v => { v.classList.remove('on'); v.pause(); });
    await wait(fx.reduced() ? 0 : 500);
  },
  mouth(level) {
    if (!this.el) return;
    if (this.clipTalk?.classList.contains('on')) { this.mouth0(); return; }
    const a = $('.vis.mouth-a', this.el), o = $('.vis.mouth-o', this.el);
    a?.classList.toggle('on', level >= 6); o?.classList.toggle('on', level >= 3 && level < 6);
  },
  blink() {
    clearTimeout(this.blinkT);
    if (fx.reduced()) return;
    const eyes = this.el && $('.vis.eyes', this.el);
    this.blinkT = setTimeout(() => {
      if (!eyes || eyes.hidden) return;
      eyes.classList.add('on'); setTimeout(() => eyes.classList.remove('on'), 130);
      this.blink();
    }, 2500 + Math.random() * 3000);
  },
  mouth0() { if (this.el) $$('.vis.mouth-a, .vis.mouth-o', this.el).forEach(m => m.classList.remove('on')); },
  speaking(on) {
    this.talking = !!on;
    this.el?.classList.toggle('speaking', !!on);
    const v = this.clipTalk, idle = this.el && $('video.clip.idle', this.el);
    if (on && v) {
      this.mouth0();
      if (!v.classList.contains('on')) { try { v.currentTime = 0; } catch { /* */ } }
      v.play().then(() => { if (this.talking) v.classList.add('on'); }).catch(() => v.classList.remove('on'));
    } else if (!on) {
      if (v) { v.classList.remove('on'); setTimeout(() => { if (!this.talking) v.pause(); }, 260); }
      this.mouth(0);
      if (idle) this.idle();
    }
    if (on && idle?.classList.contains('on')) setTimeout(() => { if (this.talking && v?.classList.contains('on')) { idle.classList.remove('on'); idle.pause(); } }, 300);
  },
  quiet() { this.speaking(false); subs(''); },
  stop() { clearTimeout(this.blinkT); this.quiet(); },
};

/* -------------------------------------------------------------- subtítols sobre l'escena (karaoke per paraules) */
function subs(text, from = 0, to = 0, t = 0) {
  const el = $('#subs'); if (!el) return;
  if (!text) { el.innerHTML = ''; el.classList.remove('on'); return; }
  const words = text.split(/\s+/), p = to > from ? Math.min(1, Math.max(0, (t - from) / (to - from))) : 1;
  const total = text.length; let acc = 0;
  el.innerHTML = words.map(w => { acc += w.length + 1; return `<span class="${acc / total <= p + 0.02 ? 'said' : ''}">${esc(w)}</span>`; }).join(' ');
  el.classList.add('on');
}

/* -------------------------------------------------------------- veu i bafarada */
async function say(c, key, text) {
  const b = $('#bubble'); if (!b) return;
  b.hidden = false; $('.bwho', b).textContent = c.name; $('p', b).textContent = text;
  b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  $('[data-replay]', b).onclick = () => say(c, key, text);
  avatar.speaking(true);
  const id = voice.lineId(c.id, key);
  let lastCue = -1;
  await voice.play(id, {
    fallbackMs: Math.min(6000, 900 + text.length * 45),
    onFrame: (t, level, cue) => {
      avatar.mouth(level);
      if (cue) { subs(cue.text, cue.from, cue.to, t); lastCue = cue.i; } else if (lastCue >= 0 && t > 0) subs('');
    },
  });
  avatar.speaking(false); subs('');
}

async function arrival(c, task, advance) {
  task.innerHTML = `<div class="engine"><header class="taskhead"><p class="prompt">${ic('voice')} ${L(`Escolta ${c.voice === 'ona' ? 'la' : 'el'} ${esc(c.name)}: et mira i et parla.`, `Escucha a ${esc(c.name)}: te mira y te habla.`)}</p></header>
    <div class="chat" id="chat"></div>
    ${c.image ? `<figure class="caseimg"><img src="${img(c.image.src)}" alt="${esc(c.image.alt)}"><figcaption>${esc(c.image.note || c.image.alt)} <span class="ai">${L('Il·lustració generada amb IA', 'Ilustración generada con IA')}</span></figcaption></figure>` : ''}
    <div class="row end"><button class="btn ghost" data-again>${ic('replay')} ${L('Torna a escoltar', 'Vuelve a escuchar')}</button><button class="btn" data-next disabled>${L("Comença l'anamnesi", 'Empieza la anamnesis')} ${ic('arrow')}</button></div></div>`;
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
  $('[data-next]', task).onclick = () => { voice.stop(); avatar.quiet(); advance(); };
  // si l'àudio no és disponible, no cal esperar per continuar
  setTimeout(() => { const b = $('[data-next]', task); if (b) b.disabled = false; }, 2500);
  play();
}

/* -------------------------------------------------------------- anamnesi: preguntes d'una en una
   Fins a MAX preguntes. Cada pregunta: l'alumne la tria → el pacient respon amb veu → retroacció → torna el panell.
   Puntuació: 2 preguntes clau (+10 cadascuna), 1 d'important (+10); les que no ajuden resten (−3) i la perjudicial
   resta el doble. En acabar, cada pregunta clau que no s'ha fet compta com un error. */
const KIND = o => o.key ? 'key' : o.ok ? 'imp' : o.bad ? 'bad' : 'no';
const TAG = {
  key: [L('Clau', 'Clave'), 'ok'], imp: [L('Important', 'Importante'), 'ok'],
  no: [L('No ajuda', 'No ayuda'), 'mid'], bad: [L('Inadequada', 'Inadecuada'), 'ko'],
};
function anamnesis(c, task, uid, advance) {
  const ctx = api.makeCtx({ uid });
  const MAX = c.anamnesis.pick || 3;
  const opts = groupShuffle(c.anamnesis.options.map((o, i) => ({ ...o, i })), `taula${api.S.taula}`, uid);
  const asked = [];
  let busy = false;
  task.innerHTML = `<div class="engine anam"><header class="taskhead"><p class="prompt">${raPill('RA3')} ${L(`Fes fins a <b>${MAX} preguntes</b> a ${esc(c.name)}, <b>d'una en una</b>: tria-la, escolta la resposta i tria la següent. Hi ha <b>2 preguntes clau</b> i <b>1 d'important</b>; la resta no ajuden. Pensa en la seguretat: hi ha cap signe d'alarma?`, `Haz hasta <b>${MAX} preguntas</b> a ${esc(c.name)}, <b>de una en una</b>: elígela, escucha la respuesta y elige la siguiente. Hay <b>2 preguntas clave</b> y <b>1 importante</b>; las demás no ayudan. Piensa en la seguridad: ¿hay algún signo de alarma?`)}</p></header>
    <div class="chat" id="anamchat"></div>
    <div class="askpanel" id="askpanel"></div></div>`;
  const chat = $('#anamchat', task), panel = $('#askpanel', task);
  ctx.setHint(() => {
    const k = opts.find(o => o.key && !asked.includes(o.i)); if (!k) return null;
    $(`.pick[data-i="${k.i}"]`, panel)?.classList.add('hinted');
    return L('Aquesta pregunta és clau.', 'Esta pregunta es clave.');
  });
  const showPanel = () => {
    const left = opts.filter(o => !asked.includes(o.i));
    panel.innerHTML = `<div class="askhead"><span class="kicker">${L('Pregunta', 'Pregunta')} ${asked.length + 1} ${L('de', 'de')} ${MAX}</span><span class="dots">${Array.from({ length: MAX }, (_, k) => `<i class="${k < asked.length ? 'on' : ''}"></i>`).join('')}</span></div>
      <div class="picks">${left.map(o => `<button class="pick" data-i="${o.i}">${ic('chat')}<span>${esc(o.q)}</span></button>`).join('')}</div>
      ${asked.length ? `<div class="row end"><button class="btn ghost small" data-enough>${ic('check')} ${L('Ja en tinc prou', 'Ya tengo suficiente')}</button></div>` : ''}`;
    panel.hidden = false;
    $$('.pick', panel).forEach(b => b.onclick = () => ask(+b.dataset.i));
    $('[data-enough]', panel)?.addEventListener('click', finish);
    if (narrow() && asked.length) panel.scrollIntoView({ block: 'start', behavior: fx.reduced() ? 'auto' : 'smooth' });
  };
  const ask = async i => {
    if (busy) return; busy = true;
    const o = c.anamnesis.options[i], kind = KIND(o), my = token;
    asked.push(i);
    panel.hidden = true; panel.innerHTML = '';
    chat.insertAdjacentHTML('beforeend', `<p class="msg me"><b>${L('Tu', 'Tú')}</b>${esc(o.q)}</p><p class="msg them"><b>${esc(c.name)}</b><span class="typing">${L('respon…', 'responde…')}</span></p>`);
    const them = chat.lastElementChild;
    if (narrow()) $('#scene').scrollIntoView({ block: 'start', behavior: fx.reduced() ? 'auto' : 'smooth' });
    else them.scrollIntoView({ block: 'nearest', behavior: fx.reduced() ? 'auto' : 'smooth' });
    await wait(fx.reduced() ? 0 : 350);
    if (my !== token) return;
    them.innerHTML = `<b>${esc(c.name)}</b>${esc(o.a)}`;
    await say(c, `a${i}`, o.a);
    if (my !== token) return;
    const [tag, tone] = TAG[kind];
    chat.insertAdjacentHTML('beforeend', `<p class="why ${tone}"><span class="tag">${tag}</span> ${esc(o.why)}</p>`);
    const el = chat.lastElementChild;
    const m = { id: `${uid}.${i}`, ca: '3f', ra: 'RA3', k: 'A' };
    if (kind === 'key' || kind === 'imp') ctx.hit(m, el);
    else { ctx.miss(m, el); if (kind === 'bad') ctx.miss({ ...m, id: m.id + 'b' }, el); }
    busy = false;
    if (asked.length >= MAX) finish(); else showPanel();
  };
  const finish = () => {
    ctx.setHint(null); panel.hidden = true; panel.innerHTML = '';
    const missed = c.anamnesis.options.map((o, i) => ({ ...o, i })).filter(o => o.key && !asked.includes(o.i));
    const impMissed = c.anamnesis.options.map((o, i) => ({ ...o, i })).find(o => o.ok && !asked.includes(o.i));
    missed.forEach(o => St.record({ m: 'P1', id: `${uid}.miss${o.i}`, ca: '3f', ra: 'RA3', k: 'A' }, 'miss'));
    const good = asked.filter(i => ['key', 'imp'].includes(KIND(c.anamnesis.options[i]))).length;
    chat.insertAdjacentHTML('beforeend', missed.length
      ? `<div class="fb ko">${ic('x')}<div><strong>${missed.length === 1 ? L("T'has deixat una pregunta clau:", 'Te has dejado una pregunta clave:') : L("T'has deixat preguntes clau:", 'Te has dejado preguntas clave:')}</strong><ul>${missed.map(o => `<li>${esc(o.q)} <small>${esc(o.why)}</small></li>`).join('')}</ul></div></div>`
      : `<div class="fb ok">${ic('check')}<div><strong>${L('Molt bé!', '¡Muy bien!')}</strong> ${L('Has fet les dues preguntes clau', 'Has hecho las dos preguntas clave')}${good === 3 ? L(" i també la important.", ' y también la importante.') : '.'}${impMissed && good < 3 ? ` <small>${L('També era important', 'También era importante')}: «${esc(impMissed.q)}»</small>` : ''}</div></div>`);
    chat.insertAdjacentHTML('beforeend', `<div class="row end"><button class="btn" data-next>${L('Continua', 'Continúa')} ${ic('arrow')}</button></div>`);
    const nb = $('[data-next]', chat);
    nb.onclick = () => { voice.stop(); avatar.quiet(); advance(); };
    nb.scrollIntoView({ block: 'nearest', behavior: fx.reduced() ? 'auto' : 'smooth' }); nb.focus({ preventScroll: true });
  };
  showPanel();
}

/* -------------------------------------------------------------- fitxa del cas */
async function summary(c, cs, task) {
  api.makeCtx({}).setHint(null);
  if (!cs.done) { cs.done = true; cs.t1 = Date.now(); api.save(); fx.sound.play('level'); }
  task.innerHTML = `<div class="engine fitxa"><span class="kicker">${L('Fitxa del cas', 'Ficha del caso')} · ${formatTime(cs.t1 - cs.t0)}</span><h3>${esc(c.summary.what)}</h3><p>${esc(c.summary.why)}</p>
    <h4>${L('Per recordar', 'Para recordar')}</h4><ul class="remember">${c.summary.remember.map(r => `<li>${ic('flag')} ${esc(r)}</li>`).join('')}</ul>
    <div class="rarow">${raPills(c.ra)}</div>
    <div class="row end"><button class="btn big" data-next>${api.S.P1.idx + 1 < api.S.P1.order.length ? `${L('Següent pacient', 'Siguiente paciente')} ${ic('arrow')}` : `${L('Repte final', 'Reto final')} ${ic('flag')}`}</button></div></div>`;
  $('[data-next]', task).onclick = async () => {
    voice.stop(); api.S.P1.idx++; api.save();
    $('#bubble').hidden = true; $('#task').innerHTML = `<p class="muted center">${L('Entra el pacient següent…', 'Entra el siguiente paciente…')}</p>`;
    await avatar.leave(); next();
  };
  await say(c, 'bye', c.bye);
}

/* -------------------------------------------------------------- repte final de taula */
function finalDuo() {
  const P = api.S.P1;
  $('#caseinfo').innerHTML = `<span class="kicker">${L('Fi del torn', 'Fin del turno')}</span><h2>${L('Repte final', 'Reto final')}</h2><p>${L(`Has atès els ${P.order.length} pacients. Repassa els signes d'alarma.`, `Has atendido a los ${P.order.length} pacientes. Repasa los signos de alarma.`)}</p>`;
  $('#steps').innerHTML = ''; $('#bubble').hidden = true; avatar.leave();
  const task = $('#task'), uid = 'final';
  if (P.duo) return closing(task);
  api.setItem(uid, L('Repte final', 'Reto final'));
  St.purge('P1', uid);
  const cfg = resolve({ ...FINAL_QUIZ, engine: 'quiz', uid }, api.S.taula);
  const ctx = api.makeCtx(cfg, { onDone: () => { P.duo = true; P.t1 = Date.now(); api.save(); fx.sound.play('level'); closing(task); } });
  task.innerHTML = '<div class="engine"></div>';
  ENGINES.quiz($('.engine', task), cfg, ctx);
}
function closing(task) {
  task.innerHTML = `<div class="engine fitxa center"><div class="trophy">${ic('star')}</div><h3>${L('Torn acabat!', '¡Turno terminado!')}</h3><p>${L("Ara obre l'informe, demana la coavaluació a un company de la teva taula i desa-ho en PDF per a Classroom.", 'Ahora abre el informe, pide la coevaluación a un compañero de tu mesa y guárdalo en PDF para Classroom.')}</p>
    <div class="row center"><button class="btn big" data-rep>${ic('pdf')} ${L("Obre l'informe", 'Abre el informe')}</button></div></div>`;
  $('[data-rep]', task).onclick = () => api.go({ screen: 'report', mode: 'P1' });
}
