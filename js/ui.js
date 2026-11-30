// Utilitats de DOM, icones, finestres modals i arrossegar-i-deixar multimodal (ratolí, dit, toc-toc i teclat).
import { L } from './i18n.js';
import { FIGURES } from '../data/drawings.js';
import { RA } from '../data/curriculum.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const ic = (name, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
export const raPill = ra => ra && RA[ra] ? `<span class="rapill" style="--ra:${RA[ra].color}" title="${esc(RA[ra].name)}">${ra}</span>` : '';
export const raPills = list => (list || []).map(raPill).join('');
export const pct = v => v == null ? '—' : `${Math.round(v * 100)} %`;
export const wait = ms => new Promise(r => setTimeout(r, ms));

export function toast(html, tone = 'info', ms = 2600) {
  let box = $('#toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.append(box); }
  while (box.children.length >= 2) box.firstElementChild.remove();
  const el = document.createElement('div'); el.className = `toast ${tone}`; el.innerHTML = html; box.append(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, ms);
}

/** Finestra modal. Retorna { el, close }. onClose s'executa en tancar. */
export function modal(html, { cls = '', onClose, label = '' } = {}) {
  const prev = document.activeElement;
  const wrap = document.createElement('div');
  wrap.className = 'modalwrap';
  wrap.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true" aria-label="${esc(label)}" tabindex="-1">
    <button class="iconbtn close" data-close aria-label="${L('Tanca', 'Cerrar')}">${ic('x')}</button>${html}</div>`;
  document.body.append(wrap);
  const el = $('.modal', wrap);
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); prev?.focus?.(); onClose?.(); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  wrap.addEventListener('click', e => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
  requestAnimationFrame(() => (el.querySelector('[autofocus]') || el).focus());
  return { el, close };
}

/* ---------------------------------------------------------------- Figures (làmines) */
/**
 * SVG d'una figura. opts.mode: 'dots' (punts de deixada per label) | 'regions' (formes clicables) | 'plain'.
 * opts.parts: ids que es mostren com a punts. Retorna HTML.
 */
export function figureSVG(figKey, { mode = 'plain', parts = [], cls = '' } = {}) {
  const F = FIGURES[figKey];
  const layer = mode === 'regions' ? Object.entries(F.parts).filter(([, p]) => p.shape).map(([id, p]) => p.shape.map(d =>
    `<path class="region" d="${d}" data-v="${id}" tabindex="0" role="button" aria-label="${esc(p.name)}"/>`).join('')).join('') : '';
  const dots = mode === 'dots' ? parts.map(id => {
    const [x, y] = F.parts[id].at;
    return `<g class="drop dot" data-v="${id}" tabindex="0" role="button" aria-label="${L('Lloc buit', 'Lugar vacío')}" transform="translate(${x} ${y})">
      <circle class="halo" r="26"/><circle class="core" r="11"/><text class="dlabel" y="-20" text-anchor="middle"></text></g>`;
  }).join('') : '';
  return `<svg class="figure ${cls} photo fig-${figKey}" viewBox="${F.viewBox}" role="img" aria-label="${esc(F.title)}">${F.art}${layer}${F.overlay || ''}${dots}</svg>`;
}

/* ---------------------------------------------------------------- Arrossegar i deixar */
/**
 * Fa que els .chip de `root` es puguin portar als .drop de `root`.
 * accept(chip, target) → true si l'encert és correcte (el cromo s'hi queda) o false (torna a la safata).
 * Toc-toc: tocar un cromo el selecciona; tocar un destí el deixa. Teclat: Enter/Espai fan el mateix.
 * Els punts SVG accepten deixades a menys de `tol` píxels de pantalla del centre.
 */
export function dnd(root, accept, { tol = 34 } = {}) {
  let sel = null, drag = null, suppressClick = false;
  const select = chip => {
    $$('.chip.sel', root).forEach(c => { c.classList.remove('sel'); c.setAttribute('aria-pressed', 'false'); });
    sel = chip && chip !== sel ? chip : null;
    if (sel) { sel.classList.add('sel'); sel.setAttribute('aria-pressed', 'true'); }
    root.classList.toggle('placing', !!sel);
  };
  const targets = () => $$('.drop:not(.filled)', root);
  const nearest = (x, y) => {
    let best = null, bd = Infinity;
    const tray = root.querySelector('.tray'), tr = tray && getComputedStyle(tray).position === 'sticky' ? tray.getBoundingClientRect() : null;
    if (tr && y >= tr.top && y <= tr.bottom && x >= tr.left && x <= tr.right) return null; // el dit és sobre la safata
    for (const t of targets()) {
      const r = t.getBoundingClientRect();
      const inside = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, d = Math.hypot(x - cx, y - cy);
      const lim = t.classList.contains('dot') ? tol : 0;
      if ((inside && !t.classList.contains('dot')) || d <= Math.max(lim, t.classList.contains('dot') ? r.width / 2 + 6 : 0)) {
        if (d < bd) { bd = d; best = t; }
      }
    }
    return best;
  };
  const tryPlace = (chip, target) => { if (!chip || !target) return; select(null); accept(chip, target); };

  root.addEventListener('pointerdown', e => {
    const chip = e.target.closest('.chip:not(.used):not(.spare)');
    if (!chip || !root.contains(chip) || e.button > 0) return;
    const r = chip.getBoundingClientRect();
    drag = { chip, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false, ghost: null, id: e.pointerId };
    chip.setPointerCapture?.(e.pointerId);
  });
  root.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      const g = drag.chip.cloneNode(true); g.classList.add('ghost'); g.removeAttribute('id');
      g.style.width = drag.chip.offsetWidth + 'px'; document.body.append(g); drag.ghost = g; drag.chip.classList.add('lifting');
    }
    drag.ghost.style.transform = `translate(${e.clientX - drag.dx}px, ${e.clientY - drag.dy}px)`;
    // desplaçament automàtic: a prop de les vores (o sobre la safata fixa del mòbil) la pàgina es mou sola
    drag.lastX = e.clientX; drag.lastY = e.clientY;
    if (!drag.auto) drag.auto = requestAnimationFrame(function step() {
      if (!drag) return;
      const trayTop = (() => { const t = root.querySelector('.tray'); const r = t && getComputedStyle(t).position === 'sticky' ? t.getBoundingClientRect() : null; return r ? r.top : innerHeight; })();
      const y = drag.lastY, edge = 70, bottom = Math.min(innerHeight, trayTop + 10);
      if (y < trayTop - 20) drag.out = true; // cap avall només un cop el dit ha sortit de la safata
      const dy = y < edge ? -Math.ceil((edge - y) / 5) : drag.out && y > bottom - edge ? Math.ceil((y - (bottom - edge)) / 5) : 0;
      if (dy) {
        window.scrollBy(0, Math.max(-18, Math.min(18, dy)));
        const t = nearest(drag.lastX, drag.lastY);
        $$('.drop.hover', root).forEach(d => d !== t && d.classList.remove('hover')); t?.classList.add('hover');
      }
      drag.auto = requestAnimationFrame(step);
    });
    const t = nearest(e.clientX, e.clientY);
    $$('.drop.hover', root).forEach(d => d !== t && d.classList.remove('hover'));
    t?.classList.add('hover');
  });
  const end = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (d.auto) cancelAnimationFrame(d.auto);
    d.chip.classList.remove('lifting'); d.ghost?.remove();
    $$('.drop.hover', root).forEach(x => x.classList.remove('hover'));
    if (!d.moved) return; // un toc sense moure és un «click»: el gestiona el listener de click
    suppressClick = true; setTimeout(() => { suppressClick = false; }, 50);
    const t = nearest(e.clientX, e.clientY);
    if (t) tryPlace(d.chip, t);
  };
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', e => { if (drag) { if (drag.auto) cancelAnimationFrame(drag.auto); drag.ghost?.remove(); drag.chip.classList.remove('lifting'); drag = null; } });
  root.addEventListener('click', e => {
    if (suppressClick) return;
    const chip = e.target.closest('.chip:not(.used):not(.spare)');
    if (chip && root.contains(chip)) { select(chip); return; }
    if (!sel) return;
    const hit = e.target.closest('.drop:not(.filled)');
    // amb punts molt junts, guanya el més proper al lloc on s'ha tocat
    const t = (e.clientX || e.clientY) ? (nearest(e.clientX, e.clientY) || hit) : hit;
    if (t && root.contains(t)) tryPlace(sel, t);
  });
  root.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const chip = e.target.closest('.chip:not(.used):not(.spare)'), t = e.target.closest('.drop:not(.filled)');
    if (chip) { setTimeout(() => { if (sel) targets()[0]?.focus?.(); }, 0); return; } // el botó ja dispara «click»
    if (t && sel) { e.preventDefault(); tryPlace(sel, t); }
  });
  return { select };
}
