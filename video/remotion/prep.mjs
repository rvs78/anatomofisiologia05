// Prepara les càpsules: làmines a public/ i src/timeline.json amb la durada real i els subtítols (Whisper) de cada frase.
// Veus: assets/audio/<idioma>/<càpsula>-<i>.mp3 (Gemini TTS, tallades amb tools/build_voices.py).
import { writeFileSync, readFileSync, copyFileSync, mkdirSync } from 'node:fs';
import { localized } from '../../data/drawings.js';

const IMGS = { cell: 'cellula', front: 'cos-anterior', back: 'cos-posterior', abdomen: 'abdomen' };
for (const v of Object.values(IMGS)) copyFileSync(`../../assets/img/${v}.webp`, `public/${v}.webp`);
mkdirSync('public/audio', { recursive: true });
const nar = JSON.parse(readFileSync('../narration.json', 'utf8'));
const man = { ca: JSON.parse(readFileSync('../../assets/audio/ca/manifest.json', 'utf8')), es: JSON.parse(readFileSync('../../assets/audio/es/manifest.json', 'utf8')) };
const out = {};
for (const [id, c] of Object.entries(nar)) {
  const lang = c.lang || 'ca', base = id.replace(/-es$/, '');
  const files = c.lines.map((_, i) => man[lang].files[`${base}-${i}`]);
  c.lines.forEach((_, i) => copyFileSync(`../../assets/audio/${lang}/${base}-${i}.mp3`, `public/audio/${id}-${i}.mp3`));
  out[id] = { ...c, lang, base, durations: files.map(f => f.d), cues: files.map(f => f.cues) };
}
const figs = lang => { const F = localized(lang); return Object.fromEntries(Object.entries(IMGS).map(([k, file]) => {
  const m = F[k].art.match(/x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)"/).slice(1).map(Number);
  return [k, { viewBox: F[k].viewBox, img: { file: `${file}.webp`, x: m[0], y: m[1], w: m[2], h: m[3] }, grid: !!F[k].grid,
    parts: Object.fromEntries(Object.entries(F[k].parts).map(([id, p]) => [id, { name: p.name, at: p.at }])) }];
})); };
out.figures = figs('ca'); out.figures_es = figs('es');
writeFileSync('src/timeline.json', JSON.stringify(out, null, 1));
console.log('ok', Object.keys(nar));
