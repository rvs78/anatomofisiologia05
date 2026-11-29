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
  pharmacy3d.js escena three.js de la farmàcia (amb alternativa 2D)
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
  gen_voices.py  Piper → assets/audio/*.mp3 (+ manifest)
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
| Aleatorietat | `seeded(hash(codi de grup))`; sense codi, llavor del correu | REQ-01: companys amb el mateix codi veuen el mateix |
| 3D | three.js r170 local; retrat del pacient com a textura en un pla | Lleuger als portàtils del centre; el retrat il·lustrat és més expressiu que un avatar low-poly |
| Veu | Piper 1.8 (`ca-upc_ona-x-low`, `ca-upc_pau-x-low`), loudnorm, MP3 64 kbps mono | Gratuït i obert; HuggingFace no és accessible des de l'entorn de generació, i les veus x-low són les publicades a GitHub. El guió admet canviar a Matxa (projecte AINA) o a `medium` executant-lo en un ordinador amb accés a HuggingFace |
| Imatges | OpenRouter, model barat (≈ 0,015 $/imatge); `prompts.json` amb tots els prompts | Saldo limitat (≈ 9,6 $) |
| Vídeo | Remotion 4 (React) amb narració Piper i subtítols cremats + WebVTT | Mateixa cadena que el tutorial de `anatomofisiologia04` |
| PDF | `window.print()` amb full d'estil d'impressió | Igual que la resta de la família; no cal cap llibreria |
| Respostes obertes | detecció de conceptes per grups de sinònims normalitzats + autoavaluació | Sense IA al navegador ni servidor; el professor valida al PDF |
