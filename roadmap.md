# TIGER LANE - Piano di implementazione e miglioramento

Aggiornato: 18/12/2026

## Obiettivo

Portare TIGER LANE da prototipo funzionante a prodotto affidabile per la pianificazione, esecuzione e analisi degli allenamenti di nuoto.

Il piano distingue:
- Funzionalità esistenti da consolidare.
- Funzionalità incomplete da terminare.
- Miglioramenti tecnici e di esperienza utente.
- Evoluzioni future, non ancora approvate.

## Stato attuale

| Area | Stato | Note |
|---|---|---|
| Interfaccia responsive | Implementata | Da verificare su dispositivi reali |
| Navigazione | Implementata | Design System da mantenere nascosto |
| Home | Implementata | Da verificare con dati reali |
| Generatore allenamenti | Implementato | Regole da validare |
| Dettaglio allenamento | Implementato | Da consolidare |
| Modalità Vasca | Implementata | Verificare interruzioni e recupero |
| Storico allenamenti | Implementato | Verificare persistenza e filtri |
| Progressi | Implementati | Validare calcoli e statistiche |
| Profilazione | Non completata | Non presentarla come funzionalità definitiva |
| Onboarding | Presente | Utilizza dati dimostrativi |
| Installazione PWA | Presente | Verificare installazione reale |
| Import FIT/TCX/GPX | Non implementato | Attualmente stub |
| Integrazione AI | Non implementata | Attualmente stub |
| Test automatici | Parziali | Tre file di test applicativi |

Gli stati indicano la presenza del codice, non la validazione completa delle funzionalità.

---

## P0 - Correzioni e consolidamento immediato

### P0.1 - Eliminare riferimenti personali dimostrativi

- [x] Non visualizzare nomi di utenti dimostrativi nel codice dell'interfaccia.
- [x] Eliminare il nome dalla barra laterale.
- [x] Rimuovere i campi nome da Profilo e Onboarding.
- [ ] Verificare Home, Profilo, Onboarding e schermate allenamento con test.
- [ ] Gestire correttamente i dati locali già salvati.
- [ ] Non mostrare dati di profilazione come se fossero reali.

Accettazione: nessun nome dimostrativo visibile nell'interfaccia, anche con dati locali precedenti.

### P0.2 - Nascondere Design System

- [x] Rimuovere il collegamento dalla navigazione laterale.
- [ ] Verificare l'assenza di altri collegamenti pubblici.
- [ ] Decidere se mantenere accessibile la pagina tramite URL diretto.
- [ ] Se necessario, escluderla dalle rotte pubbliche.

Accettazione: nessun collegamento al Design System nell'interfaccia utente.

### P0.3 - Affidabilità della persistenza

- [ ] Verificare il caricamento dello stato da localStorage.
- [ ] Validare struttura e versione dei dati salvati.
- [ ] Gestire JSON corrotto e dati incompatibili.
- [ ] Gestire errori di scrittura e spazio esaurito.
- [ ] Evitare la perdita silenziosa dei dati.
- [ ] Verificare il comportamento durante l'idratazione.
- [ ] Aggiungere test di recupero e persistenza.

Accettazione: dati validi preservati; errori gestiti senza perdita silenziosa.

### P0.4 - Verifica tecnica di base

- [ ] Eseguire npm run lint.
- [ ] Eseguire npm run test.
- [ ] Eseguire npm run build.
- [ ] Verificare gli errori TypeScript.
- [ ] Registrare e correggere eventuali regressioni introdotte.

Accettazione: lint, test e build completati senza errori.

---

## P1 - Completare le funzionalità principali

### P1.1 - Generatore allenamenti

File principali: src/lib/lane/generator.ts, patterns.ts, drills.ts.

- [ ] Verificare la somma delle distanze generate.
- [ ] Validare recuperi, ripetute e tempi stimati.
- [ ] Controllare la distribuzione delle zone di intensità.
- [ ] Verificare compatibilità tra obiettivo, livello e volume.
- [ ] Gestire parametri estremi e combinazioni non valide.
- [ ] Verificare riproducibilità con seed identico.
- [ ] Aggiungere test sui casi limite.

Accettazione: ogni allenamento generato rispetta i vincoli dichiarati.

### P1.2 - Modalità Vasca

- [ ] Verificare avvio, pausa, ripresa e conclusione.
- [ ] Gestire aggiornamento pagina e interruzione della sessione.
- [ ] Evitare salvataggi duplicati.
- [ ] Verificare timer e conteggio delle ripetute.
- [ ] Verificare comportamento con schermo bloccato.
- [ ] Gestire correttamente Wake Lock non disponibile.
- [ ] Aggiungere test sui passaggi di stato.

Accettazione: una sessione non viene persa o duplicata nei flussi previsti.

### P1.3 - Storico e progressi

- [ ] Verificare ordinamento e filtri degli allenamenti.
- [ ] Controllare aggregazioni di distanza e durata.
- [ ] Verificare statistiche per stile e zona.
- [ ] Gestire storico vuoto.
- [ ] Gestire sessioni incomplete.
- [ ] Verificare aggiornamento dopo una nuova sessione.
- [ ] Aggiungere test sui calcoli statistici.

Accettazione: le statistiche corrispondono ai dati registrati.

### P1.4 - Profilazione e onboarding

Stato: funzionalità non ancora completata.

- [ ] Definire quali informazioni sono realmente necessarie.
- [ ] Distinguere parametri di allenamento e profilo personale.
- [ ] Definire valori iniziali senza identità fittizie.
- [ ] Validare gli input.
- [ ] Verificare salvataggio e modifica dei parametri.
- [ ] Evitare che i dati demo sovrascrivano quelli reali.
- [ ] Decidere quando attivare la profilazione completa.

Accettazione: nessuna funzionalità presentata come completa prima della sua implementazione.

---

## P2 - Migliorare esperienza utente e qualità

### P2.1 - Interfaccia

- [ ] Verificare leggibilità durante l'allenamento in piscina.
- [ ] Migliorare dimensioni e contrasto dei controlli.
- [ ] Verificare navigazione da tastiera.
- [ ] Verificare etichette accessibili e focus.
- [ ] Gestire stati vuoti, caricamento ed errore.
- [ ] Verificare layout su smartphone e tablet.
- [ ] Controllare feedback delle azioni importanti.

### P2.2 - PWA

- [ ] Testare installazione Android.
- [ ] Testare aggiunta alla Home su iOS.
- [ ] Verificare icone e manifest.
- [ ] Verificare apertura da icona installata.
- [ ] Controllare aggiornamento della versione pubblicata.
- [ ] Non aggiungere Service Worker offline senza requisito esplicito.

### P2.3 - Manutenibilità

- [ ] Individuare componenti UI realmente utilizzati.
- [ ] Individuare dipendenze inutilizzate.
- [ ] Ridurre duplicazioni effettivamente riscontrate.
- [ ] Mantenere le regole di allenamento in src/lib/lane.
- [ ] Mantenere la persistenza negli effetti di LaneProvider.
- [ ] Evitare astrazioni non necessarie.
- [ ] Aggiornare README con architettura e limiti reali.

### P2.4 - Qualità e prestazioni

- [ ] Misurare dimensione dei bundle.
- [ ] Verificare tempi di caricamento delle pagine.
- [ ] Controllare rendering e aggiornamenti superflui.
- [ ] Verificare accessibilità con strumenti automatici.
- [ ] Integrare test sui flussi principali.
- [ ] Verificare comportamento SSR e idratazione.

---

## P3 - Evoluzioni future da valutare

Queste attività non sono approvate per l'implementazione immediata.

### P3.1 - Importazione allenamenti

- [ ] Definire requisiti per FIT, TCX e GPX.
- [ ] Implementare parsing e validazione.
- [ ] Gestire unità di misura e timestamp.
- [ ] Prevenire importazioni duplicate.
- [ ] Testare file validi, corrotti e incompleti.

### P3.2 - Generazione assistita da AI

- [ ] Definire i casi d'uso rispetto al generatore locale.
- [ ] Valutare costi e benefici.
- [ ] Usare il gateway Lovable per le chiamate ai modelli.
- [ ] Validare gli output prima dell'utilizzo.
- [ ] Prevedere fallback alle regole locali.
- [ ] Non esporre credenziali nel browser.

### P3.3 - Evoluzione della persistenza

- [ ] Valutare backup ed esportazione dati.
- [ ] Valutare sincronizzazione tra dispositivi.
- [ ] Definire eventuale autenticazione.
- [ ] Valutare provider remoto per gli allenamenti.
- [ ] Gestire eventuali modifiche database tramite Lovable.

### P3.4 - Funzionalità sportive avanzate

- [ ] Pianificazione settimanale.
- [ ] Progressione del carico.
- [ ] Analisi delle prestazioni nel tempo.
- [ ] Obiettivi e cicli di allenamento.
- [ ] Personalizzazione basata sulle sessioni completate.

---

## Ordine di esecuzione consigliato

1. P0.1 e P0.2: coerenza dell'interfaccia.
2. P0.4: stabilire lo stato tecnico effettivo.
3. P0.3: protezione dei dati.
4. P1.1: affidabilità del generatore.
5. P1.2: affidabilità della Modalità Vasca.
6. P1.3: correttezza dello storico e delle statistiche.
7. P1.4: definizione e completamento della profilazione.
8. P2: esperienza utente, accessibilità e prestazioni.
9. P3: nuove funzionalità, solo dopo decisione esplicita.

## Regole di completamento

Ogni attività deve rispettare questi criteri:

- Modifica limitata al perimetro richiesto.
- Nessuna regressione delle funzionalità esistenti.
- Test mirati per nuova logica o bug corretti.
- Lint, test e build verificati.
- Documentazione aggiornata quando necessario.
- Nessuna modifica manuale a file generati o migrazioni gestite da Lovable.
- Attività marcata come completata solo dopo verifica effettiva.

## Verifiche ancora aperte

Questo piano deriva dall'analisi preliminare del repository.

Non sono ancora stati verificati:
- Esito effettivo di lint, test e build.
- Correttezza completa degli algoritmi sportivi.
- Accessibilità delle schermate.
- Prestazioni su dispositivi reali.
- Affidabilità dei flussi end-to-end.

Le attività non verificate rimangono aperte.
