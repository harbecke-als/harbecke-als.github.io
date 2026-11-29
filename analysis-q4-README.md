# Analysis-Grundlagen für Q4 – Kompetenzcheck und Training

Lernplattform zur Wiederholung der Analysis-Grundlagen vor Q4.1 Funktionenscharen. Sie nutzt dieselbe Engine wie `mathewettbewerb.html`, enthält aber weder die Duell-Arena noch Originalaufgaben.

Eine einzige Datei: `analysis-q4.html`. Kein Build-Schritt, keine Bibliotheken, keine externen Anfragen, keine Anmeldung.

## Inhalt

- **Kompetenzcheck** (Tab „Check“) mit 15 Aufgaben, je 3 aus jedem Bereich. Jede Aufgabe hat einen Versuch, es gibt keinen Tipp, und der Lösungsweg erscheint direkt danach.
  - Intern gibt es **vier gleich schwere Versionen (A–D)**. Welche ein Gerät zuerst bekommt, entscheidet der Zufall, danach folgen sie der Reihe nach (z. B. C → D → A → B). Den Schülern wird das nicht angezeigt. Gleiche Position heißt gleiche Kompetenz und gleiches Niveau, nur mit anderen Zahlen und Funktionen.
  - Auswertung als Ampel je Bereich: 3 von 3 richtig ist grün, 2 ist gelb, 0–1 ist rot.
  - Dazu gibt es eine empfohlene Reihenfolge, den Vergleich mit dem vorherigen Check und eine Verlaufstabelle. Gespeichert werden die letzten 10 Checks, die Version intern mit.
  - Check-Aufgaben erscheinen erst im Karteikasten, wenn sie im Check vorkamen. Falsch gelöste kommen dann in Fach 1.
  - **Parallelaufgaben sind eine Karte:** Die vier Varianten einer Check-Position (gleiche Aufgabe, andere Zahlen) bilden im Karteikasten genau eine Karte (Schlüssel `F_<bereich>_<position>`). Beim Üben erscheint eine schon im Check gesehene Variante, möglichst nicht dieselbe wie zuletzt.
- **5 Bereiche** mit je 2 Erklärungen (Merkkasten, vorgerechnetes Beispiel, Beispiel mit Lücken, typische Fehler) und einem Minicheck:
  1. Ableitungsregeln (Produkt- und Kettenregel)
  2. Funktionsuntersuchung ganzrationaler Funktionen
  3. Exponentialfunktion (ln-Gleichungen, Satz vom Nullprodukt, Grenzverhalten)
  4. Integralrechnung (Stammfunktion, Hauptsatz, Flächen, Stammfunktionsnachweis)
  5. Verschieben, Strecken, Spiegeln
- **110 eigene Aufgaben**: 50 Übungsaufgaben und 60 Check-Aufgaben (4 Versionen × 15) in drei Niveaus (★/★★ Pflicht, ★★★ Wahl), mit Tipp nach dem ersten Fehlversuch und Lösungsweg. Die ★★★-Aufgaben enthalten bereits einfache Parameteraufgaben als Brücke zu Q4.
- Karteikasten nach Leitner (5 Fächer), Punkte, Stufen, Tagesziel, Serie und Abzeichen. Optional lässt sich ein eigener Termin (z. B. Klausur) als Countdown eintragen.

## Buchbezug

Die Seitenangaben beziehen sich auf Math.SII Hessen 2.1 GK (Cornelsen), den Grundkursband. Die Aufgaben sind selbst erstellt. Einige Beispiele greifen Zahlenbeispiele aus dem Buch auf und sind mit „Buch S. …“ gekennzeichnet. Für Bereich 5 (Transformationen) hat das Buch kein eigenes Kapitel.

## Datenschutz

Der Fortschritt liegt ausschließlich im `localStorage` des Browsers (Schlüssel `q4ana.progress.v1`). Es werden keine Daten übertragen. Unter Fortschritt → Einstellungen lässt sich der Stand als Code sichern und auf einem anderen Gerät einlesen.

## Inhalte pflegen

Alle Inhalte stehen im ersten `<script>`-Block: `TOPICS` (Lernpfade) und `TASKS` (Aufgaben). Die Schreibweisen sind im Kopfkommentar erklärt.

- **Kennzeichnung:** `mini` = Minicheck, genau 3 je Bereich. `chk: 1–4` = Kompetenzcheck in Version A–D, je Version genau 3 je Bereich, mit denselben Niveaus wie Version A.
- **Antwortoptionen:** Bei Auswahlaufgaben steht die richtige Option im Inhalt an Position `c`. Die Plattform mischt die Reihenfolge bei jeder Anzeige.
- **Gerundete Ergebnisse:** `tol` legt die erlaubte Abweichung fest, z. B. `tol: 0.006` bei zwei Nachkommastellen.
- **IDs:** Aufgaben-IDs nie ändern, daran hängt der gespeicherte Fortschritt.
- **Selbsttest:** nach jeder Änderung `analysis-q4.html?check=1` aufrufen.
