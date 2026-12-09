# Fletcher

Una skill per [Claude Code](https://claude.com/claude-code) che trova contatti di lavoro concreti per una persona,
partendo dal suo profilo reale. Vale per ogni mestiere: annunci, candidature spontanee, nuove aperture,
docenze, incarichi.

- **the Bow**: la persona e il suo profilo. Si parte dai lavori che mostra, non da quello che dichiara.
- **le frecce**: le candidature, una per bersaglio.
- **the Quiver**: il PDF consegnato, con i contatti verificati alla fonte, la Top 5 e i messaggi pronti.

Fletcher non contatta nessuno: prepara il materiale, e a scrivere è il candidato.

## Cosa c'è qui

```
fletcher/SKILL.md   la skill
landing/            la pagina di presentazione (HTML statico)
```

## Installa

```bash
git clone <url-del-repository> fletcher-skill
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

Contenuti di terzi, con le loro condizioni:

- `landing/assets/shot/shot3d.js` include three.js (MIT, `landing/assets/shot/THREE-LICENSE.txt`);
  `landing/src/RoomEnvironment.js` viene dagli esempi di three.js (MIT).
- `landing/assets/system.*`, `landing/assets/motion/` e `landing/assets/ui/` vengono da
  [taste-skill](https://github.com/Leonxlnx/taste-skill) di Leonxlnx (MIT, `landing/assets/TASTE-SKILL-LICENSE.txt`).
- Icone in `landing/assets/icons/`: `ui-user.svg` e `ui-target.svg` da [Lucide](https://github.com/lucide-icons/lucide)
  (ISC, `LICENSE-lucide.txt`); `pdf2.svg` da [vscode-icons](https://github.com/vscode-icons/vscode-icons)
  (MIT, `LICENSE-vscode-icons.txt`). Il simbolo PDF resta un marchio del suo proprietario.
- Font in `landing/assets/fonts/`: Host Grotesk e JetBrains Mono, SIL Open Font License 1.1 (file `OFL-*.txt`).
  Sono serviti dalla pagina stessa: nessuna richiesta a Google Fonts.
