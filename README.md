# Fletcher

Una skill per [Claude Code](https://claude.com/claude-code) che trova contatti di lavoro concreti per una persona,
partendo dal suo profilo reale. Vale per ogni mestiere: annunci, candidature spontanee, nuove aperture,
docenze, incarichi.

- **the Bow**: la persona e il suo profilo. Si parte dai lavori che mostra, non da quello che dichiara.
- **le frecce**: le candidature, una per bersaglio.
- **the Quiver**: il PDF consegnato, con i contatti verificati alla fonte, la Top 5 e i messaggi pronti.

Fletcher non contatta nessuno: prepara il materiale, e a scrivere è il candidato.

Sviluppata da [codecraft](https://www.codecraft.it/).

## Cosa c'è qui

```
fletcher/SKILL.md   la skill
esempio/            il generatore del PDF di esempio (dati inventati)
landing/            la pagina di presentazione (HTML statico)
```

## Installa

```bash
git clone https://github.com/fracabu/fletcher-skill
cp -r fletcher-skill/fletcher ~/.claude/skills/
mkdir cerca-lavoro && cd cerca-lavoro && claude
```

Poi, in Claude Code:

```
/fletcher Giulia, barista, Bologna
```

Prima di cercare, Fletcher fa quattro domande: da quale profilo partire, la zona, se la persona è d'accordo
e il tetto di spesa (propone 0 $: solo fonti gratuite).

Ogni caso vive in `casi/<aaaa-mm>-<chi>/`. I dati personali stanno solo in `dati/` e `output/` del caso,
sul tuo PC: se metti `cerca-lavoro` sotto git, escludi quelle cartelle.

## Un esempio di faretra

[`landing/esempio/faretra-esempio-barista-bologna.pdf`](https://fracabu.github.io/fletcher-skill/esempio/faretra-esempio-barista-bologna.pdf):
il PDF che Fletcher consegna, per un caso **inventato** (Giulia, barista, Bologna). Persona, locali, annunci e date
non esistono; per questo i contatti non hanno link né recapiti.

Si rigenera da `esempio/` (dati in `dati.json`, impaginazione in `faretra.html.j2`), ed è anche un punto di partenza
per il PDF dei tuoi casi:

```bash
pip install jinja2 playwright && playwright install chromium
python esempio/crea_pdf.py
```

`esempio/fonts/` contiene Host Grotesk in pesi fissi (SIL OFL 1.1, `OFL.txt`): con il font variabile Chromium
incorporerebbe nel PDF un font Type 3, che si copia e si cerca male.

## La landing

Online: https://fracabu.github.io/fletcher-skill/ (pubblicata da `.github/workflows/pages.yml` a ogni push
che tocca `landing/`).

Pagina statica: in locale si apre servendo la cartella `landing/` con un qualunque server locale, per esempio

```bash
cd landing && python -m http.server 8000
```

La scena 3D dell'hero è in `landing/src/shot3d.js`. Per ricostruire il file pronto
(`landing/assets/shot/shot3d.js`) servono [three.js](https://threejs.org) r187 ed esbuild:

```bash
cd landing
npm i three@0.187.0
sh build-shot.sh
```

## Licenza

La skill e il codice scritto per questo progetto sono sotto licenza MIT (vedi `LICENSE`).
Il nome e il logo di codecraft (`landing/assets/codecraft-logo.svg`) restano di codecraft: la licenza MIT
non li copre, e chi riusa il progetto non li usa per il proprio. Il logo si rigenera con `landing/src/logo_codecraft.py`
(scritte in Archivo e Geist Mono, SIL OFL 1.1).

Contenuti di terzi, con le loro condizioni:

- `landing/assets/shot/shot3d.js` include three.js (MIT, `landing/assets/shot/THREE-LICENSE.txt`);
  `landing/src/RoomEnvironment.js` viene dagli esempi di three.js (MIT).
- `landing/assets/system.*`, `landing/assets/motion/`, `landing/assets/ui/`, `landing/assets/diagrams/` e
  `landing/assets/moments/` vengono da
  [taste-skill](https://github.com/Leonxlnx/taste-skill) di Leonxlnx (MIT, `landing/assets/TASTE-SKILL-LICENSE.txt`).
- Icone in `landing/assets/icons/`: `ui-target.svg` da [Lucide](https://github.com/lucide-icons/lucide)
  (ISC, `LICENSE-lucide.txt`). I loghi delle fonti (Apify, Facebook, Google Maps, Instagram, LinkedIn)
  vengono da [gilbarbara/logos](https://github.com/gilbarbara/logos), Indeed e PubMed da
  [Simple Icons](https://github.com/simple-icons/simple-icons): disegni CC0. I loghi restano marchi dei
  rispettivi proprietari e indicano solo le fonti che la skill consulta.
- Font in `landing/assets/fonts/`: Host Grotesk e JetBrains Mono, SIL Open Font License 1.1 (file `OFL-*.txt`).
  Sono serviti dalla pagina stessa: nessuna richiesta a Google Fonts.
