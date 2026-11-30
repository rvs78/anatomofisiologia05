// Motors d'activitat (spec REQ-03). Cada motor rep (host, cfg, ctx):
//   ctx.hit(meta, el) · ctx.miss(meta, el, why) · ctx.setHint(fn) · ctx.done() · ctx.rnd() · ctx.saveOpen(o)
//   meta = { id, ra, ca, k } (k: K coneixement · A aplicació)
import * as A11y from './a11y.js';
import { L } from './i18n.js';
import { $, $$, esc, ic, dnd, figureSVG, raPill, toast, wait } from './ui.js';
import { FIGURES, partName } from '../data/drawings.js';
import { raOf } from '../data/curriculum.js';
import { shuffle, conceptCoverage, openScore } from './grading.js';
import * as fx from './fx.js';

const meta = (cfg, extra = {}) => ({ id: cfg.uid, ca: cfg.ca, ra: raOf(cfg.ca), k: cfg.kind || 'K', ...extra });
const nextBtn = (label = L('Continua', 'Continúa')) => `<div class="row end"><button class="btn" data-next>${label} ${ic('arrow')}</button></div>`;
const head = (cfg, text) => `<header class="taskhead"><p class="prompt">${raPill(raOf(cfg.ca))} ${text}</p></header>`;
const feedback = (ok, html) => `<div class="fb ${ok ? 'ok' : 'ko'}" role="status">${ic(ok ? 'check' : 'x')}<div>${html}</div></div>`;
function finish(host, ctx, label) {
  const b = document.createElement('div'); b.innerHTML = nextBtn(label); host.append(b.firstElementChild);
  const btn = $('[data-next]', host); btn.focus(); btn.onclick = () => ctx.done();
}

/* ------------------------------------------------------------------ test d'una resposta */
export function mcq(host, cfg, ctx) {
  let order = shuffle(cfg.options.map((t, i) => ({ t, i })), ctx.rnd);
  if (A11y.nese() && order.length >= 4) { const k = order.findIndex(o => o.i !== cfg.answer); order = order.filter((_, j) => j !== k); }
  host.innerHTML = `${head(cfg, esc(cfg.q))}<div class="options" role="group">${order.map(o =>
    `<button class="opt" data-i="${o.i}">${esc(o.t)}</button>`).join('')}</div><div class="fbslot"></div>`;
  let removed = 0;
  ctx.setHint(() => {
    const wrong = $$('.opt:not([disabled])', host).filter(b => +b.dataset.i !== cfg.answer);
    if (wrong.length <= 1 || removed >= 1) return null;
    wrong[0].disabled = true; wrong[0].classList.add('struck'); removed++;
    return L('He tret una opció incorrecta.', 'He quitado una opción incorrecta.');
  });
  $$('.opt', host).forEach(b => b.onclick = () => {
    const ok = +b.dataset.i === cfg.answer;
    $$('.opt', host).forEach(x => { x.disabled = true; if (+x.dataset.i === cfg.answer) x.classList.add('right'); });
    if (!ok) b.classList.add('wrong');
    ok ? ctx.hit(meta(cfg), b) : ctx.miss(meta(cfg), b);
    $('.fbslot', host).innerHTML = feedback(ok, `<strong>${ok ? L('Correcte!', '¡Correcto!') : L('No és correcte.', 'No es correcto.')}</strong> ${cfg.why ? esc(cfg.why) : `${L('La resposta és', 'La respuesta es')}: ${esc(cfg.options[cfg.answer])}.`}`);
    ctx.setHint(null); finish(host, ctx);
  });
}

/* ------------------------------------------------------------------ vertader o fals */
export function tf(host, cfg, ctx) {
  host.innerHTML = `${head(cfg, L('Vertader o fals?', '¿Verdadero o falso?'))}<ol class="tflist">${cfg.items.map(([s], i) => `
    <li data-i="${i}"><p>${esc(s)}</p><div class="tfbtns"><button class="btn small tfv" data-v="1" aria-label="${L('Vertader', 'Verdadero')}">V</button><button class="btn small tff" data-v="0" aria-label="${L('Fals', 'Falso')}">F</button></div><div class="tffb"></div></li>`).join('')}</ol>`;
  let left = cfg.items.length;
  ctx.setHint(null);
  $$('.tflist li', host).forEach(li => $$('button', li).forEach(b => b.onclick = () => {
    const [, v, why, ca] = cfg.items[+li.dataset.i];
    const ok = (b.dataset.v === '1') === v;
    $$('button', li).forEach(x => x.disabled = true); b.classList.add(ok ? 'right' : 'wrong');
    const m = meta(cfg, { id: `${cfg.uid}.${li.dataset.i}`, ...(ca ? { ca, ra: raOf(ca) } : {}) });
    ok ? ctx.hit(m, b) : ctx.miss(m, b);
    $('.tffb', li).innerHTML = feedback(ok, `<strong>${v ? L('Vertader', 'Verdadero') : L('Fals', 'Falso')}.</strong> ${esc(why || '')}`);
    if (--left === 0) finish(host, ctx);
  }));
}

/* ------------------------------------------------------------------ motor comú d'arrossegar */
function dragTask(host, cfg, ctx, { chips, accept, total, onHint }) {
  let placed = 0;
  const tray = $('.tray', host);
  tray.innerHTML = shuffle(chips, ctx.rnd).map(c => `<button class="chip" data-v="${esc(c.v)}" aria-pressed="false">${esc(c.t)}</button>`).join('');
  const place = (chip, target, viaHint = false) => {
    const res = accept(chip, target);
    if (res.ok) {
      chip.classList.add('used'); chip.disabled = true; target.classList.add('filled');
      res.fill?.(); fx.stick?.(target);
      if (!viaHint) ctx.hit(meta(cfg, res.meta || {}), target);
      if (++placed >= total) {
        ctx.setHint(null);
        // les paraules que sobren (distractors) queden marcades: ja no cal arrossegar-les
        const spare = $$('.chip:not(.used)', host);
        spare.forEach(c => { c.disabled = true; c.classList.add('spare'); });
        if (spare.length) tray.insertAdjacentHTML('beforeend', `<p class="spare-note">${L('Aquestes paraules sobraven: no anaven enlloc.', 'Estas palabras sobraban: no iban en ningún sitio.')}</p>`);
        wait(250).then(() => { cfg.why && host.insertAdjacentHTML('beforeend', feedback(true, esc(cfg.why))); finish(host, ctx); });
      }
    } else {
      fx.shake(chip); ctx.miss(meta(cfg, res.meta || {}), chip);
      if (res.why) toast(`${ic('x')} ${esc(res.why)}`, 'ko', 3200);
    }
  };
  dnd(host, (chip, target) => place(chip, target));
  ctx.setHint(() => { const r = onHint(); if (!r) return null; place(r.chip, r.target, true); return L('He col·locat un cromo per tu.', 'He colocado un cromo por ti.'); });
}

/* ------------------------------------------------------------------ classificar en columnes */
export function bins(host, cfg, ctx) {
  host.innerHTML = `${head(cfg, esc(cfg.prompt))}<div class="tray" aria-label="${L('Cromos per col·locar', 'Cromos para colocar')}"></div>
    <div class="bins">${cfg.bins.map((b, i) => `<section class="bin drop" data-v="${i}" tabindex="0" role="button" aria-label="${esc(b)}"><h4>${esc(b)}</h4><div class="binbody"></div></section>`).join('')}</div>`;
  const chips = cfg.items.map(([t, bin], i) => ({ t, v: `${i}` }));
  // els destins de columna es poden reutilitzar: no es marquen com a plens
  const accept = (chip, target) => {
    const [t, bin] = cfg.items[+chip.dataset.v];
    const ok = +target.dataset.v === bin;
    return { ok, meta: { id: `${cfg.uid}.${chip.dataset.v}` }, why: ok ? '' : L(`«${t}» no va a «${cfg.bins[+target.dataset.v]}».`, `«${t}» no va en «${cfg.bins[+target.dataset.v]}».`),
      fill: () => { $('.binbody', target).insertAdjacentHTML('beforeend', `<span class="placed">${esc(t)}</span>`); setTimeout(() => target.classList.remove('filled'), 0); } };
  };
  dragTask(host, cfg, ctx, { chips, accept, total: cfg.items.length,
    onHint: () => { const chip = $('.chip:not(.used)', host); if (!chip) return null; return { chip, target: $(`.bin[data-v="${cfg.items[+chip.dataset.v][1]}"]`, host) }; } });
}

/* ------------------------------------------------------------------ etiquetar una làmina */
export function label(host, cfg, ctx) {
  const fig = cfg.plate;
  host.innerHTML = `${head(cfg, esc(cfg.prompt || L('Arrossega cada nom al seu lloc.', 'Arrastra cada nombre a su lugar.')))}
    <div class="labelwrap"><div class="figbox">${figureSVG(fig, { mode: 'dots', parts: cfg.parts })}</div><div class="tray vertical"></div></div>
    <p class="muted small">${L('Arrossega el nom fins al punt, o toca el nom i després el punt.', 'Arrastra el nombre hasta el punto, o toca el nombre y después el punto.')}</p>`;
  const chips = cfg.parts.map(id => ({ t: partName(fig, id), v: id }));
  const accept = (chip, target) => {
    const ok = chip.dataset.v === target.dataset.v;
    return { ok, meta: { id: `${cfg.uid}.${chip.dataset.v}` }, why: ok ? '' : L(`Aquí no hi va «${partName(fig, chip.dataset.v)}».`, `Aquí no va «${partName(fig, chip.dataset.v)}».`),
      fill: () => { $('.dlabel', target).textContent = partName(fig, chip.dataset.v); target.setAttribute('aria-label', partName(fig, chip.dataset.v)); } };
  };
  dragTask(host, cfg, ctx, { chips, accept, total: cfg.parts.length,
    onHint: () => { const chip = $('.chip:not(.used)', host); return chip && { chip, target: $(`.drop[data-v="${chip.dataset.v}"]`, host) }; } });
}

/* ------------------------------------------------------------------ relacionar parelles */
export function match(host, cfg, ctx) {
  host.innerHTML = `${head(cfg, esc(cfg.prompt))}<div class="matchgrid">${cfg.pairs.map(([l], i) => `
    <div class="mrow"><span class="mterm">${esc(l)}</span><span class="drop mslot" data-v="${i}" tabindex="0" role="button" aria-label="${L('Significat de', 'Significado de')} ${esc(l)}">…</span></div>`).join('')}</div>
    <div class="tray"></div>`;
  const chips = cfg.pairs.map(([, r], i) => ({ t: r, v: `${i}` }));
  const accept = (chip, target) => {
    const ok = chip.dataset.v === target.dataset.v;
    return { ok, meta: { id: `${cfg.uid}.${target.dataset.v}` }, why: ok ? '' : L(`«${cfg.pairs[+chip.dataset.v][1]}» no correspon a «${cfg.pairs[+target.dataset.v][0]}».`, `«${cfg.pairs[+chip.dataset.v][1]}» no corresponde a «${cfg.pairs[+target.dataset.v][0]}».`),
      fill: () => { target.textContent = cfg.pairs[+chip.dataset.v][1]; } };
  };
  dragTask(host, cfg, ctx, { chips, accept, total: cfg.pairs.length,
    onHint: () => { const chip = $('.chip:not(.used)', host); return chip && { chip, target: $(`.mslot[data-v="${chip.dataset.v}"]`, host) }; } });
}

/* ------------------------------------------------------------------ ordenar una seqüència */
export function order(host, cfg, ctx) {
  host.innerHTML = `${head(cfg, esc(cfg.prompt))}<ol class="seq">${cfg.items.map((_, i) => `
    <li><span class="seqn">${i + 1}</span><span class="drop sslot" data-v="${i}" tabindex="0" role="button" aria-label="${L('Posició', 'Posición')} ${i + 1}">…</span></li>`).join('')}</ol>
    <div class="tray"></div>`;
  const chips = cfg.items.map((t, i) => ({ t, v: `${i}` }));
  const accept = (chip, target) => {
    const ok = chip.dataset.v === target.dataset.v;
    return { ok, meta: { id: `${cfg.uid}.${target.dataset.v}` }, why: ok ? '' : L(`«${cfg.items[+chip.dataset.v]}» no va a la posició ${+target.dataset.v + 1}.`, `«${cfg.items[+chip.dataset.v]}» no va en la posición ${+target.dataset.v + 1}.`),
      fill: () => { target.textContent = cfg.items[+chip.dataset.v]; } };
  };
  dragTask(host, cfg, ctx, { chips, accept, total: cfg.items.length,
    onHint: () => { const t = $('.sslot:not(.filled)', host); return t && { chip: $(`.chip[data-v="${t.dataset.v}"]`, host), target: t }; } });
}

/* ------------------------------------------------------------------ text amb buits */
export function cloze(host, cfg, ctx) {
  const answers = [];
  const html = esc(cfg.text).replace(/\{([^}]+)\}/g, (_, a) => { answers.push(a); return `<span class="drop gap" data-v="${answers.length - 1}" tabindex="0" role="button" aria-label="${L('Buit', 'Hueco')} ${answers.length}">……</span>`; });
  host.innerHTML = `${head(cfg, esc(cfg.prompt))}<p class="clozetext">${html}</p><div class="tray"></div>`;
  const chips = [...answers.map((t, i) => ({ t, v: `a${i}` })), ...(cfg.bank || []).map((t, i) => ({ t, v: `x${i}` }))];
  const textOf = v => v[0] === 'a' ? answers[+v.slice(1)] : cfg.bank[+v.slice(1)];
  const accept = (chip, target) => {
    const ok = textOf(chip.dataset.v) === answers[+target.dataset.v];
    return { ok, meta: { id: `${cfg.uid}.${target.dataset.v}` }, why: ok ? '' : L(`«${textOf(chip.dataset.v)}» no encaixa en aquest buit.`, `«${textOf(chip.dataset.v)}» no encaja en este hueco.`),
      fill: () => { target.textContent = answers[+target.dataset.v]; } };
  };
  dragTask(host, cfg, ctx, { chips, accept, total: answers.length,
    onHint: () => { const t = $('.gap:not(.filled)', host); if (!t) return null; const chip = $$('.chip:not(.used)', host).find(c => textOf(c.dataset.v) === answers[+t.dataset.v]); return chip && { chip, target: t }; } });
}

/* ------------------------------------------------------------------ tocar la regió del cos */
export function region(host, cfg, ctx) {
  const F = FIGURES[cfg.figure], need = new Set(cfg.answer);
  host.innerHTML = `${head(cfg, esc(cfg.prompt))}<div class="figbox regionbox">${figureSVG(cfg.figure, { mode: 'regions' })}</div>
    <p class="muted small">${cfg.figure === 'back' ? L("Vista posterior (d'esquena): la dreta del pacient és a la dreta de la pantalla.", 'Vista posterior (de espaldas): la derecha del paciente está a la derecha de la pantalla.') : cfg.figure === 'abdomen' ? L("L'abdomen es veu de cara: la dreta del pacient és a l'esquerra de la pantalla.", 'El abdomen se ve de frente: la derecha del paciente está a la izquierda de la pantalla.') : L("Vista anterior en posició anatòmica: la dreta del pacient és a l'esquerra de la pantalla.", 'Vista anterior en posición anatómica: la derecha del paciente está a la izquierda de la pantalla.')}</p><div class="fbslot"></div>`;
  const found = new Set();
  const pick = el => {
    const id = el.dataset.v;
    if (found.has(id)) return;
    if (need.has(id)) {
      found.add(id); $$(`.region[data-v="${id}"]`, host).forEach(r => r.classList.add('right'));
      ctx.hit(meta(cfg, { id: `${cfg.uid}.${id}` }), el);
      if (found.size === need.size) {
        ctx.setHint(null);
        $('.fbslot', host).innerHTML = feedback(true, `<strong>${cfg.answer.map(a => F.parts[a].name).join(L(' i ', ' y '))}.</strong> ${esc(cfg.why || '')}`);
        finish(host, ctx);
      } else toast(`${ic('check')} ${esc(F.parts[id].name)}. ${L('En falta una altra.', 'Falta otra.')}`, 'ok');
    } else if (cfg.accept?.[id]) {
      // regió acceptable però no demanada (p. ex., l'esternal dins l'escot): no resta, només orienta
      $$(`.region[data-v="${id}"]`, host).forEach(r => { r.classList.add('hinted'); setTimeout(() => r.classList.remove('hinted'), 900); });
      toast(`${ic('bulb')} ${esc(cfg.accept[id])}`, 'info', 3400);
    } else {
      $$(`.region[data-v="${id}"]`, host).forEach(r => { r.classList.add('wrong'); setTimeout(() => r.classList.remove('wrong'), 900); });
      ctx.miss(meta(cfg, { id: `${cfg.uid}.${id}` }), el);
      toast(`${ic('x')} ${L('Aquesta és la', 'Esta es la')} ${esc(F.parts[id].name.toLowerCase())}.`, 'ko', 2600);
    }
  };
  $('svg.figure', host).addEventListener('click', e => { if (!e.target.closest('.region')) toast(L('Toca just a sobre de la zona del cos (les zones tenen una vora puntejada).', 'Toca justo encima de la zona del cuerpo (las zonas tienen un borde punteado).'), 'info'); });
  $$('.region', host).forEach(r => { r.addEventListener('click', () => pick(r)); r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(r); } }); });
  ctx.setHint(() => {
    const id = [...need].find(a => !found.has(a)); if (!id) return null;
    $$(`.region[data-v="${id}"]`, host).forEach(r => { r.classList.add('hinted'); setTimeout(() => r.classList.remove('hinted'), 2200); });
    return L('Mira la zona que parpelleja.', 'Mira la zona que parpadea.');
  });
}

/* ------------------------------------------------------------------ pregunta oberta */
export function open(host, cfg, ctx) {
  const prev = ctx.previousOpen?.(cfg.uid);
  host.innerHTML = `${head(cfg, esc(cfg.prompt))}
    ${cfg.partner ? `<label class="field">${L('Nom del company o companya', 'Nombre del compañero o compañera')}<input name="partner" autocomplete="off" value="${esc(prev?.partner || '')}"></label>` : ''}
    <label class="field">${L('La teva resposta', 'Tu respuesta')}<textarea rows="6" name="ans" placeholder="${L('Escriu frases completes. Mínim 15 paraules.', 'Escribe frases completas. Mínimo 15 palabras.')}">${esc(prev?.text || '')}</textarea></label>
    <div class="row between"><span class="muted small words">0 ${L('paraules', 'palabras')}</span><button class="btn" data-send>${ic('check')} ${L('Envia la resposta', 'Envía la respuesta')}</button></div>
    <div class="selfeval" hidden></div>`;
  const ta = $('textarea', host), counter = $('.words', host);
  const count = () => (ta.value.trim().match(/\S+/g) || []).length;
  ta.oninput = () => { counter.textContent = `${count()} ${L('paraules', 'palabras')}`; };
  ta.oninput();
  ctx.setHint(() => `${L('Pensa en', 'Piensa en')}: ${cfg.concepts.map(g => g[0]).slice(0, 2).join(' · ')}…`);
  $('[data-send]', host).onclick = () => {
    if (count() < 15) { fx.shake(ta); toast(`${ic('x')} ${L('Escriu una mica més (mínim 15 paraules).', 'Escribe un poco más (mínimo 15 palabras).')}`, 'ko'); return; }
    if (cfg.partner && !$('[name=partner]', host).value.trim()) { toast(`${ic('x')} ${L('Escriu el nom del company o companya.', 'Escribe el nombre del compañero o compañera.')}`, 'ko'); return; }
    ta.readOnly = true; $('[data-send]', host).disabled = true; ctx.setHint(null);
    const { found, cov } = conceptCoverage(ta.value, cfg.concepts);
    const box = $('.selfeval', host); box.hidden = false;
    box.innerHTML = `<div class="covbar"><span>${L('Conceptes clau detectats', 'Conceptos clave detectados')}</span><b>${found.filter(Boolean).length} ${L('de', 'de')} ${found.length}</b><i style="--w:${Math.round(cov * 100)}%"></i></div>
      <details open class="model"><summary>${L('Resposta model', 'Respuesta modelo')}</summary><p>${esc(cfg.model)}</p></details>
      <h4>${L("Autoavalua't amb la llista de control", 'Autoevalúate con la lista de control')}</h4>
      <ul class="checklist">${cfg.checklist.map((c, i) => `<li><span>${esc(c)}</span><div class="seg" role="group" data-i="${i}">
        <button data-s="1">${L('Sí', 'Sí')}</button><button data-s="0.5">${L('En part', 'En parte')}</button><button data-s="0">${L('No', 'No')}</button></div></li>`).join('')}</ul>
      <div class="row end"><button class="btn" data-save>${ic('check')} ${L('Desa i continua', 'Guarda y continúa')}</button></div>`;
    const self = cfg.checklist.map(() => null);
    $$('.seg', box).forEach(g => $$('button', g).forEach(b => b.onclick = () => {
      $$('button', g).forEach(x => x.classList.toggle('on', x === b)); self[+g.dataset.i] = +b.dataset.s;
    }));
    $('[data-save]', box).onclick = () => {
      if (self.some(v => v == null)) { toast(`${ic('x')} ${L('Valora cada punt de la llista (Sí, En part o No).', 'Valora cada punto de la lista (Sí, En parte o No).')}`, 'ko'); $$('.seg', box).forEach((g, i) => self[i] == null && fx.shake(g)); return; }
      const score = openScore(cov, self);
      ctx.saveOpen({ id: cfg.uid, ca: cfg.ca, ra: raOf(cfg.ca), prompt: cfg.prompt, text: ta.value.trim(), cov, self, score, partner: cfg.partner ? $('[name=partner]', host).value.trim() : undefined });
      fx.sound.play(score >= 0.7 ? 'bonus' : 'hint');
      ctx.done();
    };
    box.scrollIntoView({ behavior: fx.reduced() ? 'auto' : 'smooth', block: 'start' });
  };
}

/* ------------------------------------------------------------------ test de diverses preguntes */
export function quiz(host, cfg, ctx) {
  let i = 0;
  const run = () => {
    const it = cfg.items[i];
    host.innerHTML = `<div class="quizbar"><span>${L('Pregunta', 'Pregunta')} ${i + 1} ${L('de', 'de')} ${cfg.items.length}</span><i style="--w:${Math.round(i / cfg.items.length * 100)}%"></i></div><div class="quizq"></div>`;
    mcq($('.quizq', host), { ...it, ca: it.ca || cfg.ca, kind: cfg.kind, uid: `${cfg.uid}.${i}` }, { ...ctx, done: () => { if (++i < cfg.items.length) run(); else ctx.done(); } });
  };
  run();
}

/* ------------------------------------------------------------------ decisió professional */
export const VERDICT = { best: [L('La millor decisió', 'La mejor decisión'), 'ok'], ok: [L('Acceptable, però millorable', 'Aceptable, pero mejorable'), 'mid'], bad: [L('Decisió incorrecta', 'Decisión incorrecta'), 'ko'], danger: [L('Decisió perillosa', 'Decisión peligrosa'), 'ko'] };
export function decide(host, cfg, ctx) {
  const opts = shuffle(cfg.options.map((o, i) => ({ ...o, i })), ctx.rnd);
  host.innerHTML = `${head({ ...cfg, ca: cfg.ca }, esc(cfg.prompt))}<div class="options decide">${opts.map(o => `<button class="opt" data-i="${o.i}">${esc(o.t)}</button>`).join('')}</div><div class="fbslot"></div>`;
  ctx.setHint(() => L("Pregunta't: hi ha algun signe d'alarma? Què pot fer el tècnic i què no?", 'Pregúntate: ¿hay algún signo de alarma? ¿Qué puede hacer el técnico y qué no?'));
  $$('.opt', host).forEach(b => b.onclick = () => {
    const o = cfg.options[+b.dataset.i], best = cfg.options.find(x => x.v === 'best');
    $$('.opt', host).forEach(x => { x.disabled = true; if (cfg.options[+x.dataset.i].v === 'best') x.classList.add('right'); });
    if (o.v !== 'best') b.classList.add(o.v === 'ok' ? 'mid' : 'wrong');
    const m = meta({ ...cfg, kind: 'A' });
    const seq = { best: ['hit', 'hit'], ok: ['hit', 'miss'], bad: ['miss', 'miss'], danger: ['miss', 'miss', 'miss'] }[o.v];
    seq.forEach((r, k) => (r === 'hit' ? ctx.hit : ctx.miss)({ ...m, id: `${cfg.uid}.${k}` }, b, o.v === 'danger' ? { danger: true } : undefined));
    ctx.saveDecision?.(cfg.uid, o.v, o.t);
    const [title, tone] = VERDICT[o.v];
    $('.fbslot', host).innerHTML = `<div class="fb ${tone}" role="status">${ic(o.v === 'best' ? 'check' : o.v === 'danger' ? 'alert' : 'x')}<div><strong>${title}.</strong> ${esc(o.why)}${o.v !== 'best' ? `<p class="small"><b>${L('Millor opció', 'Mejor opción')}:</b> ${esc(best.t)}</p>` : ''}</div></div>`;
    ctx.setHint(null); finish(host, ctx);
  });
}

/* ------------------------------------------------------------------ triar una o dues respostes correctes */
export function multi(host, cfg, ctx) {
  const opts = shuffle(cfg.options.map((o, i) => ({ ...o, i })), ctx.rnd), N = cfg.options.filter(o => o.ok).length;
  host.innerHTML = `${head(cfg, esc(cfg.prompt))}<p class="muted small">${L('Tria', 'Elige')} ${N === 1 ? `<b>1 ${L('resposta', 'respuesta')}</b>` : `<b>${N} ${L('respostes', 'respuestas')}</b>`} ${L('i prem «Comprova».', 'y pulsa «Comprueba».')}</p>
    <div class="options multi">${opts.map(o => `<button class="opt" data-i="${o.i}" aria-pressed="false">${ic('check', 'tick')}<span>${esc(o.t)}</span></button>`).join('')}</div>
    <div class="row end"><span class="muted small picked">0 ${L('de', 'de')} ${N}</span><button class="btn" data-check>${ic('check')} ${L('Comprova', 'Comprueba')}</button></div><div class="fbslot"></div>`;
  const chosen = new Set();
  ctx.setHint(() => { const k = cfg.options.findIndex((o, i) => o.ok && !chosen.has(i)); if (k < 0) return null; $(`.opt[data-i="${k}"]`, host)?.classList.add('hinted'); return L('Aquesta opció és correcta.', 'Esta opción es correcta.'); });
  $$('.opt', host).forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    if (chosen.has(i)) chosen.delete(i); else { if (chosen.size >= N) { if (N === 1) { chosen.clear(); $$('.opt', host).forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); }); } else { fx.shake(b); toast(L(`Només pots triar ${N} respostes. Desmarca'n una.`, `Solo puedes elegir ${N} respuestas. Desmarca una.`), 'info'); return; } } chosen.add(i); }
    b.classList.toggle('on', chosen.has(i)); b.setAttribute('aria-pressed', chosen.has(i));
    $('.picked', host).textContent = `${chosen.size} ${L('de', 'de')} ${N}`;
  });
  $('[data-check]', host).onclick = () => {
    if (chosen.size !== N) { fx.shake($('.options', host)); toast(L(`Tria ${N === 1 ? '1 resposta' : `${N} respostes`} abans de comprovar.`, `Elige ${N === 1 ? '1 respuesta' : `${N} respuestas`} antes de comprobar.`), 'info'); return; }
    ctx.setHint(null); $('[data-check]', host).remove();
    let good = 0;
    cfg.options.forEach((o, i) => {
      const b = $(`.opt[data-i="${i}"]`, host); b.disabled = true;
      const m = meta(cfg, { id: `${cfg.uid}.${i}` });
      if (o.ok) { b.classList.add('right'); if (chosen.has(i)) { ctx.hit(m, b); good++; } else ctx.miss(m, b); }
      else if (chosen.has(i)) { b.classList.add('wrong'); ctx.miss(m, b); }
      if (o.why && (o.ok || chosen.has(i))) b.insertAdjacentHTML('beforeend', `<small class="optwhy">${esc(o.why)}</small>`);
    });
    $('.fbslot', host).innerHTML = feedback(good === N, `<strong>${good === N ? L('Molt bé!', '¡Muy bien!') : good ? L('En part.', 'En parte.') : L('No és correcte.', 'No es correcto.')}</strong> ${good}/${N} ${L('correctes. Les respostes correctes estan marcades en verd.', 'correctas. Las respuestas correctas están marcadas en verde.')}`);
    finish(host, ctx);
  };
}

export const ENGINES = { mcq, tf, bins, label, match, order, cloze, region, open, quiz, decide, multi };
