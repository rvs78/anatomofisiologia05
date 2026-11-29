# Product · Gran Repàs RA1–RA4

## Platform

Web estàtica (GitHub Pages). Portàtil de l'alumne (≥ 1280 px) com a dispositiu principal; també funciona en tauleta i a la pantalla digital de l'aula.

## Users

Alumnat del CFGM de Farmàcia i Parafarmàcia, grup FAR 1L (MP0061 Anatomofisiologia i Patologia Bàsiques, ISVH · FP Vall d'Hebron). **Cada alumne treballa amb el seu portàtil**, però s'asseu al costat d'un company amb el mateix *codi de grup* i es consulten. El professor (especialitat 518, Processos Sanitaris) dinamitza la sessió i recull els PDF a Google Classroom.

## Product Purpose

Sessió de repàs de **2 hores** per assentar el que s'ha treballat des de setembre: RA1 (organització del cos humà), RA2 (topografia corporal), RA3 (la malaltia) i RA4 (els sentits i la pell). L'app ofereix **dues propostes**, i el professor tria quina es fa (o una a cada sessió):

| Proposta | Format | Durada |
| --- | --- | --- |
| **P1 · Farmàcia de guàrdia** | Simulador conversacional en una farmàcia 3D. Arriben 8 pacients amb consultes reals de taulell; parlen (veu en català i subtítols), l'alumne pregunta, localitza, analitza, decideix (consell o derivació) i justifica. Cada cas barreja els quatre RA. | ~110 min |
| **P2 · Expedició pel cos** | Recorregut gamificat per fases: Cèl·lula (RA1) → Topografia (RA2) → Malaltia (RA3) → Sentits (RA4) → Cas integrador. Cada estació té fitxa, càpsula de vídeo amb veu, test, arrossegar i deixar, classificar o ordenar i una pregunta oberta. | ~110 min |

Totes dues comparteixen entrada, panell d'instruccions, puntuació, estadístiques, rúbrica per competències i informe PDF per lliurar a Classroom.

## Capabilities and Constraints

- HTML, CSS i JavaScript (mòduls ES) sense compilació ni backend. three.js r170 servit des de `vendor/`.
- Sense servidor ni base de dades: el progrés es desa al `localStorage` del navegador de cada alumne (decisió del professor, 29-11-2026: res de Supabase).
- La col·laboració és presencial: el **codi de grup** fa que els companys rebin els mateixos casos i en el mateix ordre; el botó **«Consulta un company»** registra amb qui s'ha parlat i què s'ha aclarit; l'informe inclou coavaluació.
- Veu: àudios MP3 estàtics generats amb **Piper** (model obert, gratuït, veus `ca-upc_ona` i `ca-upc_pau`). Subtítols sempre visibles. Si un àudio falla, el text continua.
- Imatges noves: OpenRouter amb el model més barat que doni qualitat (saldo limitat); es reutilitzen les làmines i il·lustracions de `anatomofisiologia04` i les presentacions de Canva.
- Idioma: català (contingut i interfície), igual que els exàmens del curs.

## Product Principles

1. **Feina real de tècnic**: el tècnic no diagnostica; escolta, pregunta, reconeix signes d'alarma, aconsella dins el seu paper i deriva al farmacèutic, al metge o a urgències.
2. **Repassar és recuperar**: cada concepte surt com a pregunta, no com a text per llegir; la fitxa és un recurs, no un pas obligat.
3. **Retroacció immediata i explicada**: cada error diu per què.
4. **Avaluar per competències**: cada ítem està lligat a un RA i a un criteri d'avaluació; l'informe en mostra el domini.
5. **Accessible**: lletra Atkinson Hyperlegible ≥ 18 px, contrast AA, tot es pot fer amb teclat i amb toc, moviment reduït respectat.
