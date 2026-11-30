# Product · Gran Repàs RA1–RA4

## Platform

Web estàtica (GitHub Pages). Portàtil de l'alumne com a dispositiu principal; totalment operativa també en ordinador de sobretaula, tauleta i mòbil.

## Users

Alumnat del CFGM de Farmàcia i Parafarmàcia, grup FAR 1L (MP0061 Anatomofisiologia i Patologia Bàsiques, ISVH · FP Vall d'Hebron). **Cada alumne treballa amb el seu portàtil**, però s'asseu al costat d'un company amb el mateix *codi de grup* i es consulten. El professor (especialitat 518, Processos Sanitaris) dinamitza la sessió i recull els PDF a Google Classroom.

## Product Purpose

Sessió de repàs de **2 hores** per assentar el que s'ha treballat des de setembre: RA1 (organització del cos humà), RA2 (topografia corporal), RA3 (la malaltia) i RA4 (els sentits i la pell). L'app ofereix **dues propostes**, i el professor tria quina es fa (o una a cada sessió):

| Proposta | Format | Durada |
| --- | --- | --- |
| **P1 · Farmàcia de guàrdia** | Simulador conversacional en una farmàcia realista. Arriben 8 pacients amb consultes reals de taulell; parlen (veu en català i subtítols), l'alumne tria les preguntes clau, localitza, analitza, decideix (consell o derivació) i tria com li ho explica. Cada cas barreja els quatre RA. | ~110 min |
| **P2 · Expedició pel cos** | Recorregut gamificat per fases: Cèl·lula (RA1) → Topografia (RA2) → Malaltia (RA3) → Sentits (RA4) → Cas integrador. Cada estació té fitxa, càpsula de vídeo amb veu, test, arrossegar i deixar, classificar o ordenar i una pregunta oberta. | ~110 min |

Totes dues comparteixen entrada, panell d'instruccions, puntuació, estadístiques, rúbrica per competències i informe PDF per lliurar a Classroom.

## Capabilities and Constraints

- HTML, CSS i JavaScript (mòduls ES) sense compilació ni backend.
- Sense servidor ni base de dades: el progrés es desa al `localStorage` del navegador de cada alumne (decisió del professor, 29-11-2026: res de Supabase).
- La col·laboració és presencial: cada alumne rep a l'atzar una **taula de l'1 al 6**; els de la mateixa taula tenen els mateixos exercicis (les altres taules, uns de semblants). Per demanar ajuda es busca algú de la mateixa taula; el botó **«Consulta un company»** ho registra; a l'informe, cada interacció registrada té una pestanya de coavaluació que omple el mateix alumne (valora qui l'ha aconsellat o qui ha ajudat) i que puntua a C7.
- Accessibilitat i NESE: lletra més gran, contrast alt, més espai, sense animacions, lectura en veu alta i mode NESE.
- Idioma: català o castellà, a triar a la primera pantalla (es pot canviar des del menú; el progrés es conserva).
- Veu: àudios MP3 estàtics generats amb IA (OpenRouter · Gemini TTS) en català i en castellà; subtítols alineats amb Whisper. Si un àudio falla o la veu està desactivada, el pacient «parla» igualment amb els subtítols i la seqüència continua.
- Imatges realistes: farmàcia, pacients, cèl·lula i cos humà generats amb OpenRouter (`google/gemini-3.1-flash-image`) a partir de plantilles pròpies; làmines de l'ull, l'orella, la pell, el nas i la llengua de `anatomofisiologia04` (presentacions de classe).
- Idioma: català (contingut i interfície), igual que els exàmens del curs.

## Product Principles

1. **Feina real de tècnic**: el tècnic no diagnostica; escolta, pregunta, reconeix signes d'alarma, aconsella dins el seu paper i deriva al farmacèutic, al metge o a urgències.
2. **Repassar és recuperar**: cada concepte surt com a pregunta, no com a text per llegir; la fitxa és un recurs, no un pas obligat.
3. **Retroacció immediata i explicada**: cada error diu per què.
4. **Avaluar per competències**: cada ítem està lligat a un RA i a un criteri d'avaluació; l'informe en mostra el domini.
5. **Accessible**: lletra Atkinson Hyperlegible ≥ 18 px, contrast AA, tot es pot fer amb teclat i amb toc, moviment reduït respectat.
