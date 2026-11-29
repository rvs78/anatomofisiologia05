# CLAUDE.md — Gran Repàs (anatomofisiologia05)

1. Llegeix `PRODUCT.md`, `DESIGN.md` i `specs/001-gran-repas/` abans d'escriure codi. La spec és la font de veritat; marca les tasques a `tasks.md`.
2. Contingut sanitari: no inventis. Surt de les proves de FAR 1L (RA1-RA2, RA3, RA4) i de les presentacions de la Unitat 4. Si cal un contingut nou, pregunta al professor.
3. El tècnic no diagnostica ni recepta: les retroaccions parlen de «sospita» i deriven quan hi ha signes d'alarma.
4. Cada ítem porta `ca` (criteri d'avaluació de `data/curriculum.js`) i, si no és coneixement, `kind: 'A'`. Després de tocar dades: `node tests/check.mjs`.
5. Si canvies frases dels pacients o de les càpsules, regenera les veus (`python3 tools/gen_voices.py <prefix>`) i, per a les càpsules, `sh video/remotion/render.sh`.
6. Sense backend: res de Supabase ni de servidors (decisió del professor, 29-11-2026).
7. Idioma: català.
8. Taules 1–6: tota tasca nova ha de tenir variants (`n` amb una reserva més gran o `alts`) perquè les taules tinguin exercicis semblants però diferents; `tests/check.mjs` les comprova totes sis.
9. Ha de funcionar en mòbil, portàtil i ordinador: prova també amb `MOBILE=1 python3 tests/e2e.py`.
