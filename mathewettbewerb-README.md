# Mathe-Wettbewerb Hessen – Trainingsheft Klasse 8

Lernplattform zur Vorbereitung auf die 1. Runde des Mathematik-Wettbewerbs des Landes Hessen (Aufgabengruppe A, Termin 2026/27: 3. Dezember 2026).

Eine einzige Datei: `mathewettbewerb.html`. Kein Build-Schritt, keine Bibliotheken, keine externen Anfragen, keine Anmeldung.

## Inhalt

- 10 Themen mit je 2 Erklärungen (Merkkasten, vorgerechnetes Beispiel Schritt für Schritt, Beispiel mit Lücken, typische Fehler) und einem Minicheck mit Smiley-Einschätzung
- 147 eigene Übungsaufgaben im Format des Wettbewerbs, drei Niveaus (★ und ★★ Pflicht-Niveau, ★★★ Wahl-Niveau), mit Tipp nach dem ersten Fehlversuch und Lösungsweg
- Originalaufgaben 2021/22 bis 2025/26: verlinkt auf das offizielle Archiv, nach Themen zugeordnet, mit Abhaken und 90-Minuten-Probelauf
- Karteikasten nach Leitner mit 5 Fächern (Wiederholung heute, nach 1, 2, 4 und 7 Tagen)
- Punkte, Stufen, Tagesziel, Serie, Abzeichen, Countdown zum Wettbewerb
- Duell-Arena (Tab „Duell“): Tauziehen, Blitzrunde und Drei in einer Reihe, gegen den Computer (Leicht, Mittel, Profi) oder zu zweit an einem Gerät, mit zufällig erzeugten Aufgaben zu allen Themen des Pflichtteils

## Online stellen (GitHub Pages)

Variante A, bestehende Pages-Seite: Datei in das Repository `harbecke-als.github.io` legen. Sie ist danach unter `https://harbecke-als.github.io/mathewettbewerb.html` erreichbar.

Variante B, eigenes Repository: Datei als `index.html` in das Repository `Mathewettbewerb` legen und unter Settings → Pages den Branch `main` als Quelle wählen. Adresse: `https://harbecke-als.github.io/Mathewettbewerb/`. Pages aus einem privaten Repository setzt einen kostenpflichtigen GitHub-Tarif voraus, sonst muss das Repository öffentlich sein.

## Datenschutz

Der Fortschritt liegt ausschließlich im `localStorage` des Browsers (Schlüssel `mwh8.progress.v1`). Es werden keine Daten übertragen. Externe Seiten öffnen sich nur, wenn jemand auf einen Link zum Aufgabenarchiv tippt. Unter Fortschritt → Einstellungen lässt sich der Stand als Code sichern und auf einem anderen Gerät einlesen.

Hinweis für iPads: Safari löscht Website-Daten, wenn eine Seite längere Zeit nicht besucht wurde. Im privaten Modus wird nichts gespeichert; die Seite weist dann darauf hin.

## Urheberrecht

Die Übungsaufgaben und Erklärungen sind selbst erstellt. Die Originalaufgaben des Wettbewerbs sind nicht in der Datei enthalten, sondern nur verlinkt (`mathematik-wettbewerb.de`). Die Themenzuordnung der Originalaufgaben ist eine eigene Einordnung.

## Duell-Arena

- Die Duell-Aufgaben werden bei jedem Spiel neu erzeugt (eigene Aufgaben im Stil der Pflichtaufgaben, mit typischen Fehlern als falschen Antworten und Lösungsweg). Sie sind keine Karteikarten und haben keine festen IDs.
- Anbindung an das Trainingsheft: +5 Punkte pro richtiger Antwort, Sieg gegen den Computer +20/+35/+50 (Leicht/Mittel/Profi), Sieg zu zweit +20, sonst +10 fürs Durchziehen. Ein Duell zählt für die Serie, nicht für das Tagesziel.
- Fehler im Duell legen bis zu 6 passende Karteikarten der betroffenen Themen für heute in den Karteikasten: zuerst neue Karten (leichteste zuerst), sonst werden begonnene Karten vorgezogen, ohne sie zurückzustufen.
- Zu zweit zählen Punkte, Bilanz und Karteikasten nur für Spieler 1, also für den Fortschritt auf diesem Gerät. iPad hochkant: Die obere Hälfte ist für Spieler 2 gedreht.
- Die Duell-Daten liegen im selben Speicher (`duel` in `mwh8.progress.v1`) und wandern mit dem Sicherungscode mit. Alte Spielstände werden ohne Verlust übernommen.
- Gleichungen und Dreieckskonstruktionen (Wahlaufgaben W1, W2) sind nicht Teil der Duelle.
- Code: zweiter `<script>`-Block (`window.MWDuel`), Seite und Anbindung im dritten Block (App) unter „Duell-Arena“. Der Selbsttest `?check=1` erzeugt zusätzlich Duell-Aufgaben aller Themen und prüft sie.

## Inhalte pflegen

Alle Inhalte stehen im ersten `<script>`-Block der Datei: `TOPICS` (Lernpfade), `TASKS` (Aufgaben), `ORIG` (Verweise auf Originale). Die Schreibweisen sind dort im Kopfkommentar erklärt.

- Aufgaben-IDs nie ändern, daran hängt der gespeicherte Fortschritt.
- Selbsttest nach jeder Änderung: Seite mit `?check=1` aufrufen (`mathewettbewerb.html?check=1`). Geprüft werden doppelte IDs, lesbare Antworten, gekürzte Brüche, Tipps, Minichecks und Lücken.
- Neuer Jahrgang: in `ORIG` einen Eintrag mit Dateiname des Archivs und Themenzuordnung ergänzen, im dritten `<script>`-Block (App) die Konstante `DEFAULT_EXAM` auf den neuen Termin setzen.
