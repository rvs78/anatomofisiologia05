// Subtítols WebVTT de les càpsules, amb els temps de la composició (Capsule.tsx) i els talls de Whisper dins de cada frase.
import { writeFileSync, readFileSync } from 'node:fs';
const T = JSON.parse(readFileSync('src/timeline.json', 'utf8'));
const FPS = 30, INTRO = 54, PAD = 14;
const ts = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${(s % 60).toFixed(3).padStart(6, '0')}`; };
for (const id of Object.keys(T).filter(k => k.startsWith('capsula-'))) {
  let at = INTRO, out = 'WEBVTT\n\n', n = 1;
  T[id].lines.forEach((l, i) => {
    const t0 = at / FPS;
    for (const [a, b, text] of T[id].cues[i]) out += `${n++}\n${ts(t0 + a)} --> ${ts(t0 + b + 0.2)}\n${text}\n\n`;
    at += Math.ceil(T[id].durations[i] * FPS) + PAD;
  });
  writeFileSync(`../../assets/video/${id}.vtt`, out);
}
console.log('vtt ok');
