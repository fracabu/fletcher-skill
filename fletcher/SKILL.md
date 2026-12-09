---
name: fletcher
description: >-
  Trova contatti di lavoro concreti per una persona partendo dal suo profilo reale (the Bow), costruisce
  una candidatura su misura per ogni bersaglio (le frecce) e consegna un PDF sobrio con i contatti verificati
  alla fonte, la Top 5 e i messaggi (the Quiver). Vale per ogni mestiere: annunci, candidature spontanee,
  nuove aperture, docenze, incarichi. Trigger: "fletcher", "nuovo caso cerca lavoro", "trova lavoro a
  <persona>", "cerca contatti di lavoro per", "prepara la faretra", "voglio fargli ottenere un incarico in <ente>".
---

# Fletcher

Il fletcher è l'artigiano che fa le frecce a mano, una per una. Qui:

- **the Bow**, l'arco, è la **persona**: la forza viene da lei (competenze vere, lavori mostrati). Si parte sempre da lì.
- **le frecce** sono le **candidature**: una per bersaglio, costruita per quel bersaglio.
- **the Quiver**, la faretra, è la **consegna**: il PDF che il candidato tiene in mano.
- **il centro** è il risultato: un lavoro, un incarico, l'obiettivo professionale raggiunto.

Non si spara nel mucchio. Si contatta poco e bene, e **lo fa il candidato**, non noi.

## Dove si lavora

Nella cartella da cui l'utente ha aperto Claude Code (di solito `cerca-lavoro/`). Se contiene un `CLAUDE.md`,
leggerlo per primo: le sue regole vincono su questa skill. Se il caso esiste già, leggere `casi/<caso>/CASO.md`
e `log.md` prima di fare altro.

Caso nuovo = cartella `casi/<aaaa-mm>-<chi-o-cosa>/`:

```
CASO.md    brief, profilo in sintesi, stato, decisioni, domande aperte
log.md     ricerche fatte, fonti, costi
dati/      profilo e dati personali della persona: solo qui
output/    PDF, xlsx, CV e messaggi consegnati: solo qui
```

`dati/` e `output/` restano sul PC dell'utente: se la cartella è un repository git, vanno nel `.gitignore`.

## Due forme di tiro

Scegliere all'inizio, perché cambia tutto il lavoro:

| Forma | Quando | Consegna |
|---|---|---|
| **Ventaglio** | la persona cerca un posto in una zona, tanti bersagli possibili | PDF contatti per fasce A/B/C, Top 5, modelli di messaggio; se serve xlsx e CV |
| **Bersaglio unico** | un ente o un incarico preciso (master, docenza, azienda nominata) | dossier sul lavoro pubblico dei decisori, copione della telefonata, email, CV tematico |

## Primo messaggio (solo ciò che l'utente non ha già scritto)

1. **Chi** è la persona, **che ruolo** cerca, da quale profilo partire (Instagram, LinkedIn, CV, sito).
2. **Zona** e raggio, oppure «da remoto», oppure l'ente preciso.
3. La persona **sa ed è d'accordo**? Senza il suo consenso non si analizza il profilo né si scrive a suo nome.
4. **Tetto di spesa**: proporre 0 $ (solo fonti gratuite). Un servizio a pagamento solo con preventivo e ok.

## Le fasi

0. **Preventivo**, solo se serve un servizio a pagamento (per esempio uno scraper in cloud): cosa si lancia,
   quanti risultati, costo stimato, tetto massimo. Niente spesa senza ok esplicito per quel run;
   costo reale nel `log.md` del caso.
1. **the Bow → `dati/profilo.md`.** Competenze dedotte dai lavori mostrati, non dalle dichiarazioni.
   Ne escono le parole chiave delle ricerche e il «perché fa per lui/lei».
2. **Fonti gratuite prima**:
   - annunci: Indeed e Google Jobs (anche con la libreria open source JobSpy), portali del settore;
   - bacheche e gruppi locali, letti a vista nel browser, poche pagine;
   - attività della zona: Google Maps (telefono, sito, valutazione, aperture recenti);
   - bandi e incarichi pubblici: la pagina dell'ente («Bandi e concorsi», albo), mai chi la riassume;
   - decisori: pagine dell'ente, pubblicazioni, programmi di congressi. Solo lavoro pubblico.
3. **Ricerca mirata**: social delle aziende, nuove aperture, decisori. Strumenti a pagamento solo come riserva.
4. **Verifica e fasce.** Togliere i doppioni, riaprire ogni contatto alla fonte.
   - **A** richiesta attiva e recente (annuncio, bando, avviso);
   - **B** segnale di bisogno (nuova apertura, espansione, nuova edizione, «cerchiamo personale»);
   - **C** candidatura spontanea mirata.
   Per ogni voce: nome, luogo, canale, link alla fonte, data di verifica, una riga sul perché.
5. **the Quiver.** PDF sobrio: scheda profilo, contatti per fascia, Top 5 con «prima mossa», modelli di
   messaggio, consigli brevi. Se serve: xlsx, CV, messaggi personalizzati. Un modo semplice: una pagina HTML
   stampata in PDF con Playwright o con il browser.

## La mira: cosa pesa nella Top 5

- **Nuove aperture ed espansioni contano quanto la paga e la vicinanza.** Il primo candidato cercava un posto
  da dipendente ed è entrato come formatore in una catena che apriva un locale nuovo: la fascia B
  (o A con annuncio) può portare a un ruolo più alto di quello cercato.
- Nel bersaglio unico, la freccia è la **lettura vera del lavoro del decisore**: pubblicazioni, programma,
  moduli scoperti. Niente sviolinate.
- **Attenzione agli omonimi**: un cognome con l'iniziale («Rossi A.») può essere due persone diverse.
  Confrontare i nomi completi prima di attribuire un lavoro a qualcuno.

## Prima di consegnare

- [ ] Ogni contatto riaperto alla fonte, con data di verifica. Nessun annuncio scaduto.
- [ ] Ciò che arriva da altre AI o da chat incollate è un'ipotesi, mai una fonte.
- [ ] Una ricerca che non trova niente non prova che la cosa non esista: dirlo, non concluderlo.
- [ ] PDF letto pagina per pagina: link cliccabili, niente pagine vuote né testo tagliato.
- [ ] Dati da completare a cura del candidato evidenziati, non inventati.
- [ ] `CASO.md` e `log.md` del caso aggiornati.

## Mai

- Contattare aziende, enti o persone, o mandare messaggi in massa: lo fa il candidato.
- Spendere soldi o crediti senza ok per quel run.
- Raccogliere dati privati dei decisori (numeri personali, email non istituzionali, vita privata):
  solo lavoro pubblico e canali ufficiali.
- Scraper su LinkedIn (le sue regole d'uso lo vietano): si legge a vista, poche pagine.
- Mettere dati personali fuori da `dati/` e `output/` del caso.

## Dopo il centro

Quando arriva l'esito (assunto, incarico ottenuto, rifiuto), scriverlo nel `CASO.md` con cosa ha funzionato
e se il bersaglio vincente era nella Top 5. Se la lezione vale per i casi futuri, aggiungerla alla sezione
«La mira» di questa skill.
