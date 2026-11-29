# DESIGN · Gran Repàs · «Àlbum de cromos · edició repàs»

Hereta el sistema visual de la família Quest (Vascular Quest, Sentits Quest, Pissarra Quest, Sentits Clínic): coberta indigo, pàgina groga amb trama, cromos blancs amb vora retallada, Big Shoulders Display + Atkinson Hyperlegible, sons i moviment de `js/fx.js`. Així l'alumnat reconeix l'entorn i no perd temps aprenent la interfície.

## 1. Tokens

| Token | Valor | Ús |
| --- | --- | --- |
| `--cover` | `#22194d` | Capçalera, panells foscos, mapa |
| `--page` | `#f2b42c` + trama | Fons de les estacions de P2 |
| `--card` | `#fffdf8` | Cromos, fitxes, làmines |
| `--gold` | `#ffd86b` | Estrelles, ratxa, focus |
| `--ink` | `#231d3a` | Text |
| `--ok` / `--ko` | `#1f8a4c` / `#c0392b` | Encert / error (sempre amb icona i text) |
| `--pharma` | `#1f8a4c` | Creu de farmàcia, P1 |

### Color per RA (contrast AA sobre `--card`)

| RA | Color | Motiu |
| --- | --- | --- |
| RA1 Organització | `#2a5caa` blau | cèl·lula, tinció |
| RA2 Topografia | `#6b3fa0` violeta | mapa del cos |
| RA3 Malaltia | `#9c3d10` terracota | inflamació |
| RA4 Sentits | `#0b7a83` turquesa | heretat de Sentits Quest |

Cada ítem porta una «pastilla» RA amb el seu color: l'alumne veu en tot moment què està repassant.

## 2. Pantalles

```
Entrada (correu @isvh.cat + contrasenya de classe + codi de grup)
   └─ Panell d'inici: dues targetes grans (P1 / P2) · instruccions · recomanacions · rúbrica · estadístiques
        ├─ P1 Farmàcia de guàrdia: escena 3D (esquerra 58 %) + panell de conversa i tasca (dreta 42 %)
        │     passos: Arribada → Anamnesi → Localitza → Analitza → Decideix → Justifica → Fitxa del cas
        └─ P2 Expedició pel cos: mapa de 5 parades → estació: Fitxa · Càpsula · 5 reptes · Insígnia
   └─ Informe (A4 imprimible): nota, domini per RA i CA, rúbrica, estadístiques, respostes obertes, coavaluació
```

- **Capçalera fixa**: marca, proposta actual, punts, ratxa, temps, botons *Consulta un company*, *Glossari*, *Instruccions*, so, sortir.
- **Panell de tasca**: objectiu en una frase → consigna → interacció → botons *Pista* (−5) i *Comprova*.
- **Escena 3D (P1)**: taulell de fusta, prestatges amb capses de colors, creu verda que gira, porta corredissa; el pacient és un retrat il·lustrat sobre un panell que entra amb la porta. Càmera fixa amb un lleuger moviment de respiració. Sense WebGL → il·lustració fixa de la farmàcia.
- **Bafarades**: el pacient parla en bafarades amb subtítol i botó de tornar a escoltar; el tècnic (alumne) respon triant targetes.

## 3. Motion

Entrada de cromos amb `fx.fly`, encert amb `fx.stick` + so `hit`, error amb `fx.shake`, insígnia amb `fx.stamp`, confeti en acabar una estació o un cas amb nota ≥ 8. Tot es desactiva amb `prefers-reduced-motion`.

## 4. Imatges

- Làmines de l'ull, l'orella, la pell, la llengua i el nas: les de `anatomofisiologia04` (`assets/laminas/`) amb els mateixos punts d'ancoratge.
- Cèl·lula, cos humà (anterior/posterior) i abdomen en 9 regions: SVG propi (`data/drawings.js`), amb els punts calculats des de la geometria.
- Retrats dels pacients: il·lustració editorial plana, mateixa paleta, generada amb IA i marcada «Il·lustració generada amb IA».
