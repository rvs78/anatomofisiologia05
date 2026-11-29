// Informe A4 imprimible (spec REQ-09): nota, rúbrica, domini per RA i CA, estadístiques, decisions, respostes obertes,
// consultes entre iguals, coavaluació i validació del professor. Es desa en PDF amb la finestra d'impressió.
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
      <div><span class="kicker">MP0061 Anatomofisiologia i Patologia Bàsiques · CFGM Farmàcia i Parafarmàcia · FAR 1L</span>
        <h1>Informe · Gran Repàs · ${esc(P.name)}</h1>
        <p><b>${esc(S.name)}</b> · ${esc(S.email)} · <b>taula ${S.taula}</b></p>
        <p class="muted">${new Date().toLocaleDateString('ca-ES', { day: 'numeric', month: 'long', year: 'numeric' })} · temps ${formatTime(t1 - t0)} · completat ${done} de ${total} (${Math.round(done / total * 100)} %)</p></div>
      <div class="gradebox"><b class="gradebig">${fmt(g.final)}</b><span>${qualif(g.final)}</span></div>
    </header>

    <section class="rsec"><h2>Nota</h2>
      <div class="comp">
        <div><span>Coneixement (${WEIGHTS.K * 100} %)</span><b>${pct(g.K)}</b></div>
        <div><span>Actuació professional (${WEIGHTS.A * 100} %)</span><b>${pct(g.A)}</b></div>
        <div><span>Respostes obertes (${WEIGHTS.W * 100} %)</span><b>${mode === 'P1' ? 'no n\'hi ha' : pct(g.W)}</b></div>
        <div><span>Punts de joc</span><b>${S.game.points}</b></div>
      </div>
      <p class="small muted">Nota = 1 + 9 × (0,60 · coneixement + 0,25 · actuació + 0,15 · respostes obertes)${mode === 'P1' ? '; a la Farmàcia, sense respostes obertes, els pesos es reparteixen entre coneixement i actuació (0,71 / 0,29)' : ''}. Encert = encerts ÷ (encerts + errors + ½ pistes). Resposta oberta = ½ conceptes clau detectats + ½ autoavaluació.${done < total ? ' <b>Proposta no acabada: la nota es calcula amb el que s\'ha fet.</b>' : ''}</p>
    </section>

    <section class="rsec"><h2>Rúbrica per competències</h2>${rubricTable(rub)}
      <p class="small muted">C7 · Cooperació: ${coop.consults} consultes i ${coop.helps} ajudes registrades. El professor la valida amb la coavaluació.</p></section>

    <section class="rsec two">
      <div><h2>Domini per RA</h2>${Object.entries(RA).map(([k, r]) => `<div class="hbar"><span>${k} · ${esc(r.name)}</span><i style="--w:${ra[k] == null ? 0 : Math.round(ra[k] * 100)}%;--c:${r.color}"></i><b>${pct(ra[k])}</b></div>`).join('')}
        <h3>Estadístiques</h3><table class="mini"><tr><td>Encerts</td><td>${hits}</td></tr><tr><td>Errors</td><td>${miss}</td></tr><tr><td>Pistes</td><td>${hints}</td></tr><tr><td>Millor ratxa</td><td>${S.game.best}</td></tr>${mode === 'P1' ? `<tr><td>Decisions perilloses</td><td>${dangers ? `<b class="ko">${dangers / 3}</b>` : '0'}</td></tr>` : ''}</table></div>
      <div><h2>Per criteri d'avaluació</h2><table class="catab">${Object.entries(ca).sort().map(([k, v]) => `<tr><td>${raPill(v.ra)} ${k}</td><td>${esc(CA[k])}</td><td><b>${pct(v.acc)}</b></td></tr>`).join('')}</table></div>
    </section>

    <section class="rsec"><h2>${mode === 'P1' ? 'Pacients atesos' : 'Estacions'}</h2>
      <table class="units"><thead><tr><th>${mode === 'P1' ? 'Pacient' : 'Estació'}</th><th>Encert</th><th>Temps</th>${mode === 'P1' ? '<th>Decisió</th>' : ''}</tr></thead><tbody>
      ${units.map(u => {
        const a = accuracy(log.filter(e => String(e.id).startsWith(u.id + '.')));
        const d = mode === 'P1' ? dec[`P1:${u.id}.decideix`] : null;
        return `<tr><td>${esc(u.name)}</td><td>${u.s ? pct(a) : '—'}</td><td>${u.s?.t1 ? formatTime(u.s.t1 - u.s.t0) : u.s ? 'en curs' : '—'}</td>${mode === 'P1' ? `<td>${d ? `<span class="verdict ${VERDICT[d.v][1]}">${VERDICT[d.v][0]}</span>` : '—'}</td>` : ''}</tr>`;
      }).join('')}</tbody></table></section>

    <section class="rsec"><h2>${mode === 'P1' ? 'Justificacions' : 'Respostes obertes'}</h2>
      ${mode === 'P1' ? '<p class="muted">A la Farmàcia de guàrdia les justificacions són de resposta tancada i compten com a actuació professional.</p>' : opens.length ? opens.map(o => `<article class="openans"><p class="q">${esc(o.prompt)}</p>${o.partner ? `<p class="small">Amb: <b>${esc(o.partner)}</b></p>` : ''}<blockquote>${esc(o.text)}</blockquote>
        <p class="small">Conceptes clau: ${Math.round(o.cov * 100)} % · autoavaluació: ${o.self.map(v => v === 1 ? 'sí' : v === 0.5 ? 'en part' : 'no').join(', ')} · <b>puntuació ${Math.round(o.score * 100)} %</b></p>
        <div class="teacherbox">Valoració del professor: ☐ Correcta ☐ Parcial ☐ Incorrecta · Observacions: ______________________________</div></article>`).join('') : '<p class="muted">Encara no hi ha respostes obertes.</p>'}
    </section>

    <section class="rsec"><h2>Consultes i ajuda entre iguals</h2>
      ${peers.length ? `<table class="mini wide"><thead><tr><th>Hora</th><th>Tipus</th><th>Amb</th><th>Què</th><th>Tasca</th></tr></thead>${peers.map(p => `<tr><td>${new Date(p.t).toLocaleTimeString('ca-ES', { hour: '2-digit', minute: '2-digit' })}</td><td>${p.type === 'help' ? 'He ajudat' : 'He consultat'}</td><td>${esc(p.with)}</td><td>${esc(p.what)}</td><td>${esc(p.item || '')}</td></tr>`).join('')}</table>` : '<p class="muted">No s\'ha registrat cap consulta.</p>'}
    </section>

    <section class="rsec two print-keep">
      <div class="coeval"><h2>Coavaluació (l'omple el company)</h2>
        <p>Nom del company o companya (taula ___): ____________________________</p>
        <p>Ha consultat i escoltat abans de respondre: ☐ Sempre ☐ Sovint ☐ Poc ☐ Mai</p>
        <p>Ha ajudat i explicat amb paraules clares: ☐ Sempre ☐ Sovint ☐ Poc ☐ Mai</p>
        <p>Una cosa que ha fet bé: ________________________________________</p>
        <p>Una cosa que pot millorar: _____________________________________</p></div>
      <div class="coeval"><h2>Validació del professor</h2>
        <p>C7 · Cooperació: ☐ AE ☐ AN ☐ AS ☐ NA</p><p>Respostes obertes revisades: ☐ Sí</p><p>Nota final: ________</p><p>Signatura: ____________________</p></div>
    </section>
    <footer class="rfoot">Gran Repàs · rvs78.github.io/anatomofisiologia05 · Il·lustracions generades amb IA a partir de les làmines de classe.</footer>
  </section>
  <aside class="no-print deliver card">
    <h3>${ic('upload')} Lliurament</h3><ol><li>Demana al company que t'ompli la coavaluació (també es pot fer a mà sobre el PDF).</li><li>Prem <b>Desa en PDF</b> i tria «Desa com a PDF».</li><li>Puja el fitxer a la tasca de Google Classroom.</li></ol>
    <div class="row"><button class="btn big" data-pdf>${ic('pdf')} Desa en PDF</button><a class="btn ghost" href="https://classroom.google.com/" target="_blank" rel="noopener">${ic('upload')} Classroom</a>
      <button class="btn ghost" data-back>${ic('back')} ${mode === 'P1' ? 'Farmàcia' : 'Mapa'}</button></div>
  </aside></div>`;
  fx.stamp($('.gradebig', host), 150);
  $('[data-pdf]', host).onclick = () => {
    const old = document.title;
    document.title = `GranRepas_${mode}_${S.email.split('@')[0]}_${fmt(g.final)}`;
    window.print(); setTimeout(() => { document.title = old; }, 1000);
  };
  $('[data-back]', host).onclick = () => api.go({ screen: mode.toLowerCase(), mode });
}
