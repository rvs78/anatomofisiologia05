// Informe A4 imprimible (spec REQ-09): nota, rúbrica, domini per RA i CA, estadístiques, decisions, respostes obertes,
// consultes entre iguals, coavaluació i validació del professor. Es desa en PDF amb la finestra d'impressió.
import { L, locale } from './i18n.js';
import * as St from './state.js';
import * as fx from './fx.js';
import { $, $$, esc, ic, raPill, pct, toast } from './ui.js';
import { PROPOSALS, RA, CA, WEIGHTS } from '../data/curriculum.js';
import { CASES } from '../data/cases.js';
import { STATIONS, BOSS } from '../data/stations.js';
import { grade, rubric, byRA, byCA, accuracy, qualif, formatTime, coopLevel, coevalDone, peerKey } from './grading.js';
import { rubricTable } from './app.js';
import { VERDICT } from './engines.js';
import * as A11y from './a11y.js';
import { AUTHOR } from './author.js';

const fmt = n => n == null ? '—' : n.toFixed(1).replace('.', ',');

export function render(host, api, mode) {
  const S = api.S, P = PROPOSALS[mode], log = St.logOf(mode), opens = St.opensOf(mode), peers = St.peersOf(mode);
  const ce = St.coevalOf(mode);
  const g = grade(log, opens), rub = rubric(log, opens, peers, ce), ra = byRA(log), ca = byCA(log.filter(e => e.k === 'K')), coop = coopLevel(peers, ce);
  const a11y = A11y.activeLabels();
  const units = mode === 'P1'
    ? S.P1.order?.map(id => CASES.find(c => c.id === id)).map(c => ({ name: `${c.name} · ${c.title}`, s: S.P1.cases[c.id], id: c.id })) || []
    : [...STATIONS, BOSS].map(st => ({ name: st.title, s: S.P2.st[st.id], id: st.id }));
  const done = units.filter(u => u.s?.done).length, total = units.length;
  const t0 = S[mode].t0, t1 = S[mode].t1 || Date.now();
  const hits = log.filter(e => e.r === 'hit').length, miss = log.filter(e => e.r === 'miss').length, hints = log.filter(e => e.r === 'hint').length;
  const dangers = log.filter(e => e.danger).length;
  const dec = S.decisions || {};

  host.innerHTML = `
  <div class="reportwrap">
  <section class="report sheet" id="report">
    <header class="rhead">
      <div><p class="modline"><b>${L('MP0061 · Anatomofisiologia i Patologia Bàsiques', 'MP0061 · Anatomofisiología y Patología Básicas')}</b><br>${L('CFGM Farmàcia i Parafarmàcia · grup FAR 1L · Institut FP Sanitària Vall d’Hebron (ISVH)', 'CFGM Farmacia y Parafarmacia · grupo FAR 1L · Institut FP Sanitària Vall d’Hebron (ISVH)')}</p>
        <h1>${L('Informe · Gran Repàs', 'Informe · Gran Repaso')} · ${esc(P.name)}</h1>
        <p><b>${esc(S.name)}</b> · ${esc(S.email)} · <b>${L('taula', 'mesa')} ${S.taula}</b></p>
        <p class="muted">${new Date().toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' })} · ${L('temps', 'tiempo')} ${formatTime(t1 - t0)} · ${L('completat', 'completado')} ${done} ${L('de', 'de')} ${total} (${Math.round(done / total * 100)} %)</p></div>
      <div class="gradebox"><b class="gradebig">${fmt(g.final)}</b><span>${qualif(g.final)}</span></div>
    </header>

    <section class="rsec"><h2>${L('Nota', 'Nota')}</h2>
      <div class="comp">
        <div><span>${L('Coneixement', 'Conocimiento')} (${WEIGHTS.K * 100} %)</span><b>${pct(g.K)}</b></div>
        <div><span>${L('Actuació professional', 'Actuación profesional')} (${WEIGHTS.A * 100} %)</span><b>${pct(g.A)}</b></div>
        <div><span>${L('Respostes obertes', 'Respuestas abiertas')} (${WEIGHTS.W * 100} %)</span><b>${mode === 'P1' ? L("no n'hi ha", 'no hay') : pct(g.W)}</b></div>
        <div><span>${L('Punts de joc', 'Puntos de juego')}</span><b>${S.game.points}</b></div>
      </div>
      <p class="small muted">${L('Nota = 1 + 9 × (0,60 · coneixement + 0,25 · actuació + 0,15 · respostes obertes)', 'Nota = 1 + 9 × (0,60 · conocimiento + 0,25 · actuación + 0,15 · respuestas abiertas)')}${mode === 'P1' ? L('; a la Farmàcia, sense respostes obertes, els pesos es reparteixen entre coneixement i actuació (0,71 / 0,29)', '; en la Farmacia, sin respuestas abiertas, los pesos se reparten entre conocimiento y actuación (0,71 / 0,29)') : ''}. ${L('Encert = encerts ÷ (encerts + errors + ½ pistes). Resposta oberta = ½ conceptes clau detectats + ½ autoavaluació.', 'Acierto = aciertos ÷ (aciertos + errores + ½ pistas). Respuesta abierta = ½ conceptos clave detectados + ½ autoevaluación.')}${done < total ? L(" <b>Proposta no acabada: la nota es calcula amb el que s'ha fet.</b>", ' <b>Propuesta no terminada: la nota se calcula con lo que se ha hecho.</b>') : ''}</p>
    </section>

    <section class="rsec"><h2>${L('Rúbrica per competències', 'Rúbrica por competencias')}</h2>${rubricTable(rub)}
      <p class="small muted">${L(`C7 · Cooperació: ${coop.consults} vegades m'han ajudat i ${coop.helps} he ajudat`, `C7 · Cooperación: ${coop.consults} veces me han ayudado y ${coop.helps} he ayudado`)}${coop.total ? L(` · coavaluacions fetes ${coop.total - coop.pending} de ${coop.total} (${pct(coop.coeval)}). C7 = ½ interaccions + ½ coavaluacions.`, ` · coevaluaciones hechas ${coop.total - coop.pending} de ${coop.total} (${pct(coop.coeval)}). C7 = ½ interacciones + ½ coevaluaciones.`) : L(" · sense interaccions registrades.", ' · sin interacciones registradas.')}</p>
      ${a11y.length ? `<p class="small"><b>${L('Adaptacions actives', 'Adaptaciones activas')}:</b> ${a11y.map(esc).join(' · ')}</p>` : ''}</section>

    <section class="rsec two">
      <div><h2>${L('Domini per RA', 'Dominio por RA')}</h2>${Object.entries(RA).map(([k, r]) => `<div class="hbar"><span>${k} · ${esc(r.name)}</span><i style="--w:${ra[k] == null ? 0 : Math.round(ra[k] * 100)}%;--c:${r.color}"></i><b>${pct(ra[k])}</b></div>`).join('')}
        <h3>${L('Estadístiques', 'Estadísticas')}</h3><table class="mini"><tr><td>${L('Encerts', 'Aciertos')}</td><td>${hits}</td></tr><tr><td>${L('Errors', 'Errores')}</td><td>${miss}</td></tr><tr><td>${L('Pistes', 'Pistas')}</td><td>${hints}</td></tr><tr><td>${L('Millor ratxa', 'Mejor racha')}</td><td>${S.game.best}</td></tr>${mode === 'P1' ? `<tr><td>${L('Decisions perilloses', 'Decisiones peligrosas')}</td><td>${dangers ? `<b class="ko">${dangers / 3}</b>` : '0'}</td></tr>` : ''}</table></div>
      <div><h2>${L("Per criteri d'avaluació", 'Por criterio de evaluación')}</h2><table class="catab">${Object.entries(ca).sort().map(([k, v]) => `<tr><td>${raPill(v.ra)} ${k}</td><td>${esc(CA[k])}</td><td><b>${pct(v.acc)}</b></td></tr>`).join('')}</table></div>
    </section>

    <section class="rsec"><h2>${mode === 'P1' ? L('Pacients atesos', 'Pacientes atendidos') : L('Estacions', 'Estaciones')}</h2>
      <table class="units"><thead><tr><th>${mode === 'P1' ? L('Pacient', 'Paciente') : L('Estació', 'Estación')}</th><th>${L('Encert', 'Acierto')}</th><th>${L('Temps', 'Tiempo')}</th>${mode === 'P1' ? `<th>${L('Decisió', 'Decisión')}</th>` : ''}</tr></thead><tbody>
      ${units.map(u => {
        const a = accuracy(log.filter(e => String(e.id).startsWith(u.id + '.')));
        const d = mode === 'P1' ? dec[`P1:${u.id}.decideix`] : null;
        return `<tr><td>${esc(u.name)}</td><td>${u.s ? pct(a) : '—'}</td><td>${u.s?.t1 ? formatTime(u.s.t1 - u.s.t0) : u.s ? L('en curs', 'en curso') : '—'}</td>${mode === 'P1' ? `<td>${d ? `<span class="verdict ${VERDICT[d.v][1]}">${VERDICT[d.v][0]}</span>` : '—'}</td>` : ''}</tr>`;
      }).join('')}</tbody></table></section>

    <section class="rsec"><h2>${mode === 'P1' ? L('Justificacions', 'Justificaciones') : L('Respostes obertes', 'Respuestas abiertas')}</h2>
      ${mode === 'P1' ? `<p class="muted">${L('A la Farmàcia de guàrdia les justificacions són de resposta tancada i compten com a actuació professional.', 'En la Farmacia de guardia las justificaciones son de respuesta cerrada y cuentan como actuación profesional.')}</p>` : opens.length ? opens.map(o => `<article class="openans"><p class="q">${esc(o.prompt)}</p>${o.partner ? `<p class="small">${L('Amb', 'Con')}: <b>${esc(o.partner)}</b></p>` : ''}<blockquote>${esc(o.text)}</blockquote>
        <p class="small">${L('Conceptes clau', 'Conceptos clave')}: ${Math.round(o.cov * 100)} % · ${L('autoavaluació', 'autoevaluación')}: ${o.self.map(v => v === 1 ? L('sí', 'sí') : v === 0.5 ? L('en part', 'en parte') : 'no').join(', ')} · <b>${L('puntuació', 'puntuación')} ${Math.round(o.score * 100)} %</b></p>
        <div class="teacherbox">${L('Valoració del professor: ☐ Correcta ☐ Parcial ☐ Incorrecta · Observacions', 'Valoración del profesor: ☐ Correcta ☐ Parcial ☐ Incorrecta · Observaciones')}: ______________________________</div></article>`).join('') : `<p class="muted">${L('Encara no hi ha respostes obertes.', 'Todavía no hay respuestas abiertas.')}</p>`}
    </section>

    <section class="rsec"><h2>${L('Consultes i ajuda entre iguals', 'Consultas y ayuda entre iguales')}</h2>
      ${peers.length ? `<table class="mini wide"><thead><tr><th>${L('Hora', 'Hora')}</th><th>${L('Tipus', 'Tipo')}</th><th>${L('Amb', 'Con')}</th><th>${L('Què', 'Qué')}</th><th>${L('Tasca', 'Tarea')}</th></tr></thead>${peers.map(p => `<tr><td>${new Date(p.t).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })}</td><td>${p.type === 'help' ? L('He ajudat', 'He ayudado') : L('He consultat', 'He consultado')}</td><td>${esc(p.with)}</td><td>${esc(p.what)}</td><td>${esc(p.item || '')}</td></tr>`).join('')}</table>` : `<p class="muted">${L("No s'ha registrat cap consulta.", 'No se ha registrado ninguna consulta.')}</p>`}
    </section>

    <section class="rsec print-keep" id="coevals">${coevalBlock(peers, ce)}</section>
    <section class="rsec print-keep">
      <div class="coeval"><h2>${L('Validació del professor', 'Validación del profesor')}</h2>
        <p>C7 · ${L('Cooperació', 'Cooperación')}: ☐ AE ☐ AN ☐ AS ☐ NA · ${L('Coavaluacions contrastades amb les dels companys', 'Coevaluaciones contrastadas con las de los compañeros')}: ☐ ${L('Sí', 'Sí')}</p><p>${L('Respostes obertes revisades', 'Respuestas abiertas revisadas')}: ☐ ${L('Sí', 'Sí')} · ${L('Nota final', 'Nota final')}: ________ · ${L('Signatura', 'Firma')}: ____________________</p></div>
    </section>
    <footer class="rfoot">${L('Gran Repàs', 'Gran Repaso')} · rvs78.github.io/anatomofisiologia05 · ${L('Autor', 'Autor')}: ${AUTHOR.name} · ${AUTHOR.school} · ${AUTHOR.email}</footer>
  </section>
  <aside class="no-print deliver card">
    <h3>${ic('upload')} ${L('Lliurament', 'Entrega')}</h3>${peers.length ? L(`<ol><li>Omple la <b>coavaluació</b> de cada pestanya (${peers.length}): una per cada vegada que has registrat una consulta o una ajuda.</li><li>Prem <b>Desa en PDF</b> i tria «Desa com a PDF».</li><li>Puja el fitxer a la tasca de Google Classroom.</li></ol>`, `<ol><li>Rellena la <b>coevaluación</b> de cada pestaña (${peers.length}): una por cada vez que has registrado una consulta o una ayuda.</li><li>Pulsa <b>Guardar en PDF</b> y elige «Guardar como PDF».</li><li>Sube el archivo a la tarea de Google Classroom.</li></ol>`) : L("<ol><li>No has registrat cap consulta ni ajuda: no hi ha coavaluacions.</li><li>Prem <b>Desa en PDF</b> i tria «Desa com a PDF».</li><li>Puja el fitxer a la tasca de Google Classroom.</li></ol>", '<ol><li>No has registrado ninguna consulta ni ayuda: no hay coevaluaciones.</li><li>Pulsa <b>Guardar en PDF</b> y elige «Guardar como PDF».</li><li>Sube el archivo a la tarea de Google Classroom.</li></ol>')}
    ${coop.pending ? `<p class="small ko" data-pendnote>${coop.pending === 1 ? L('Falta 1 coavaluació per poder desar el PDF.', 'Falta 1 coevaluación para poder guardar el PDF.') : L(`Falten ${coop.pending} coavaluacions per poder desar el PDF.`, `Faltan ${coop.pending} coevaluaciones para poder guardar el PDF.`)}</p>` : ''}
    <div class="row"><button class="btn big" data-pdf>${ic('pdf')} ${L('Desa en PDF', 'Guardar en PDF')}</button><a class="btn ghost" href="https://classroom.google.com/" target="_blank" rel="noopener">${ic('upload')} Classroom</a>
      <button class="btn ghost" data-back>${ic('back')} ${mode === 'P1' ? L('Farmàcia', 'Farmacia') : L('Mapa', 'Mapa')}</button></div>
  </aside></div>`;
  fx.stamp($('.gradebig', host), 150);
  const print = () => {
    const old = document.title;
    document.title = `${L('GranRepas', 'GranRepaso')}_${mode}_${S.email.split('@')[0]}_${fmt(g.final)}`;
    window.print(); setTimeout(() => { document.title = old; }, 1000);
  };
  const tabs = $('[data-ctabs]', host);
  const show = k => {
    $$('[data-ctab]', host).forEach(b => { const on = b.dataset.ctab === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    $$('[data-cpanel]', host).forEach(f => { f.hidden = f.dataset.cpanel !== k; });
  };
  const firstPending = () => peers.find(p => !coevalDone(St.coevalOf(mode)[peerKey(p)]));
  const read = f => {
    const val = n => { const r = $(`input[name="${n}"]:checked`, f); return r ? +r.value : null; };
    return { role: $('input[name=crole]:checked', f)?.value || null, name: $('[name=cname]', f).value.trim(), taula: $('[name=ctaula]', f).value.trim(), a: val('ca'), b: val('cb'), why: $('[name=cwhy]', f).value.trim() };
  };
  const commit = f => {
    const v = read(f), msg = $('[data-cmsg]', f);
    if (!v.role || !v.name || v.a == null || v.b == null) { msg.textContent = L('Falta triar el rol, escriure el nom i fer les dues valoracions.', 'Falta elegir el rol, escribir el nombre y hacer las dos valoraciones.'); msg.className = 'small ko'; fx.shake(f); return false; }
    St.setCoeval(mode, f.dataset.cpanel, v); return true;
  };
  const rerender = k => { render(host, api, mode); const n = $('#coevals', host); if (k) { $(`[data-ctab="${k}"]`, host)?.click(); n?.scrollIntoView({ block: 'start' }); } };
  const tryPrint = () => {
    const p = firstPending();
    if (p) { toast(L('Abans de desar el PDF, completa totes les coavaluacions.', 'Antes de guardar el PDF, completa todas las coevaluaciones.'), 'ko'); show(peerKey(p)); $('#coevals', host).scrollIntoView({ block: 'start', behavior: fx.reduced() ? 'auto' : 'smooth' }); return; }
    print();
  };
  $('[data-pdf]', host).onclick = tryPrint;
  if (tabs) {
    $$('[data-ctab]', host).forEach(b => b.onclick = () => show(b.dataset.ctab));
    tabs.onkeydown = e => {
      const all = $$('[data-ctab]', host), i = all.findIndex(b => b.classList.contains('on'));
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      const b = all[(i + d + all.length) % all.length]; show(b.dataset.ctab); b.focus();
    };
    $$('[data-cpanel]', host).forEach(f => {
      // els ítems canvien segons el rol: valoro qui m'ha ajudat o el company que he ajudat
      $$('input[name=crole]', f).forEach(r => r.onchange = () => { const q = QUESTIONS(r.value); $('[data-qa]', f).textContent = q[0]; $('[data-qb]', f).textContent = q[1]; $('[data-whom]', f).textContent = WHOM(r.value); });
      $('[data-csave]', f).onclick = () => { if (!commit(f)) return; const p = firstPending(); toast(p ? L('Desada. Passa a la pestanya següent.', 'Guardada. Pasa a la pestaña siguiente.') : L('Totes les coavaluacions fetes: ja pots desar el PDF.', 'Todas las coevaluaciones hechas: ya puedes guardar el PDF.'), 'ok'); rerender(p ? peerKey(p) : f.dataset.cpanel); };
      $('[data-csaveprint]', f).onclick = () => { if (!commit(f)) return; rerender(f.dataset.cpanel); setTimeout(() => $('[data-pdf]', host).click(), 80); };
    });
    const p = firstPending(); show(p ? peerKey(p) : peerKey(peers[0]));
  }
  $('[data-back]', host).onclick = () => api.go({ screen: mode.toLowerCase(), mode });
}

const SCALE = () => [L('Molt', 'Mucho'), L('Bastant', 'Bastante'), L('Poc', 'Poco'), L('Gens', 'Nada')];
/** Ítems segons el rol: si m'han ajudat, valoro qui m'ha aconsellat; si he ajudat, valoro el company que he ajudat. */
const QUESTIONS = role => role === 'help'
  ? [L("M'ha escoltat i m'ha preguntat el que no entenia", 'Me ha escuchado y me ha preguntado lo que no entendía'), L("Després de l'explicació, ho ha intentat fer per si mateix", 'Después de la explicación, lo ha intentado hacer por sí mismo')]
  : [L("M'ha explicat les coses amb paraules clares", 'Me ha explicado las cosas con palabras claras'), L("M'ha ajudat a entendre-ho, no només m'ha dit la resposta", 'Me ha ayudado a entenderlo, no solo me ha dicho la respuesta')];
const WHOM = role => role === 'help' ? L('Valores el company o companya que has ajudat', 'Valoras al compañero o compañera que has ayudado') : L("Valores el company o companya que t'ha aconsellat", 'Valoras al compañero o compañera que te ha aconsejado');

/** Coavaluació de l'alumne: una pestanya per cada interacció registrada amb «Consulta un company». Totes surten al PDF. */
function coevalBlock(peers, ces) {
  const h = `<h2>${L('Coavaluació', 'Coevaluación')}</h2>`;
  if (!peers.length) return `<div class="coeval off">${h}<p class="muted">${L("No has registrat cap consulta ni cap ajuda amb el botó «Consulta un company»: no hi ha coavaluacions. C7 queda sense evidències.", 'No has registrado ninguna consulta ni ayuda con el botón «Consulta a un compañero»: no hay coevaluaciones. C7 queda sin evidencias.')}</p></div>`;
  const time = p => new Date(p.t).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
  const tabs = peers.map((p, i) => { const k = peerKey(p), d = coevalDone(ces[k]);
    return `<button type="button" role="tab" class="ctab${d ? ' done' : ''}" data-ctab="${k}" aria-controls="cp-${k}" id="ct-${k}">${d ? ic('check') : `<b>${i + 1}</b>`}<span>${esc((ces[k]?.name || p.with || '').split(' ')[0] || L('Company', 'Compañero'))}</span><small>${time(p)}</small></button>`; }).join('');
  const panels = peers.map((p, i) => {
    const k = peerKey(p), c = ces[k] || {}, role = c.role || p.type, q = QUESTIONS(role), d = coevalDone(c);
    const radios = (n, v) => SCALE().map((t, j) => `<label class="cradio"><input type="radio" name="${n}" value="${j}"${v === j ? ' checked' : ''}> ${t}</label>`).join(' ');
    return `<form class="coeval on cpanel" role="tabpanel" id="cp-${k}" aria-labelledby="ct-${k}" data-cpanel="${k}" onsubmit="return false">
      <p class="cmeta"><b>${L('Interacció', 'Interacción')} ${i + 1} ${L('de', 'de')} ${peers.length}</b> · ${time(p)}${p.item ? ` · ${esc(p.item)}` : ''} · «${esc(p.what)}»</p>
      <fieldset><legend>${L('Què va passar?', '¿Qué pasó?')}</legend>
        <label class="cradio"><input type="radio" name="crole" value="consult"${role === 'consult' ? ' checked' : ''}> ${L("M'han ajudat (he consultat)", 'Me han ayudado (he consultado)')}</label>
        <label class="cradio"><input type="radio" name="crole" value="help"${role === 'help' ? ' checked' : ''}> ${L('He ajudat jo', 'He ayudado yo')}</label></fieldset>
      <p class="small muted" data-whom>${WHOM(role)}</p>
      <div class="cline"><label>${L('Nom i cognom del company o companya', 'Nombre y apellido del compañero o compañera')} <input name="cname" autocomplete="off" value="${esc(c.name || p.with || '')}"></label>
        <label class="ctaula">${L('Taula', 'Mesa')} <input name="ctaula" inputmode="numeric" maxlength="2" value="${esc(c.taula || '')}"></label></div>
      <fieldset><legend data-qa>${q[0]}</legend>${radios('ca', c.a)}</fieldset>
      <fieldset><legend data-qb>${q[1]}</legend>${radios('cb', c.b)}</fieldset>
      <label class="cblock">${L('Per què? Explica-ho amb una frase', '¿Por qué? Explícalo con una frase')}<textarea name="cwhy" rows="2">${esc(c.why || '')}</textarea></label>
      <div class="row no-print"><button type="button" class="btn ghost" data-csave>${ic('check')} ${L('Desa', 'Guardar')}</button><button type="button" class="btn" data-csaveprint>${ic('pdf')} ${L('Desa i descarrega', 'Guardar y descargar')}</button>
        <span data-cmsg class="small${d ? ' ok' : ''}">${d ? (d === 1 ? L('Desada i argumentada.', 'Guardada y argumentada.') : L("Desada. Si l'argumentes amb una frase, compta més.", 'Guardada. Si la argumentas con una frase, cuenta más.')) : ''}</span></div>
    </form>`;
  }).join('');
  return `<div class="coevals">${h}
    <p class="small muted no-print">${L("Fes-ne una per cada vegada que has premut «Consulta un company». Identifica el company i valora'l segons si t'ha aconsellat o si l'has ajudat tu. Sense totes les coavaluacions no es pot desar el PDF.", 'Haz una por cada vez que has pulsado «Consulta a un compañero». Identifica al compañero y valóralo según si te ha aconsejado o si le has ayudado tú. Sin todas las coevaluaciones no se puede guardar el PDF.')}</p>
    <div class="ctabs no-print" role="tablist" data-ctabs aria-label="${L('Coavaluacions', 'Coevaluaciones')}">${tabs}</div>${panels}</div>`;
}
