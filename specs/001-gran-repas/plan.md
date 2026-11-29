# Pla tècnic · Spec 001

## Arquitectura

Web estàtica, mòduls ES, sense compilació. Estat únic a `localStorage` (`far-granrepas-v1:<correu>`).

```
index.html · styles.css
js/
  app.js        encaminador de pantalles (entrada → inici → P1 / P2 → informe) i capçalera
  state.js      estat, desar/carregar, registre d'ítems (RA, CA, tipus K/A/W), consultes
  ui.js         utilitats DOM, modal, cromos, arrossegar-i-deixar (pointer events, tocar-tocar, teclat)
  engines.js    motors: mcq, tf, label, bins, order, match, cloze, open, pick, decide, region
  voice.js      reproductor d'àudio + subtítols (cua, torna a escoltar, silenci si falla)
  variants.js   taules 1–6: reserves (n) i alternatives (alts) de cada tasca
  p1.js         flux de la Farmàcia de guàrdia
  p2.js         mapa i estacions de l'Expedició pel cos
  grading.js    accuracy, nota, rúbrica, domini per RA i CA (pur, provat a tests/check.mjs)
  report.js     informe A4 imprimible
  fx.js         so i moviment (família Quest)
data/
  curriculum.js RA, CA, rúbrica, indicadors
  cases.js      8 casos de P1
  stations.js   4 estacions + cas integrador de P2
  glossary.js   glossari
  drawings.js   làmines SVG (cèl·lula, cos, abdomen) + làmines RA4 de anatomofisiologia04
tools/
  build_voices.py  preses Gemini TTS + segments Whisper → assets/audio/<ca|es>/*.mp3 (+ manifest amb envolupant i subtítols)
  gen_images.mjs OpenRouter → assets/img/*.webp
  build_vtt.mjs  subtítols de les càpsules
video/remotion   càpsules RA1–RA3 + tutorial (render a assets/video)
tests/
  check.mjs     integritat de dades, cobertura RA/CA, àudios, fórmula de nota
  e2e.py        Playwright: partida completa de P1 i P2, informe, captures
```

## Decisions tècniques

| Tema | Decisió | Motiu |
| --- | --- | --- |
| Aleatorietat | `seeded(hash(taula + id de la tasca))` | REQ-01: la mateixa taula veu el mateix |
| Escena | Imatges realistes (IA) del taulell i de cada pacient sobre el mateix fons; sense 3D | Revisió del professor: realisme i bon funcionament en mòbil |
| Taules | `taula` a l'atzar (1–6) a l'estat; llavor `taula<n>` per a l'ordre i les variants | Els companys de la mateixa taula s'ajuden amb els mateixos exercicis |
| Veu | OpenRouter · `google/gemini-3.8-flash-tts` (veus Leda, Achird, Gacrux, Iapetus, Aoede, Algenib, Sulafat, Puck; narradors Kore i Charon), una presa per cas i idioma, MP3 48 kbps mono | El professor va demanar més qualitat que Piper i que la del navegador. Comprovat amb `openai/gpt-4o-transcribe`: el català surt amb pronúncia nativa. Cost total < 0,10 $ |
| Subtítols i talls | `openai/whisper-large-v3` (segments) + energia + programació dinàmica (`tools/build_voices.py`); 3 talls revisats a mà (`#anchors`) | Subtítols per frase i karaoke per paraules |
| Pacient viu | Visemes (boca «a», boca «o», ulls tancats) amb `google/gemini-3.1-flash-image` sobre la mateixa foto, alineats i retallats amb màscara difuminada | Sincronia labial real amb l'àudio; es fan servir si el vídeo no carrega |
| Pacient en vídeo | `google/veo-3.1-lite` (8 s, 720p, sense àudio, primer = últim fotograma = la foto → bucle sense salt). Camí de descàrrega: OpenRouter → Composio `GOOGLEDRIVE_UPLOAD_FROM_URL` a Drive («Repàs RA1-4») → descàrrega de Drive → `ffmpeg` 960 × 540 CRF 23 | ~0,25 $ per clip; el clip «parla» sona mentre hi ha veu i s'esvaeix en acabar. La clau d'OpenRouter té un límit de 10 $: queden pendents els clips «escolta» de 7 pacients |
| Idioma | `js/i18n.js` (`L(ca, es)`), `data/ca` i `data/es` amb encaminadors a `data/*.js` | Paritat comprovada a `tests/check.mjs` |
| Imatges | OpenRouter, model barat (≈ 0,015 $/imatge); `prompts.json` amb tots els prompts | Saldo limitat (≈ 9,6 $) |
| Vídeo | Remotion 4 (React) amb narració Gemini TTS (ca i es) i subtítols cremats + WebVTT alineats amb Whisper | Mateixa cadena que el tutorial de `anatomofisiologia04` |
| PDF | `window.print()` amb full d'estil d'impressió | Igual que la resta de la família; no cal cap llibreria |
| Respostes obertes | detecció de conceptes per grups de sinònims normalitzats + autoavaluació | Sense IA al navegador ni servidor; el professor valida al PDF |
