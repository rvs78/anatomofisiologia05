// Informe A4 imprimible (spec REQ-09): nota, rúbrica, domini per RA i CA, estadístiques, decisions, respostes obertes,
// consultes entre iguals, coavaluació i validació del professor. Es desa en PDF amb la finestra d'impressió.
import { L, locale } from './i18n.js';
import * as St from './state.js';
import * as fx from './fx.js';
import { $, esc, ic, raPill, pct } from './ui.js';
import { PROPOSALS, RA, CA, WEIGHTS } from '../data/curriculum.js';
import { CASES } from '../data/cases.js';
import { STATIONS, BOSS } from '../data/stations.js';
import { grade, rubric, byRA, byCA, accuracy, qualif, formatTime, coopLevel } from './grading.js';
import { rubricTable } from './app.js';
import { VERDICT } from './engines.js';

const fmt = n => n == null ? '—' : n.toFixed(1).replace('.', ',');

export function render(host, api, mode) {
  const S = api.S, P = PROPOSALS[mode], log = St.logOf(mode), opens = St.opensOf(mode), peers = St.peersOf(mode);
  const g = grade(log, opens), rub = rubric(log, opens, peers), ra = byRA(log), ca = byCA(log.filter(e => e.k === 'K')), coop = coopLevel(peers);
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
      <div><span class="kicker">${L('MP0061 Anatomofisiologia i Patologia Bàsiques · CFGM Farmàcia i Parafarmàcia · FAR 1L', 'MP0061 Anatomofisiología y Patología Básicas · CFGM Farmacia y Parafarmacia · FAR 1L')}</span>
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
      <p class="small muted">${L(`C7 · Cooperació: ${coop.consults} consultes i ${coop.helps} ajudes registrades. El professor la valida amb la coavaluació.`, `C7 · Cooperación: ${coop.consults} consultas y ${coop.helps} ayudas registradas. El profesor la valida con la coevaluación.`)}</p></section>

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

    <section class="rsec two print-keep">
      ${L(`<div class="coeval"><h2>Coavaluació (l'omple el company)</h2>
        <p>Nom del company o companya (taula ___): ____________________________</p>
        <p>Ha consultat i escoltat abans de respondre: ☐ Sempre ☐ Sovint ☐ Poc ☐ Mai</p>
        <p>Ha ajudat i explicat amb paraules clares: ☐ Sempre ☐ Sovint ☐ Poc ☐ Mai</p>
        <p>Una cosa que ha fet bé: ________________________________________</p>
        <p>Una cosa que pot millorar: _____________________________________</p></div>
      <div class="coeval"><h2>Validació del professor</h2>
        <p>C7 · Cooperació: ☐ AE ☐ AN ☐ AS ☐ NA</p><p>Respostes obertes revisades: ☐ Sí</p><p>Nota final: ________</p><p>Signatura: ____________________</p></div>`, `<div class="coeval"><h2>Coevaluación (la rellena el compañero)</h2>
        <p>Nombre del compañero o compañera (mesa ___): ____________________________</p>
        <p>Ha consultado y escuchado antes de responder: ☐ Siempre ☐ A menudo ☐ Poco ☐ Nunca</p>
        <p>Ha ayudado y explicado con palabras claras: ☐ Siempre ☐ A menudo ☐ Poco ☐ Nunca</p>
        <p>Una cosa que ha hecho bien: ________________________________________</p>
        <p>Una cosa que puede mejorar: _____________________________________</p></div>
      <div class="coeval"><h2>Validación del profesor</h2>
        <p>C7 · Cooperación: ☐ AE ☐ AN ☐ AS ☐ NA</p><p>Respuestas abiertas revisadas: ☐ Sí</p><p>Nota final: ________</p><p>Firma: ____________________</p></div>`)}
    </section>
    <footer class="rfoot">${L('Gran Repàs · rvs78.github.io/anatomofisiologia05 · Il·lustracions generades amb IA a partir de les làmines de classe. Veus generades amb IA (Gemini TTS) i subtítols alineats amb Whisper.', 'Gran Repaso · rvs78.github.io/anatomofisiologia05 · Ilustraciones generadas con IA a partir de las láminas de clase. Voces generadas con IA (Gemini TTS) y subtítulos alineados con Whisper.')}</footer>
  </section>
  <aside class="no-print deliver card">
    <h3>${ic('upload')} ${L('Lliurament', 'Entrega')}</h3>${L("<ol><li>Demana al company que t'ompli la coavaluació (també es pot fer a mà sobre el PDF).</li><li>Prem <b>Desa en PDF</b> i tria «Desa com a PDF».</li><li>Puja el fitxer a la tasca de Google Classroom.</li></ol>", '<ol><li>Pide al compañero que te rellene la coevaluación (también se puede hacer a mano sobre el PDF).</li><li>Pulsa <b>Guardar en PDF</b> y elige «Guardar como PDF».</li><li>Sube el archivo a la tarea de Google Classroom.</li></ol>')}
    <div class="row"><button class="btn big" data-pdf>${ic('pdf')} ${L('Desa en PDF', 'Guardar en PDF')}</button><a class="btn ghost" href="https://classroom.google.com/" target="_blank" rel="noopener">${ic('upload')} Classroom</a>
      <button class="btn ghost" data-back>${ic('back')} ${mode === 'P1' ? L('Farmàcia', 'Farmacia') : L('Mapa', 'Mapa')}</button></div>
  </aside></div>`;
  fx.stamp($('.gradebig', host), 150);
  $('[data-pdf]', host).onclick = () => {
    const old = document.title;
    document.title = `${L('GranRepas', 'GranRepaso')}_${mode}_${S.email.split('@')[0]}_${fmt(g.final)}`;
    window.print(); setTimeout(() => { document.title = old; }, 1000);
  };
  $('[data-back]', host).onclick = () => api.go({ screen: mode.toLowerCase(), mode });
}
