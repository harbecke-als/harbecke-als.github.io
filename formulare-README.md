# Formulare – Alte Landesschule

Formularplattform für das Kollegium: Formular auswählen, Fragebogen ausfüllen, fertiges Schreiben als PDF speichern oder direkt drucken.

Adresse: `https://harbecke-als.github.io/formulare.html`
Direktlinks: `#mahnung`, `#foerderplan-deutsch`, `#foerderplan-mathematik`, `#foerderplan-latein`, `#foerderplan-andere` (an die Adresse anhängen)

Eine einzige Datei: `formulare.html`. Kein Build-Schritt, keine Bibliotheken, keine externen Anfragen, keine Anmeldung.

## Formulare

- **Mitteilung zum Leistungsstand (Mahnung Sek I)** – `#mahnung`. Elternbrief auf Basis der Vorlage `Sek1-Eltern.doc` (Stand 20.05.2021): Empfänger, Schülerin/Schüler, betroffene Fächer (bis zu 8, sortiert: Note 6 vor Note 5 vor „nur schwach ausreichend“), Einschätzung der Versetzung, Klassenleitung, Datum. Seite 2 enthält die Hinweise zur Versetzung, die Unterschriften und den Rückmeldeabschnitt, in dem Name, Klasse und Datum bereits eingetragen sind.
- **Förderpläne (bei Note 4- und schlechter)** – vier Formulare nach den Vorlagen „Förderplan … ausfüllbar“, gebaut aus einer gemeinsamen Vorlage (`makeFoerderplan`):

  | Formular | Maßnahmen | Förderangebote |
  |---|---|---|
  | Deutsch `#foerderplan-deutsch` | Häusliche Nacharbeit (Themen), Mitarbeit, Hausaufgaben, Material, Sonstiges | Private Nachhilfe |
  | Mathematik `#foerderplan-mathematik` | Üben/Wiederholen (Inhalte), Mitarbeit, Hausaufgaben, Material, Sonstiges | Förderzentrum (Kl. 5–10) **oder** FU Sportklassen, Private Nachhilfe |
  | Latein `#foerderplan-latein` | Vokabeln, Grammatik (Themen), Mitarbeit, Hausaufgaben, Material, Sonstiges | Förderzentrum (Kl. 7–10) **oder** FU Sportklassen, Private Nachhilfe |
  | Übrige Fächer `#foerderplan-andere` | Fach frei wählbar; Häusliche Nacharbeit (Themen), Mitarbeit, Hausaufgaben, Material, Sonstiges | – |

  Themen werden zeilenweise eingegeben (höchstens 12 Zeilen), jede Zeile wird ein Aufzählungspunkt. Wird „Sonstiges“ angehakt, erscheint ein Textfeld; der Inhalt steht im PDF direkt hinter „Sonstiges:“ (höchstens 400 Zeichen, mehrere Zeilen werden mit Semikolon verbunden). „Sonstiges“ gibt es in allen vier Förderplänen; in der Deutsch-Vorlage fehlte es. Im PDF erscheinen nur die angekreuzten Maßnahmen und Angebote, in der Reihenfolge der Vorlage. Der Förderplan bricht bei vielen Einträgen automatisch auf eine zweite Seite um; der typische Fall passt auf eine Seite. Die Option „Förderunterricht für Sportklassenschüler/innen“ erscheint nur, wenn die eingetragene Klasse ein „b“ enthält (Sportklassen, z. B. 5b, 7B); wird die Klasse danach geändert, verschwindet die Option und die Auswahl springt auf „Keines“ (Regel: `isSportClass`). Bei Förderzentrum oder FU Sportklassen wird der Abschnitt **Anmeldung** zum Abtrennen unten angehängt, mit Name, Klasse, Fach und dem passenden Häkchen bereits eingetragen.

- **Protokoll der Klassenkonferenz** – `#protokoll-klassenkonferenz`. Struktur nach der Vorlage „Protokoll der Klassenkonferenz“ (Rahmendaten, Ladung/Beschlussfähigkeit, Anwesende, Tagesordnung, Tagesordnungspunkte 1–5 mit Abstimmung, Unterschriften Protokoll und Vorsitz). **Kein Feld ist Pflicht.** Beim Online-Ausfüllen nehmen leere Felder möglichst wenig Platz ein: leere Tagesordnungspunkte erscheinen nur mit „–“, leere Zeilen bei den Anwesenden entfallen. Nur die **leere Vorlage** (Button „Leere Vorlage (PDF)“, intern `render(d, { blank: true })`) enthält Schreiblinien und leere Kästchen. Die Karte auf der Startseite bietet zwei Wege: **Online ausfüllen** (Fragebogen mit Vorschau) und **Leere Vorlage (PDF)** – lädt die unausgefüllte Vorlage (2 Seiten, `Protokoll-Klassenkonferenz_Vorlage.pdf`) direkt herunter. Weitere Formulare bekommen diesen Button mit `blankTemplate: true`; lange Texte brechen automatisch auf Folgeseiten um. Textfelder: ein Absatz pro Zeile.

## Bedienung

1. Formular auf der Startseite antippen.
2. Fragen beantworten. Die Vorschau rechts (am Handy unterhalb) zeigt das Schreiben sofort so, wie es gedruckt wird.
3. **PDF speichern** oder **Drucken**. Fehlende Angaben werden rot markiert, der Cursor springt zum ersten fehlenden Feld.
4. Der **Dateiname** steht im letzten Abschnitt und wird automatisch gebildet: `Mahnung_8c_Muster_Anna_2026-12-08` bzw. `Förderplan_Mathematik_8c_Muster_Anna_2026-12-08` (Typ, Fach, Klasse, Nachname, Vorname, Datum – so sortieren sich die Dateien im Ordner nach Klasse). Er lässt sich überschreiben; leeres Feld = wieder automatisch. Derselbe Name gilt für **Drucken → Als PDF sichern**.

## Datenschutz

Alle Angaben bleiben im Browserfenster. Es wird nichts gespeichert (auch nicht im `localStorage`) und nichts übertragen. Nach dem Schließen der Seite sind die Eingaben weg; beim Verlassen mit Eingaben fragt die Seite nach. Das PDF entsteht vollständig im Browser.

## Warum das Layout überall gleich ist

Das Schreiben wird nicht als ausfüllbares PDF verteilt, sondern im Browser fertig gesetzt:

- Eine kleine Layout-Engine (erster `<script>`-Block) beschreibt jede Seite in Millimetern und erzeugt daraus sowohl das PDF als auch die Vorschau und den Druck. Zeilenumbruch und Blocksatz rechnet sie selbst mit den Original-Zeichenbreiten von Helvetica. Kein Reader und kein Browser bricht den Text neu um.
- Das PDF nutzt die PDF-Standardschriften Helvetica und Helvetica-Bold. Jeder PDF-Reader (Acrobat, Vorschau, Edge, Chrome, iOS, Android) bringt sie mit oder ersetzt sie durch eine Schrift mit identischen Zeichenbreiten.
- Im PDF gibt es keine Formularfelder mehr, die je nach Programm anders dargestellt werden. Der Text ist trotzdem durchsuchbar und kopierbar.

Grenze: Die Schrift wird nicht eingebettet. Wo keine echte Helvetica vorhanden ist (z. B. Windows), zeichnet der Reader die Buchstaben mit Arial oder einer gleich breiten Ersatzschrift. Position, Umbruch und Seitenaufteilung bleiben identisch; die Buchstabenform kann minimal abweichen.

Zeichen außerhalb des westeuropäischen Zeichensatzes werden angeglichen (z. B. Ł → L, ş → s, ı → i). Die Seite zeigt dazu einen Hinweis. Nicht lateinische Schrift (z. B. Kyrillisch) wird als Fehler gemeldet.

## Pflege

Alle Inhalte stehen im zweiten `<script>`-Block:

- `CONFIG.school` – Anschrift, Telefon, E-Mail, Internet.
- `CONFIG.headOfSchool` (Alexander Flake) und `CONFIG.office` – **Sekretariatsnamen stammen noch aus der Vorlage 2021, bitte prüfen**; beide erscheinen auf jedem Schreiben.
- `CONFIG.subjects` – Vorschlagsliste für das Fach (freie Eingabe bleibt möglich).
- `FOERDER` – Zeiten und Räume des Förderzentrums sowie die Ansprechpartnerinnen für die Anmeldung (Frau Borusiak/Frau Best, Frau D. Richter). **Stand der übermittelten Vorlagen – bitte jährlich prüfen.** Die Klassenstufen je Fach stehen in `makeFoerderplan` (`school: 'Klassen 5–10'`).
- `Letter` – gemeinsamer Briefbogen nach DIN 5008 Form B (Kopf, Falzmarken, Anschriftfeld mit Rücksendeangabe, Informationsblock, Fußzeile). Neue Formulare nutzen ihn, damit alle Schreiben gleich aussehen.

Die Texte der Mahnung (Hinweise 1–4, Beratungssatz, Rückmeldeabschnitt) sind wörtlich aus der Vorlage übernommen. Geändert wurde nur die Lückentext-Struktur: Die Fächer stehen in einer Tabelle, und von den beiden Ankreuzfeldern zur Versetzung erscheint nur der gewählte Satz („(s. u.)“ wurde zu „(siehe Seite 2)“). Neu sind Betreffzeile, Anschriftfeld und Fußzeile. Die Versetzungsbestimmungen auf Seite 2 entsprechen dem Stand von 2021 und sollten vor dem Einsatz mit der Schulleitung abgeglichen werden.

Die Texte der Förderpläne sind wörtlich aus den Vorlagen übernommen. Abweichungen: Statt zweier Ankreuzfelder für den Anlass erscheint nur der gewählte; „Abschnitt ‚Anmeldung‘ unten“ heißt jetzt „am Ende dieses Förderplans“, weil die Anmeldung bei langen Plänen auf Seite 2 steht; die Fußnote ist mit * statt ¹ markiert (¹ fehlt in manchen Ersatzschriften); unter der Unterschriftslinie der Eltern steht „Unterschrift einer/eines Erziehungsberechtigten“ mit der Überschrift „Kenntnisnahme“.

## Neues Formular hinzufügen

Im Array `FORMS` ein Objekt ergänzen. Es erscheint automatisch als Karte auf der Startseite.

```js
{
  id: 'beispiel',                 // Adresse: formulare.html#beispiel
  group: 'Elternbriefe',          // Überschrift auf der Startseite
  title: 'Titel der Karte',
  description: 'Ein Satz, wofür das Formular gedacht ist.',
  sections: [                     // nummerierte Abschnitte im Fragebogen
    { title: 'Abschnitt', fields: [
      { id: 'name', type: 'text', label: 'Name', required: true, max: 40 },
      { row: [ {…}, {…} ] },     // zwei Felder nebeneinander
    ] },
  ],
  validate(d) { return {}; },     // optional: { feldId: 'Meldung' }
  fileName(d) { return Letter.fileName(['Typ', d.klasse, d.lastName, d.date]); }, // Vorschlag, ohne .pdf
  render(d) {                     // gibt ein DocEngine.Doc zurück
    const doc = new DocEngine.Doc({ title: '…' });
    const p = doc.addPage();
    Letter.head(p); /* … */ Letter.footer(p, 1, 1);
    return doc;
  },
  samples: [ {…} ],               // Testdaten für den Selbsttest
}
```

Feldtypen: `text` (mit `list` für eine Vorschlagsliste), `textarea` (`maxLines`, `rows`), `checks` (mehrere Häkchen, Wert ist ein Array), `date`, `radio` (`options: [{ v, t, d }]`, `compact` für kurze Optionen nebeneinander), `rows` (Tabelle mit `columns` aus `text`/`select`, `max` Zeilen). Gemeinsame Eigenschaften: `required`, `max` (Zeichen), `placeholder`, `hint`, `default` (Wert oder Funktion), `showIf: d => …` (nur anzeigen, wenn die Bedingung gilt).

Zeichenbefehle der Seite (Maße in mm, `y` ist die Grundlinie):

- `p.text(x, y, inhalt, { size, f: 'B', color, align: 'right' | 'center' })`
- `p.fit(x, y, maxBreite, inhalt, {…})` – wie `text`, verkleinert lange Eingaben bis 75 %. Für alles verwenden, was aus dem Fragebogen kommt.
- `p.para(x, y, breite, inhalt, { size, lead, align: 'justify' })` – Absatz mit Umbruch, gibt die Grundlinie der nächsten Zeile zurück.
- `p.line`, `p.rect`, `p.circle`, `Letter.checkbox(p, x, y, angekreuzt)`
- Mehrseitige Formulare: Seiten mit `doc.addPage()` anlegen, `Letter.runningHead` ab Seite 2, Fußzeilen am Ende mit `Letter.footer(p, nr, gesamt)` (Beispiel: `need()`/`newPage()` in `makeFoerderplan`).
- Inhalt: `'Text'`, `{ b: 'fett' }` oder ein Array daraus, z. B. `['Klasse ', { b: '8c' }]`.

## Selbsttest

`formulare.html?check=1` aufrufen – nach jeder Änderung. Für jedes Formular werden das leere Formular und alle `samples` geprüft: Pflichtfelder, Layoutwarnungen (zu lange Texte), Texte innerhalb der Seite, nichts über der Fußzeile, keine überlappenden Texte, gültige PDF-Struktur. Geprüft wird außerdem, dass alle Texte im Satzspiegel (25–190 mm) bleiben. Das zweite und dritte Beispiel der Mahnung sowie das zweite Beispiel jedes Förderplans sind Grenzfälle (lange Namen mit Sonderzeichen, alle Felder auf Maximallänge, alle Maßnahmen angekreuzt).

## Ausbaustufe 2: Anmeldung und Wiedervorlage (noch nicht umgesetzt)

Ziel: Anmeldung mit dem Schulkonto (Microsoft-Tenant), ausgefüllte Formulare speichern, später wieder öffnen und als Vorlage für den nächsten Fall nutzen.

Vorbereitet ist das bereits: Alle Eingaben eines Formulars liegen in einem einfachen JSON-Objekt (`cur.data`), das sich unverändert speichern und wieder laden lässt. Die PDF-Erzeugung bleibt im Browser.

Zwei Wege:

- **A – Supabase Auth mit Microsoft-Anmeldung.** Entra-App-Registrierung im Schul-Tenant (nur Konten der Organisation), in Supabase als Azure-Anmeldeanbieter eintragen. Tabelle `form_drafts` (`id`, `owner`, `form_id`, `title`, `data jsonb`, `created_at`, `updated_at`) mit Row Level Security „nur eigene Einträge“. Wenig eigener Code, die Seite bleibt auf GitHub Pages.
- **B – MSAL.js + Vercel Edge + Supabase** wie bei der Dienstbefreiungs-App. Die Seite holt per MSAL ein Token, eine Edge-Funktion prüft es und schreibt mit Service-Key in Supabase. Mehr Aufwand, dafür Rollen über Sicherheitsgruppen (z. B. Schulleitung sieht alle Mahnungen einer Klasse) und ein Audit-Trail an einer Stelle.

Datenschutz vor dem Start klären: Dann liegen Schülernamen und Noten auf einem Server. Nötig sind Region EU (Frankfurt), Auftragsverarbeitungsvertrag, Eintrag ins Verzeichnis der Verarbeitungstätigkeiten, eine Löschfrist (z. B. Ende des Schuljahres) und die Abstimmung mit Schulleitung und Datenschutzbeauftragter/m.
