// Gran Repàs · entrada, panell d'inici, eines comunes (instruccions, glossari, rúbrica, estadístiques, consulta entre iguals)
// i encaminador cap a P1 (Farmàcia de guàrdia), P2 (Expedició pel cos) i l'informe.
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
  if (!S) { tools.innerHTML = ''; score.innerHTML = ''; crumb.textContent = 'RA1 · RA2 · RA3 · RA4'; return; }
  const v = S.view || {};
  crumb.textContent = v.screen === 'p1' ? PROPOSALS.P1.name : v.screen === 'p2' ? PROPOSALS.P2.name : v.screen === 'report' ? 'Informe' : 'RA1 · RA2 · RA3 · RA4';
  tools.innerHTML = `
    <button class="tbtn menu" data-t="menu" aria-expanded="false" aria-controls="tools">${ic('list')}<span>Menú</span></button>
    ${v.screen !== 'home' ? `<button class="tbtn" data-t="home">${ic('back')}<span>Inici</span></button>` : ''}
    <button class="tbtn peer" data-t="peer">${ic('users')}<span>Consulta un company</span></button>
    <button class="tbtn" data-t="gloss">${ic('book')}<span>Glossari</span></button>
    <button class="tbtn" data-t="stats">${ic('chart')}<span>Estadístiques</span></button>
    <button class="tbtn" data-t="rubric">${ic('list')}<span>Rúbrica</span></button>
    <button class="tbtn" data-t="help">${ic('help')}<span>Instruccions</span></button>
    <button class="tbtn icon" data-t="voice" aria-pressed="${voice.enabled()}" title="Veu dels pacients">${ic(voice.enabled() ? 'voice' : 'mute')}</button>
    <button class="tbtn icon" data-t="sound" aria-pressed="${fx.sound.enabled()}" title="Efectes de so">${ic(fx.sound.enabled() ? 'sound' : 'mute')}</button>
    <button class="tbtn icon" data-t="exit" title="Surt">${ic('exit')}</button>`;
  $$('.tbtn', tools).forEach(b => b.onclick = () => ({
    menu: () => { const o = tools.classList.toggle('open'); b.setAttribute('aria-expanded', o); },
    home: () => go({ screen: 'home' }), peer: peerModal, gloss: glossaryModal, stats: statsModal, rubric: rubricModal, help: () => instructions(true),
    voice: () => { voice.toggle(); header(); }, sound: () => { fx.sound.toggle?.() ?? toggleSound(); header(); },
    exit: () => { if (confirm('Vols sortir? El progrés queda desat en aquest ordinador.')) { St.logout(); render(); } },
  })[b.dataset.t]());
  $$('.tbtn:not(.menu)', tools).forEach(b => b.addEventListener('click', () => tools.classList.remove('open')));
  updateScore();
}
function toggleSound() { try { localStorage.setItem('vq-sound', fx.sound.enabled() ? 'off' : 'on'); } catch { /* */ } }
function updateScore() {
  const S = St.get(); if (!S) return;
  $('#score').innerHTML = `<button class="taulab" title="La teva taula" onclick="window.__taula?.()">Taula <b>${S.taula}</b></button><span class="pts" title="Punts">${ic('star')} <b>${S.game.points}</b></span><span class="streak ${S.game.streak >= 3 ? 'hot' : ''}" title="Ratxa">×${S.game.streak}</span>`;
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
  return `<button class="btn ghost small" data-hint hidden title="Cada pista resta 5 punts">${ic('bulb')} Pista <small>−5</small></button>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-hint]'); if (!b || !hintFn) return;
  const S = St.get();
  const msg = hintFn();
  if (!msg) { toast('No queden pistes per a aquesta tasca.', 'info'); return; }
  St.record({ m: S.mode, id: currentItem?.id || 'pista', k: 'K', ra: currentItem?.ra, ca: currentItem?.ca }, 'hint');
  fx.sound.play('hint'); updateScore(); toast(`${ic('bulb')} ${esc(msg)}`, 'hint', 3000);
});

/** Barra de progrés de passos. */
function progress(labels, at) {
  return `<ol class="steps" aria-label="Passos">${labels.map((l, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}" ${i === at ? 'aria-current="step"' : ''}><span>${i < at ? ic('check') : i + 1}</span><em>${esc(l)}</em></li>`).join('')}</ol>`;
}

/* ================================================================ entrada */
function login() {
  document.body.dataset.screen = 'login'; header();
  app.innerHTML = `
  <section class="login">
    <div class="loginart">
      <img src="./assets/img/portada-granrepas.webp" alt="" onerror="this.src='./assets/img/portada.webp'">
      <div class="logintitle"><span class="kicker">MP0061 · FAR 1L · 2 hores</span><h1>Gran Repàs</h1><p>De la cèl·lula als sentits: repassa els quatre RA del primer trimestre fent de tècnic de farmàcia.</p>
        <div class="rarow">${Object.keys(RA).map(raPill).join('')}</div></div>
    </div>
    <form id="login" class="card" novalidate>
      <h2>Entra</h2>
      <label class="field">Nom i cognoms<input name="name" autocomplete="name" required></label>
      <label class="field">Correu del centre<input name="email" type="email" autocomplete="email" placeholder="nom.cognom@isvh.cat" required></label>
      <label class="field">Contrasenya de classe<input name="password" type="password" autocomplete="current-password" required></label>
      <div class="fb ko" id="fb" hidden></div>
      <button class="btn big" type="submit">${ic('arrow')} Comença</button>
      <p class="muted small">El progrés es desa en aquest navegador. En entrar et tocarà una <b>taula del 1 al 6</b>: els companys amb el mateix número tenen els mateixos exercicis.</p>
    </form>
  </section>`;
  const last = St.lastUser(); if (last) $('[name=email]').value = last;
  $('#login').onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target), fail = m => { const fb = $('#fb'); fb.hidden = false; fb.innerHTML = `${ic('x')}<span>${m}</span>`; fx.shake($('#login')); fx.sound.play('miss'); };
    const email = String(f.get('email')).trim().toLowerCase(), name = String(f.get('name')).trim();
    if (!name) return fail('Escriu el teu nom i cognoms.');
    if (!EMAIL_RE.test(email)) return fail('Fes servir el correu del centre (@isvh.cat).');
    if (f.get('password') !== PASSWORD) return fail('La contrasenya no és correcta. Demana-la al professor.');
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
        <span class="kicker">Proposta ${P.id.slice(1)} · ${P.minutes} min</span>
        <h2>${esc(P.name)}</h2><p>${esc(P.blurb)}</p>
        <div class="rarow">${Object.keys(RA).map(raPill).join('')}</div>
        <div class="pprog"><i style="--w:${Math.round(done / total * 100)}%"></i><span>${done} de ${total} ${P.id === 'P1' ? 'pacients' : 'parades'}</span>${g.final != null ? `<b>Nota provisional ${g.final.toFixed(1).replace('.', ',')}</b>` : ''}</div>
        <div class="row">
          <button class="btn big" data-go="${screen}">${ic(done ? 'arrow' : 'play')} ${done ? 'Continua' : 'Comença'}</button>
          <button class="btn ghost" data-rep="${P.id}" ${done ? '' : 'disabled'}>${ic('pdf')} Informe</button>
        </div>
      </div>
    </article>`;
  app.innerHTML = `
  <section class="home">
    <div class="hello">
      <div class="taulabig" title="Número de taula">Taula<b>${S.taula}</b></div><div><span class="kicker">Hola, ${esc(S.name.split(' ')[0])}</span>
      <h1>Tria la proposta que t'ha indicat el professor</h1>
      <p>Totes dues repassen els quatre RA i acaben amb un informe en PDF per lliurar a Classroom.</p></div>
      <div class="hellotools"><button class="btn ghost dark" data-x="help">${ic('help')} Instruccions</button><button class="btn ghost dark" data-x="rubric">${ic('list')} Rúbrica</button><button class="btn ghost dark" data-x="group">${ic('users')} Taula ${S.taula}</button></div>
    </div>
    <div class="pcards">${card(PROPOSALS.P1, p1done, CASES.length, g1, 'p1', 'portada-farmacia')}${card(PROPOSALS.P2, p2done, STATIONS.length + 1, g2, 'p2', 'portada-expedicio')}</div>
    <section class="tips card"><h3>${ic('bulb')} Recomanacions per treballar bé</h3><ol>${TIPS.map(([h, p]) => `<li><b>${esc(h)}.</b> ${esc(p)}</li>`).join('')}</ol></section>
  </section>`;
  $$('[data-go]').forEach(b => b.onclick = () => go({ screen: b.dataset.go, mode: b.dataset.go.toUpperCase() }));
  $$('[data-rep]').forEach(b => b.onclick = () => go({ screen: 'report', mode: b.dataset.rep }));
  $$('[data-x]').forEach(b => b.onclick = () => ({ help: () => instructions(true), rubric: rubricModal, group: groupModal })[b.dataset.x]());
}

window.__taula = () => groupModal();
function groupModal() {
  const S = St.get();
  const { el, close } = modal(`<h2>${ic('users')} La teva taula: ${S.taula}</h2>
    <p>Hi ha <b>6 taules</b> amb exercicis semblants però diferents. Els companys amb el <b>mateix número</b> tenen exactament els mateixos exercicis: per demanar ajuda, pregunta a la classe «qui té la taula ${S.taula}?».</p>
    <p class="muted small">Només cal canviar-la si el professor t'ho indica. En canviar de taula, els exercicis que encara no has fet seran els de la nova taula.</p>
    <div class="taulapick">${[1, 2, 3, 4, 5, 6].map(n => `<button class="btn ${n === S.taula ? '' : 'ghost'}" data-t="${n}">${n}</button>`).join('')}</div>`, { label: 'Taula' });
  $$('[data-t]', el).forEach(b => b.onclick = () => { S.taula = +b.dataset.t; St.save(); close(); render(); });
}

/* ================================================================ instruccions */
function instructions(force = false) {
  const S = St.get();
  const pages = [
    ['Benvinguda', `<p>Avui fas un <b>repàs de 2 hores</b> dels quatre resultats d'aprenentatge del trimestre:</p><div class="rarow big">${Object.entries(RA).map(([k, r]) => `<span class="rapill" style="--ra:${r.color}">${k} · ${esc(r.name)}</span>`).join('')}</div><p>El professor et dirà quina proposta fas: <b>Farmàcia de guàrdia</b> o <b>Expedició pel cos</b>.</p>`],
    ['Farmàcia de guàrdia', `<p>Ets al taulell. Arriben <b>8 pacients</b>. Per a cadascun:</p><ol class="flow"><li>${ic('voice')} L'escoltes (té veu i subtítols).</li><li>${ic('chat')} Tries les <b>2 preguntes</b> més importants.</li><li>${ic('body')} Localitzes el problema al cos.</li><li>${ic('cell')} Analitzes: signes, termes, estructures, teixits.</li><li>${ic('cross')} Decideixes: consell, farmacèutic, metge o urgències.</li><li>${ic('card')} Tries com li ho expliques (1 o 2 respostes).</li></ol><p class="note">${ic('alert')} El tècnic no diagnostica ni recepta. Si hi ha un signe d'alarma, es deriva.</p>`],
    ['Expedició pel cos', `<p>Cinc parades: <b>Cèl·lula → Topografia → Malaltia → Sentits → Cas integrador</b>. A cada estació:</p><ol class="flow"><li>${ic('card')} Una <b>fitxa</b> de consulta.</li><li>${ic('film')} Una <b>càpsula</b> de vídeo amb veu.</li><li>${ic('star')} De 5 a 7 <b>reptes</b>: test, arrossegar, classificar, ordenar, relacionar i una pregunta oberta.</li></ol><p>Les estacions es fan en l'ordre que vulguis. El cas integrador s'obre quan n'has acabat tres.</p>`],
    ['Punts, nota i rúbrica', `<table class="mini"><tr><td>Encert</td><td><b>+10</b></td></tr><tr><td>Error</td><td><b>−3</b></td></tr><tr><td>Pista</td><td><b>−5</b></td></tr><tr><td>3 encerts seguits</td><td><b>+15</b></td></tr></table><p>Els punts són per motivar-te. La <b>nota</b> (1–10) es calcula amb el coneixement (60 %), l'actuació professional (25 %) i les respostes obertes de l'Expedició (15 %). La <b>rúbrica</b> mostra el teu nivell (AE, AN, AS, NA) en set criteris.</p>`],
    ['La teva taula', `<p>Cadascú amb el seu portàtil, però <b>no estàs sol</b>:</p><ul><li>T'ha tocat la <b>taula ${S.taula}</b>. Hi ha 6 taules amb exercicis semblants; els companys amb el <b>mateix número</b> tenen exactament els mateixos.</li><li>Per demanar ajuda, pregunta «qui té la taula ${S.taula}?» i resoleu-ho junts. Després prem <b>${ic('users')} Consulta un company</b> i apunta què heu aclarit: no resta punts i compta per a la rúbrica de cooperació.</li><li>Si ajudes algú, registra-ho també.</li></ul>`],
    ['Lliurament', `<p>Quan acabis, obre l'<b>Informe</b>, prem <b>${ic('pdf')} Desa en PDF</b> (a la finestra d'impressió, tria «Desa com a PDF») i puja el fitxer a la tasca de <b>Google Classroom</b>.</p><p>Abans d'imprimir, demana a un company de la teva taula que t'ompli el quadre de <b>coavaluació</b> (també es pot fer a mà sobre el PDF).</p>`],
  ];
  let i = 0;
  const { el, close } = modal(`<div class="envelope"><div class="envhead"><span class="kicker">Instruccions</span><h2></h2></div><div class="envbody"></div>
    <div class="row between"><div class="dots">${pages.map((_, k) => `<i data-k="${k}"></i>`).join('')}</div><div class="row"><button class="btn ghost" data-prev>${ic('back')}</button><button class="btn" data-next>Següent ${ic('arrow')}</button></div></div></div>`,
    { cls: 'wide', label: 'Instruccions', onClose: () => { S.seen.instructions = true; St.save(); } });
  const show = () => {
    $('.envhead h2', el).textContent = pages[i][0]; $('.envbody', el).innerHTML = pages[i][1];
    $$('.dots i', el).forEach((d, k) => d.classList.toggle('on', k === i));
    $('[data-prev]', el).disabled = i === 0; $('[data-next]', el).innerHTML = i === pages.length - 1 ? `${ic('check')} Som-hi!` : `Següent ${ic('arrow')}`;
  };
  $('[data-prev]', el).onclick = () => { i--; show(); };
  $('[data-next]', el).onclick = () => { if (i === pages.length - 1) close(); else { i++; show(); fx.sound.play('open'); } };
  show();
}

/* ================================================================ consulta entre iguals */
function peerModal() {
  const S = St.get();
  if (!S.mode) S.mode = 'P1';
  const { el, close } = modal(`<h2>${ic('users')} Consulta un company</h2>
    <div class="seg wide" role="group"><button class="on" data-type="consult">He consultat un company</button><button data-type="help">He ajudat un company</button></div>
    ${currentItem ? `<p class="muted small">Tasca actual: ${esc(currentItem.label || currentItem.id)}</p>` : ''}
    <p class="muted small">Pregunta a la classe «qui té la taula ${S.taula}?»: tenen els mateixos exercicis que tu.</p>
    <label class="field">Amb qui?<input name="with" autofocus autocomplete="off" placeholder="Nom del company o companya"></label>
    <label class="field">Què heu aclarit?<textarea name="what" rows="3" placeholder="Una frase: p. ex. «la diferència entre signe i símptoma»"></textarea></label>
    <label class="check"><input type="checkbox" name="helped" checked> M'ha servit (o li ha servit)</label>
    <div class="row end"><button class="btn" data-ok>${ic('check')} Registra</button></div>`, { label: 'Consulta un company' });
  let type = 'consult';
  $$('[data-type]', el).forEach(b => b.onclick = () => { type = b.dataset.type; $$('[data-type]', el).forEach(x => x.classList.toggle('on', x === b)); });
  $('[data-ok]', el).onclick = () => {
    const w = $('[name=with]', el).value.trim(), what = $('[name=what]', el).value.trim();
    if (!w || !what) { fx.shake(el); toast('Escriu amb qui i què heu aclarit.', 'ko'); return; }
    St.addPeer({ type, with: w, what, helped: $('[name=helped]', el).checked, item: currentItem?.label || currentItem?.id || '' });
    close(); toast(`${ic('users')} Registrat. Bona feina en equip!`, 'ok'); fx.sound.play('bonus');
  };
}

/* ================================================================ glossari */
function glossaryModal() {
  const { el } = modal(`<h2>${ic('book')} Glossari</h2><div class="row"><input class="search" placeholder="Cerca un terme…" autofocus aria-label="Cerca"><div class="seg" role="group">${['Tots', 'RA1', 'RA2', 'RA3', 'RA4'].map((r, i) => `<button data-r="${r}" class="${i ? '' : 'on'}">${r}</button>`).join('')}</div></div><dl class="gloss"></dl>`, { cls: 'wide', label: 'Glossari' });
  let ra = 'Tots';
  const draw = () => {
    const q = $('.search', el).value.toLowerCase();
    $('.gloss', el).innerHTML = GLOSSARY.filter(([t, d, r]) => (ra === 'Tots' || r === ra) && (t + d).toLowerCase().includes(q))
      .map(([t, d, r]) => `<div><dt>${raPill(r)} ${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('') || '<p class="muted">Cap resultat.</p>';
  };
  $('.search', el).oninput = draw;
  $$('[data-r]', el).forEach(b => b.onclick = () => { ra = b.dataset.r; $$('[data-r]', el).forEach(x => x.classList.toggle('on', x === b)); draw(); });
  draw();
}

/* ================================================================ rúbrica */
export function rubricTable(rows) {
  return `<table class="rubric"><thead><tr><th>Criteri</th>${LEVELS.map(l => `<th style="--lv:${l.color}">${l.id}<small>${esc(l.name.replace('Assoliment ', ''))}</small></th>`).join('')}</tr></thead><tbody>
    ${rows.map(c => `<tr><th>${c.id} · ${esc(c.name)}${c.acc !== undefined ? `<small>${c.acc == null ? 'sense evidències' : pct(c.acc)}</small>` : ''}</th>${LEVELS.map(l => `<td class="${c.level === l.id ? 'hit' : ''}" style="--lv:${l.color}">${esc(c.desc[l.id])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function rubricModal() {
  modal(`<h2>${ic('list')} Rúbrica d'avaluació</h2><p>Nivells: <b>AE</b> ≥ 90 % · <b>AN</b> 75–89 % · <b>AS</b> 50–74 % · <b>NA</b> &lt; 50 %. C1–C6 es calculen amb les teves respostes; C7 (cooperació) la valida el professor amb les consultes registrades i la coavaluació.</p>${rubricTable(RUBRIC)}`, { cls: 'wide', label: 'Rúbrica' });
}

/* ================================================================ estadístiques */
export function statsHTML(mode) {
  const S = St.get(), log = mode ? St.logOf(mode) : S.log, opens = mode ? St.opensOf(mode) : S.opens;
  const ra = byRA(log), ca = byCA(log.filter(e => e.k === 'K')), g = grade(log, opens);
  const hits = log.filter(e => e.r === 'hit').length, miss = log.filter(e => e.r === 'miss').length, hints = log.filter(e => e.r === 'hint').length;
  const bar = (label, v, color) => `<div class="hbar"><span>${label}</span><i style="--w:${v == null ? 0 : Math.round(v * 100)}%;--c:${color}"></i><b>${pct(v)}</b></div>`;
  return `<div class="statgrid">
    <div class="kpis"><div><b>${g.final == null ? '—' : g.final.toFixed(1).replace('.', ',')}</b><span>nota provisional</span></div><div><b>${hits}</b><span>encerts</span></div><div><b>${miss}</b><span>errors</span></div><div><b>${hints}</b><span>pistes</span></div><div><b>${S.game.best}</b><span>millor ratxa</span></div><div><b>${St.peersOf(mode).length}</b><span>consultes i ajudes</span></div></div>
    <section><h4>Domini per RA</h4>${Object.entries(RA).map(([k, r]) => bar(`${k} · ${esc(r.name)}`, ra[k], r.color)).join('')}
      <h4>Components de la nota</h4>${bar('Coneixement (60 %)', g.K, '#22194d')}${bar('Actuació professional (25 %)', g.A, '#1f8a4c')}${bar('Respostes obertes (15 %)', g.W, '#b07a00')}</section>
    <section><h4>Per criteri d'avaluació</h4><table class="catab">${Object.entries(ca).sort().map(([k, v]) => `<tr><td>${raPill(v.ra)} ${k}</td><td>${esc(CA[k] || '')}</td><td><b>${pct(v.acc)}</b></td></tr>`).join('') || '<tr><td>Encara no hi ha dades.</td></tr>'}</table></section>
  </div>`;
}
function statsModal() {
  const S = St.get();
  const { el } = modal(`<h2>${ic('chart')} Estadístiques</h2><div class="seg" role="group"><button data-m="P1" class="${S.mode !== 'P2' ? 'on' : ''}">Farmàcia de guàrdia</button><button data-m="P2" class="${S.mode === 'P2' ? 'on' : ''}">Expedició pel cos</button></div><div class="statbody"></div>`, { cls: 'wide', label: 'Estadístiques' });
  const draw = m => { $('.statbody', el).innerHTML = statsHTML(m); };
  $$('[data-m]', el).forEach(b => b.onclick = () => { $$('[data-m]', el).forEach(x => x.classList.toggle('on', x === b)); draw(b.dataset.m); });
  draw(S.mode === 'P2' ? 'P2' : 'P1');
}

/* ================================================================ arrencada */
(async function boot() {
  await voice.init();
  const last = St.lastUser();
  if (last && St.load(last)) { const s = St.start(last); if (s.view?.screen === 'report' && !s.view.mode) s.view = { screen: 'home' }; }
  render();
})();
