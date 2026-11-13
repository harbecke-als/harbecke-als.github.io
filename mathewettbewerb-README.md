# Mathe-Wettbewerb Hessen – Trainingsheft Klasse 8

Lernplattform zur Vorbereitung auf die 1. Runde des Mathematik-Wettbewerbs des Landes Hessen (Aufgabengruppe A, Termin 2026/27: 3. Dezember 2026).

Eine einzige Datei: `mathewettbewerb.html`. Kein Build-Schritt, keine Bibliotheken, keine externen Anfragen, keine Anmeldung.

## Inhalt

- 10 Themen mit je 2 Erklärungen (Merkkasten, vorgerechnetes Beispiel Schritt für Schritt, Beispiel mit Lücken, typische Fehler) und einem Minicheck mit Smiley-Einschätzung
- 147 eigene Übungsaufgaben im Format des Wettbewerbs, drei Niveaus (★ und ★★ Pflicht-Niveau, ★★★ Wahl-Niveau), mit Tipp nach dem ersten Fehlversuch und Lösungsweg
- Originalaufgaben 2021/22 bis 2025/26: verlinkt auf das offizielle Archiv, nach Themen zugeordnet, mit Abhaken und 90-Minuten-Probelauf
- Karteikasten nach Leitner mit 5 Fächern (Wiederholung heute, nach 1, 2, 4 und 7 Tagen)
- Punkte, Stufen, Tagesziel, Serie, Abzeichen, Countdown zum Wettbewerb

## Online stellen (GitHub Pages)

Variante A, bestehende Pages-Seite: Datei in das Repository `harbecke-als.github.io` legen. Sie ist danach unter `https://harbecke-als.github.io/mathewettbewerb.html` erreichbar.

Variante B, eigenes Repository: Datei als `index.html` in das Repository `Mathewettbewerb` legen und unter Settings → Pages den Branch `main` als Quelle wählen. Adresse: `https://harbecke-als.github.io/Mathewettbewerb/`. Pages aus einem privaten Repository setzt einen kostenpflichtigen GitHub-Tarif voraus, sonst muss das Repository öffentlich sein.

## Datenschutz

Der Fortschritt liegt ausschließlich im `localStorage` des Browsers (Schlüssel `mwh8.progress.v1`). Es werden keine Daten übertragen. Externe Seiten öffnen sich nur, wenn jemand auf einen Link zum Aufgabenarchiv tippt. Unter Fortschritt → Einstellungen lässt sich der Stand als Code sichern und auf einem anderen Gerät einlesen.

Hinweis für iPads: Safari löscht Website-Daten, wenn eine Seite längere Zeit nicht besucht wurde. Im privaten Modus wird nichts gespeichert; die Seite weist dann darauf hin.

## Urheberrecht

Die Übungsaufgaben und Erklärungen sind selbst erstellt. Die Originalaufgaben des Wettbewerbs sind nicht in der Datei enthalten, sondern nur verlinkt (`mathematik-wettbewerb.de`). Die Themenzuordnung der Originalaufgaben ist eine eigene Einordnung.

## Inhalte pflegen

Alle Inhalte stehen im ersten `<script>`-Block der Datei: `TOPICS` (Lernpfade), `TASKS` (Aufgaben), `ORIG` (Verweise auf Originale). Die Schreibweisen sind dort im Kopfkommentar erklärt.

- Aufgaben-IDs nie ändern, daran hängt der gespeicherte Fortschritt.
- Selbsttest nach jeder Änderung: Seite mit `?check=1` aufrufen (`mathewettbewerb.html?check=1`). Geprüft werden doppelte IDs, lesbare Antworten, gekürzte Brüche, Tipps, Minichecks und Lücken.
- Neuer Jahrgang: in `ORIG` einen Eintrag mit Dateiname des Archivs und Themenzuordnung ergänzen, im zweiten `<script>`-Block die Konstante `DEFAULT_EXAM` auf den neuen Termin setzen.
