# Tasques · Spec 001

## Fase 1 · Base
- [x] T001 PRODUCT.md, DESIGN.md, spec, pla i tasques
- [x] T002 Estructura del repositori; fonts, three.js, làmines i `fx.js` de `anatomofisiologia04`
- [x] T003 `data/curriculum.js` (RA, CA, rúbrica, indicadors)

## Fase 2 · Nucli
- [x] T010 `state.js` (estat, desar, registre d'ítems, consultes, codi de grup)
- [x] T011 `ui.js` (DOM, modal, arrossegar-i-deixar multimodal)
- [x] T012 `engines.js` (11 motors)
- [x] T013 Entrada, panell d'inici, instruccions, recomanacions, glossari, estadístiques
- [x] T014 `grading.js` + proves

## Fase 3 · P1 Farmàcia de guàrdia
- [x] T020 `pharmacy3d.js` + `characters.js` (escena, pacients 3D, alternativa 2D)
- [x] T021 `data/cases.js` (8 casos, ítems etiquetats amb RA/CA/tipus)
- [x] T022 `p1.js` (7 passos, fitxa del cas, repte en parella)
- [x] T023 `voice.js` + veus (Piper, substituïda per Gemini TTS a T073)

## Fase 4 · P2 Expedició pel cos
- [x] T030 `data/drawings.js` (cèl·lula, cos, abdomen) + làmines RA4
- [x] T031 `data/stations.js` (4 estacions + cas integrador)
- [x] T032 `p2.js` (mapa, fitxa, càpsula, reptes, insígnia)
- [x] T033 Càpsules Remotion RA1–RA3 (+ reutilització de les de RA4)
- [x] T034 Escenes realistes dels pacients amb OpenRouter (imatge de referència servida des de GitHub)

## Fase 5 · Informe
- [x] T040 `report.js` (nota, rúbrica, RA/CA, estadístiques, obertes, coavaluació, validació)

## Fase 6 · Qualitat i publicació
- [x] T050 `tests/check.mjs`
- [x] T051 `tests/e2e.py` (P1 i P2 completes, informe, captures)
- [ ] T052 Revisió del professor del contingut sanitari i de les imatges (`reviewed: false` a `assets/img/manifest.json`)
- [ ] T053 Prova pilot amb 3–4 alumnes; ajustar la durada
- [x] T054 Publicació a GitHub Pages

## Fase 7 · Revisió del professor (29-11-2026, tarda)
- [x] T060 Mòbil totalment operatiu (menú plegable, escena + tasca en columna, safata fixa, mapa en llista)
- [x] T061 Cap botó desactivat en silenci: avisos quan falta triar alguna cosa; la pista s'amaga quan no n'hi ha
- [x] T062 Farmàcia: fora la justificació escrita → `multi` (1 o 2 respostes); anamnesi de 2 preguntes; repte final de signes d'alarma
- [x] T063 Taules 1–6 a l'atzar (`js/variants.js`): reserves `n` i alternatives `alts` a 22 tasques de P1 i 24 de P2
- [x] T064 Imatges realistes: farmàcia i 8 pacients, cèl·lula, cos anterior i posterior, abdomen; fora three.js
- [x] T065 Càpsules RA1–RA3 tornades a renderitzar amb les làmines realistes

## Fase 8 · Segona revisió del professor (29-11-2026, nit)
- [x] T070 Revisió de tots els casos: enunciats de classificar (manifestacions que el pacient no explica), defensa abdominal, regió esternal acceptada a l'escot, «Vale» → «D'acord», consell de taula als consells
- [x] T071 Pantalla inicial d'idioma (Català / Español) i traducció completa: interfície (`L()`), casos, estacions, currículum, rúbrica, glossari, làmines, informe, càpsules RA1–RA4
- [x] T072 Anamnesi d'una en una (fins a 3 preguntes; 2 clau + 1 important), el panell torna després de cada resposta
- [x] T073 Veus Gemini TTS (ca i es) per a pacients i càpsules; talls i subtítols amb Whisper
- [x] T074 Pacient viu al taulell: visemes i parpelleig sobre la foto, respiració, subtítols karaoke
- [x] T075 `tests/check.mjs` per als dos idiomes + paritat; e2e en ca i es, escriptori i mòbil
- [x] T076 Clips de vídeo amb moviment real (Veo 3.1 Lite, 8 s en bucle, primer i últim fotograma = la foto): els 8 pacients parlant i la Laia escoltant. Originals a Drive «ANATOMOFISIOLOGIA I PATOLOGIA / Repàs RA1-4»; a l'app, 960 × 540 (`assets/video/pacients/`)
