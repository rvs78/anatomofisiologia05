# Spec 001 · Gran Repàs RA1–RA4

- **Mòdul**: MP0061 Anatomofisiologia i Patologia Bàsiques · CFGM Farmàcia i Parafarmàcia · FAR 1L
- **Abast**: RA1 Organització del cos humà · RA2 Topografia corporal · RA3 La malaltia · RA4 Els sentits (i la pell)
- **Fonts**: proves d'avaluació RA1-RA2 (02-10-2026), RA3 i RA4 amb els seus solucionaris; presentacions de Canva «Unitat 4 · Coordinació i sentits» (`DAHav4UePO4`, `DAHYwytIVFU`), «RA4 · Taules de patologies dels sentits» (`DAHZGt0OGPw`), «Què ens diu l'ull?» (`DAHbrcQWzxE`) i «Què ens diu l'orella?» (`DAHbui9Ef0g`); apps `anatomofisiologia01` (RA3 El cas del taulell), `02`, `03` i `04`.
- **Estat**: v1.0 · 29-11-2026

Notació: `REQ-xx`; criteris d'acceptació en format **Donat / Quan / Aleshores**. Prioritat **M** (imprescindible), **S** (convenient), **C** (si hi ha temps).

## 1. Decisions del professor (29-11-2026)

| Pregunta | Decisió |
| --- | --- |
| Lliurament | Una sola app amb dues propostes (P1 i P2) a `rvs78/anatomofisiologia05`, publicada amb GitHub Pages |
| Col·laboració | **Sense Supabase ni servidor.** Cada alumne amb el seu portàtil; s'ajuden entre ells a l'aula |
| Veu | IA (no la del navegador): OpenRouter · Gemini 3.8 Flash TTS, català i castellà, MP3 pregenerats; subtítols alineats amb Whisper (decisió del professor, 29-11-2026) |
| Idioma | Pantalla inicial per triar català o castellà; tota l'app traduïda |
| Repositori | El crea el professor |
| Contrasenya | La de les apps de FAR (`alumnesfar`), correu `@isvh.cat` |
| Revisió (29-11-2026, tarda) | Ha de funcionar bé en mòbil, portàtil i ordinador. Fora la part en què l'alumne ha d'explicar-ho per escrit a la Farmàcia: tria 1 o 2 respostes. **Taules 1–6** a l'atzar (classe de ~26 alumnes) amb exercicis semblants; per demanar ajuda es pregunta «qui té la meva taula?». Gràfics realistes: farmàcia i pacients, cèl·lula i cos humà generats amb IA (OpenRouter); làmines RA4 de les presentacions |

## 2. Requisits comuns

**REQ-01 (M) Entrada i taules.** Correu `@isvh.cat` i contrasenya de classe. En entrar, l'app assigna a l'atzar una **taula de l'1 al 6** (visible a la capçalera); el professor la pot canviar.
- Donat un correu d'un altre domini, quan s'envia el formulari, aleshores es mostra l'error i no s'entra.
- Donats dos alumnes amb la mateixa taula, quan fan P1 o P2, aleshores tenen exactament els mateixos exercicis (pacients en el mateix ordre, mateixos ítems i opcions).
- Donats dos alumnes de taules diferents, aleshores els exercicis són del mateix tipus i dificultat però amb ítems diferents (reserves `n` i alternatives `alts`, `js/variants.js`).

**REQ-02 (M) Panell d'inici** amb les dues propostes (durada, què es fa, RA que treballa), botó d'**instruccions** (sobre que s'obre la primera vegada), **recomanacions** per treballar bé (5 consells), accés a la **rúbrica** i a les **estadístiques** en directe.

**REQ-03 (M) Motors d'activitat** reutilitzables (tots amb teclat i toc; arrossegar també es pot fer tocant el cromo i després el destí):
`mcq` test d'una resposta · `tf` vertader/fals · `label` arrossegar noms a punts d'una làmina · `bins` classificar en columnes · `order` ordenar una seqüència · `match` relacionar parelles · `cloze` text amb buits i banc · `open` pregunta oberta · `pick` triar diverses opcions (anamnesi) · `decide` decisió amb conseqüència · `region` tocar la regió del cos.

**REQ-04 (M) Puntuació de joc** (motivació): +10 encert · −3 error · −5 pista · +15 cada 3 encerts seguits; mai sota 0. **Nota** (qualificació): §4.

**REQ-05 (M) Consulta entre iguals.** Botó sempre visible «Consulta un company»; recorda que cal buscar algú amb el mateix número de taula. Obre una fitxa: amb qui (nom), què heu aclarit (text curt) i si l'ha ajudat (sí/no). No resta punts. Es registra amb l'ítem i el RA.
- Donat que l'alumne registra una consulta, quan acaba, aleshores l'informe la llista amb hora, ítem i resum, i compta per al criteri C7 de la rúbrica.
- També es pot registrar «He ajudat un company» des del menú.

**REQ-06 (M) Glossari** de 80+ termes dels quatre RA, cercable, obert en qualsevol moment.

**REQ-07 (M) Estadístiques en directe**: encert per RA (barres), encert per criteri, temps per cas o estació, pistes, consultes, ratxa màxima.

**REQ-08 (M) Rúbrica per competències** (§4.3), visible abans de començar i calculada a l'informe.

**REQ-09 (M) Informe PDF** (finestra d'impressió → «Desa com a PDF»), A4, amb nom, correu, codi de grup, data, proposta, nota, rúbrica, domini per RA i CA, estadístiques, totes les respostes obertes amb l'autoavaluació, consultes, un quadre de **coavaluació** i un de **validació del professor**. Capçalera amb el mòdul (MP0061 Anatomofisiologia i Patologia Bàsiques), el cicle (CFGM Farmàcia i Parafarmàcia), el grup i el centre; peu amb l'autor. **Coavaluació (revisió del 30-11-2026, matí):** la fa el mateix alumne. Cada vegada que prem «Consulta un company» (l'han ajudat o ha ajudat) apareix una pestanya a l'informe: rol (m'han ajudat / he ajudat), nom i taula del company, dues valoracions Molt/Bastant/Poc/Gens que depenen del rol (qui aconsella: «m'ha explicat amb paraules clares», «m'ha ajudat a entendre-ho»; qui és ajudat: «m'ha escoltat i preguntat», «ho ha intentat fer per si mateix») i un perquè. El PDF no es pot desar fins que estan totes fetes; totes surten al PDF. C7 = ½ interaccions registrades + ½ coavaluacions (completa 0,75; argumentada 1).

**REQ-09b (M) Autoria i accessibilitat (revisió del 30-11-2026).** L'autor (Rubén Vallejo Sáez · ISVH · ruben.vallejo@isvh.cat) surt a les pantalles d'entrada i a l'informe; cap rètol «fet amb IA» a imatges i vídeos. Panell d'accessibilitat (capçalera i pantalles d'entrada): mida de lletra, contrast alt, més espai, sense animacions, lectura en veu alta i mode NESE (pistes sense penalització, una opció incorrecta menys); les adaptacions actives surten a l'informe. Nom de fitxer suggerit: `GranRepas_P1_<usuari>_<nota>`.

**REQ-10 (M) Persistència**: el progrés es desa a cada pas; si es tanca la pestanya es continua on era. Botó «Reinicia» amb confirmació.

**REQ-12 (M) Mòbil**: a menys de 900 px la capçalera es plega en un menú, l'escena va a dalt i la tasca a sota, la safata de cromos queda fixada a baix amb desplaçament horitzontal, el mapa de P2 es converteix en llista i les finestres ocupen tota la pantalla. Cap botó queda desactivat sense explicació: si falta alguna cosa, un avís diu què cal fer.

**REQ-11 (S) Accessibilitat**: contrast AA, focus visible, `aria-live` en la retroacció, `prefers-reduced-motion`, objectius ≥ 44 px.

## 3. Propostes

### P1 · Farmàcia de guàrdia (REQ-20 a REQ-27)

**REQ-20 (M)** Escena realista: fotografia il·lustrada de la farmàcia des del taulell i del pacient de cada cas (IA, mateix fons). El pacient està «viu»: et mira, respira, parpelleja i mou els llavis sincronitzats amb l'àudio (capes de boca i ulls generades amb IA sobre la mateixa foto), amb subtítols karaoke sobre l'escena. Quan parla es reprodueix un clip de vídeo real del pacient (Veo 3.1 Lite, en bucle, sense so) que gesticula i et mira; si el vídeo no carrega o l'alumne prefereix menys moviment, es fan servir les capes de visemes. Sense motor 3D (lleuger per a mòbils i portàtils del centre).

**REQ-21 (M)** 8 casos reals de taulell, cadascun amb els passos:
1. **Arribada** — el pacient explica què li passa (veu + subtítol).
2. **Anamnesi** (`pick`) — tria les 2 preguntes més importants de 6; n'hi ha d'útils, irrellevants i inadequades. El pacient respon les escollides.
3. **Localitza** (`region` / `cloze`) — on és el problema: regió corporal, terme de direcció o estructura (RA2).
4. **Analitza** (1–2 motors) — signes i símptomes, terminologia, estructura afectada, teixit o cèl·lula implicats (RA1, RA3, RA4).
5. **Decideix** (`decide`) — consell dins del paper del tècnic, passar al farmacèutic, derivar al metge o a urgències. Les decisions perilloses (no derivar davant un criteri d'alarma) resten i s'expliquen.
6. **Justifica** (`multi`) — tria com li ho expliques al pacient: 1 o 2 respostes correctes entre 5.
7. **Fitxa del cas** — resum: què tenia, per què, què s'ha de recordar, RA treballats.

**REQ-22 (M)** Cada cas toca com a mínim tres RA. Al conjunt dels 8 casos hi ha ítems dels quatre RA i de tots els CA de §4.1.

**REQ-23 (M)** Veu en català i en castellà per a totes les frases dels pacients; botó «Torna a escoltar»; subtítols sempre (alineats amb Whisper).

**REQ-26 (M)** Anamnesi d'una en una: l'alumne fa fins a 3 preguntes; tria'n una → el pacient respon amb veu → retroacció → torna el panell amb les que queden. Puntuació: 2 preguntes clau i 1 d'important (+10 cadascuna), les que no ajuden −3, la perjudicial −6; cada clau no feta, −3.

**REQ-27 (M)** Idioma: pantalla inicial Català / Español; tota l'aplicació, les veus i les càpsules en tots dos idiomes.

**REQ-24 (M)** El tècnic no diagnostica: les opcions i retroaccions parlen de «sospita», «pot ser», «cal que el vegi el metge».

**REQ-25 (S)** Repte final: 4 preguntes de signes d'alarma dels vuit pacients (de 6, segons la taula).

### P2 · Expedició pel cos (REQ-30 a REQ-36)

**REQ-30 (M)** Mapa amb 5 parades: Cèl·lula (RA1) → Topografia (RA2) → Malaltia (RA3) → Sentits (RA4) → Cas integrador. Les estacions es poden fer en qualsevol ordre; el cas integrador s'obre amb 3 estacions fetes.

**REQ-31 (M)** Cada estació: **Fitxa** (resum visual amb els conceptes clau dels exàmens) · **Càpsula** de vídeo (60–90 s, veu Gemini TTS + subtítols WebVTT) · **5 reptes** amb motors diferents · **Insígnia** (1–3 estrelles).

**REQ-32 (M)** Làmines: cèl·lula eucariota (RA1), cos humà en posició anatòmica amb regions i abdomen en 9 regions (RA2), ull, orella i pell (RA4), totes amb arrossegar i deixar.

**REQ-33 (M)** Cada estació té una pregunta oberta amb autoavaluació.

**REQ-34 (M)** Cas integrador: un pacient a la farmàcia amb preguntes que barregen els quatre RA (test, arrossegar, decisió i resposta oberta).

## 4. Avaluació

### 4.1 Criteris d'avaluació (CA)

Presos del RD 1689/2007 (mòdul 0061) en l'ordre del currículum; la RA4 manté la numeració de `anatomofisiologia04`. **Pendent: confirmar la redacció literal catalana amb el currículum de la XTEC.**

| Codi | Criteri |
| --- | --- |
| 1a | S'ha detallat la jerarquia de cèl·lula a sistema |
| 1b | S'ha descrit l'estructura cel·lular |
| 1c | S'ha descrit la fisiologia cel·lular |
| 1d | S'han classificat els tipus de teixits |
| 1e | S'han detallat les característiques generals dels teixits |
| 1f | S'han enunciat els sistemes de l'organisme i la seva composició |
| 2a | S'ha definit la posició anatòmica |
| 2b | S'han descrit els plans anatòmics |
| 2c | S'ha aplicat la terminologia de posició i direcció |
| 2d | S'han enumerat i localitzat les regions corporals |
| 2e | S'han detallat i ubicat les cavitats corporals |
| 3a | S'ha definit el concepte de malaltia |
| 3b | S'ha descrit el procés dinàmic de la malaltia |
| 3c | S'han detallat els elements constitutius de la patologia |
| 3d | S'han citat les fases de la malaltia |
| 3e | S'han enumerat les incidències en el curs de la malaltia |
| 3f | S'han descrit les activitats clíniques relacionades amb la patologia |
| 3g | S'ha aplicat la terminologia patològica bàsica |
| 4b | S'ha relacionat l'activitat nerviosa, muscular i sensorial |
| 4c | S'han descrit les bases anatomofisiològiques dels òrgans dels sentits |
| 4d | S'han definit les manifestacions i malalties més freqüents (sensorials) |
| 4m | S'han descrit l'estructura i les malalties de la pell |

### 4.2 Nota (1–10)

Cada ítem és de tipus **K** (coneixement), **A** (aplicació professional: anamnesi, decisió, cas integrador) o **W** (resposta oberta).

- Encert d'un grup d'ítems = encerts ÷ (encerts + errors + ½ pistes).
- Resposta oberta = ½ · cobertura de conceptes clau detectats + ½ · autoavaluació amb la llista de control (sí 1 · en part 0,5 · no 0).
- **Nota = 1 + 9 × (0,60 · K + 0,25 · A + 0,15 · W)**, amb un decimal. Si una proposta no s'acaba, la nota es calcula amb el que s'ha fet i l'informe indica el percentatge completat.

### 4.3 Rúbrica

Nivells de l'avaluació per competències de Catalunya: **AE** assoliment excel·lent (≥ 90 %) · **AN** notable (75–89 %) · **AS** satisfactori (50–74 %) · **NA** no assolit (< 50 %).

| Criteri de la rúbrica | Evidència a l'app | AE | AN | AS | NA |
| --- | --- | --- | --- | --- | --- |
| C1 · Organització del cos humà (RA1) | ítems RA1 | Relaciona estructura i funció de cèl·lules i teixits sense errors | Errors puntuals en orgànuls o teixits | Reconeix els nivells però confon funcions | No relaciona estructura i funció |
| C2 · Topografia corporal (RA2) | ítems RA2 | Localitza regions i aplica plans i termes de direcció amb precisió | Algun error de lateralitat o de terme | Localitza les regions principals | No localitza ni aplica la terminologia |
| C3 · La malaltia (RA3) | ítems RA3 | Distingeix signe/símptoma, fases, causes i terminologia en context | Errors puntuals de terminologia | Coneix els conceptes però no sempre els aplica | Confon els conceptes bàsics |
| C4 · Els sentits i la pell (RA4) | ítems RA4 | Relaciona estructura, funció i patologia de cada sentit | Errors puntuals | Identifica estructures però no les patologies | No reconeix estructures ni patologies |
| C5 · Actuació al taulell | ítems A | Pregunta el que cal, reconeix tots els signes d'alarma i deriva sempre que toca | Una decisió millorable | Diverses decisions millorables, cap de perillosa | Alguna decisió perillosa repetida |
| C6 · Comunicació i argumentació | ítems W | Respostes completes, ordenades i amb terminologia precisa | Respostes correctes amb algun buit | Respostes parcials | Respostes absents o incorrectes |
| C7 · Cooperació | consultes, ajuda, coavaluació | Consulta i ajuda; coavaluació argumentada | Consulta o ajuda de manera puntual | Coavaluació sense altres evidències | Cap evidència |

C1–C6 es calculen automàticament (percentatge del criteri). **C7 no entra a la nota**: l'app en mostra les evidències i el professor la valida al PDF.

### 4.4 Indicadors transversals

| Ind. | L'alumne… | On |
| --- | --- | --- |
| T1 | tria les preguntes d'anamnesi rellevants i evita les inadequades | P1 pas 2 |
| T2 | reconeix criteris d'alarma i decideix quan cal derivar | P1 pas 5, cas integrador |
| T3 | explica-ho amb paraules senzilles i terminologia correcta | preguntes obertes |
| T4 | busca i dona ajuda als companys | consultes |

## 5. Fora d'abast de la v1

Sala en temps real, recollida automàtica de resultats, versió en castellà del contingut, aparell locomotor i sistema nerviós central (resta de la RA4).
