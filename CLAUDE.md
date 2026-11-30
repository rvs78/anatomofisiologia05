# CLAUDE.md — Gran Repàs (anatomofisiologia05)

1. Llegeix `PRODUCT.md`, `DESIGN.md` i `specs/001-gran-repas/` abans d'escriure codi. La spec és la font de veritat; marca les tasques a `tasks.md`.
2. Contingut sanitari: no inventis. Surt de les proves de FAR 1L (RA1-RA2, RA3, RA4) i de les presentacions de la Unitat 4. Si cal un contingut nou, pregunta al professor.
3. El tècnic no diagnostica ni recepta: les retroaccions parlen de «sospita» i deriven quan hi ha signes d'alarma.
4. Cada ítem porta `ca` (criteri d'avaluació de `data/curriculum.js`) i, si no és coneixement, `kind: 'A'`. Després de tocar dades: `node tests/check.mjs`.
5. Si canvies frases dels pacients o de les càpsules (en català o en castellà), regenera les veus: una presa per cas i idioma amb OpenRouter `google/gemini-3.8-flash-tts` (un paràgraf per frase), transcripció amb `openai/whisper-large-v3` (segments a `tools/whisper-segments.json`) i `python3 tools/build_voices.py <carpeta de preses> tools/whisper-segments.json`. Per a les càpsules, després `sh video/remotion/render.sh`.
10. Tot text nou ha d'existir en català i en castellà: dades a `data/ca/` i `data/es/` (mateixa estructura; `tests/check.mjs` en comprova la paritat) i textos d'interfície amb `L('català', 'castellano')` (`js/i18n.js`).
6. Sense backend: res de Supabase ni de servidors (decisió del professor, 29-11-2026; confirmada el 30-11-2026: el canvi de dispositiu es fa amb un fitxer de partida, no amb servidor).
7. Idioma: català.
8. Taules 1–6: tota tasca nova ha de tenir variants (`n` amb una reserva més gran o `alts`) perquè les taules tinguin exercicis semblants però diferents; `tests/check.mjs` les comprova totes sis.
9. Ha de funcionar en mòbil, portàtil i ordinador: prova també amb `MOBILE=1 python3 tests/e2e.py`.
