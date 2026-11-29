// Taules 1–6: cada alumne té un número de taula a l'atzar. Els alumnes amb el mateix número reben exactament els mateixos
// exercicis; les altres taules en reben uns de semblants (mateix tipus i dificultat, ítems diferents).
// Una tasca pot portar:
//   alts: [ {...}, {...} ]  → la taula t fa servir alts[(t-1) % alts.length] (substitueix camps de la tasca)
//   n: 6                    → de la reserva (parts, items, pairs) se n'agafen n, sempre els mateixos per a la mateixa taula
import { seeded, hashStr, shuffle } from './grading.js';

export const TAULES = 6;
export const randomTaula = () => 1 + Math.floor(Math.random() * TAULES);

export function resolve(cfg, taula, uid = cfg.uid) {
  const t = Math.min(TAULES, Math.max(1, +taula || 1));
  let c = { ...cfg };
  if (Array.isArray(c.alts) && c.alts.length) { c = { ...c, ...c.alts[(t - 1) % c.alts.length] }; }
  delete c.alts;
  if (c.n && c.engine !== 'order') {
    const key = ['parts', 'items', 'pairs'].find(k => Array.isArray(c[k]) && c[k].length > c.n);
    if (key) {
      for (let tryNo = 0; tryNo < 20; tryNo++) {
        const pick = shuffle(c[key], seeded(hashStr(`${uid}|taula${t}|${tryNo}`))).slice(0, c.n);
        // a «classificar» totes les columnes han de tenir algun cromo
        if (c.engine === 'bins' && !c.bins.every((_, i) => pick.some(it => it[1] === i))) continue;
        // es manté l'ordre original de la reserva (més llegible)
        c[key] = c[key].filter(x => pick.includes(x));
        break;
      }
    }
  }
  delete c.n;
  return c;
}
