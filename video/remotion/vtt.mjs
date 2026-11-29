// Subtítols WebVTT de les càpsules, amb els mateixos temps que la composició (Capsule.tsx).
import { writeFileSync, readFileSync } from 'node:fs';
const T = JSON.parse(readFileSync('src/timeline.json', 'utf8'));
const FPS = 30, INTRO = 54, PAD = 14;
const ts = f => { const s = f / FPS, h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${(s % 60).toFixed(3).padStart(6, '0')}`; };
for (const id of ['capsula-ra1', 'capsula-ra2', 'capsula-ra3']) {
  let at = INTRO, out = 'WEBVTT\n\n';
  T[id].lines.forEach((l, i) => { const d = Math.ceil(T[id].durations[i] * FPS) + PAD; out += `${i + 1}\n${ts(at)} --> ${ts(at + d - 4)}\n${l}\n\n`; at += d; });
  writeFileSync(`../../assets/video/${id}.vtt`, out);
}
console.log('vtt ok');
