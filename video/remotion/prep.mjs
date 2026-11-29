// Prepara les càpsules: làmines SVG a public/ i src/timeline.json amb la durada real de cada frase (Piper).
import { writeFileSync, readFileSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { FIGURES } from '../../data/drawings.js';

for (const k of ['cell', 'front', 'back', 'abdomen']) {
  const F = FIGURES[k];
  const regions = Object.values(F.parts).filter(p => p.shape).map(p => p.shape.map(d => `<path d="${d}" fill="${F.regionFill}" stroke="#3a3252" stroke-width="2.2"${F.grid ? ' stroke-dasharray="8 6"' : ''}/>`).join('')).join('');
  writeFileSync(`public/fig-${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${F.viewBox}">${F.art}${regions}${F.overlay || ''}</svg>`);
}
const nar = JSON.parse(readFileSync('../narration.json', 'utf8'));
const out = {};
for (const [id, c] of Object.entries(nar)) {
  out[id] = { ...c, durations: c.lines.map((_, i) => {
    const f = `../../assets/audio/${id}-${i}.mp3`; copyFileSync(f, `public/audio/${id}-${i}.mp3`);
    return +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim();
  }) };
}
out.figures = Object.fromEntries(['cell', 'front', 'back', 'abdomen'].map(k => [k, { viewBox: FIGURES[k].viewBox, parts: Object.fromEntries(Object.entries(FIGURES[k].parts).map(([id, p]) => [id, { name: p.name, at: p.at }])) }]));
writeFileSync('src/timeline.json', JSON.stringify(out, null, 1));
console.log('ok', Object.keys(nar));
