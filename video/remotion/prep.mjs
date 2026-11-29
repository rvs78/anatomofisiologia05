// Prepara les càpsules: làmines SVG a public/ i src/timeline.json amb la durada real de cada frase (Piper).
import { writeFileSync, readFileSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { FIGURES } from '../../data/drawings.js';

// làmines realistes: es copien les imatges i s'exporta el viewBox i la posició de la imatge
const IMGS = { cell: 'cellula', front: 'cos-anterior', back: 'cos-posterior', abdomen: 'abdomen' };
for (const v of Object.values(IMGS)) copyFileSync(`../../assets/img/${v}.webp`, `public/${v}.webp`);
const nar = JSON.parse(readFileSync('../narration.json', 'utf8'));
const out = {};
for (const [id, c] of Object.entries(nar)) {
  out[id] = { ...c, durations: c.lines.map((_, i) => {
    const f = `../../assets/audio/${id}-${i}.mp3`; copyFileSync(f, `public/audio/${id}-${i}.mp3`);
    return +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim();
  }) };
}
out.figures = Object.fromEntries(Object.entries(IMGS).map(([k, file]) => {
  const m = FIGURES[k].art.match(/x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)"/).slice(1).map(Number);
  return [k, { viewBox: FIGURES[k].viewBox, img: { file: `${file}.webp`, x: m[0], y: m[1], w: m[2], h: m[3] }, grid: !!FIGURES[k].grid,
    parts: Object.fromEntries(Object.entries(FIGURES[k].parts).map(([id, p]) => [id, { name: p.name, at: p.at }])) }];
}));
writeFileSync('src/timeline.json', JSON.stringify(out, null, 1));
console.log('ok', Object.keys(nar));
