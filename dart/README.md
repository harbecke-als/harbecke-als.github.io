# Oche Dart-Zähler

Seite: https://harbecke-als.github.io/dart/

- `index.html`: die ganze App in einer Datei, ohne externe Bibliotheken.
- `sw.js`, `manifest.webmanifest`, `icon-*.png`: Start ohne Internet und Symbol auf dem Startbildschirm.
- `oche.sql`: Tabellen und Funktionen für den Abgleich (Supabase-Projekt „Silvesterurlaub“, alles mit `oche_` am Anfang).
- `.github/workflows/oche-keepalive.yml`: spricht die Datenbank zweimal täglich an, damit Supabase sie nicht pausiert.

Der Abgleich läuft über einen geheimen Schlüssel im privaten Link (`#k=…`). In der Datenbank steht nur dessen Hash. Der Schlüssel in `index.html` ist der öffentliche API-Schlüssel und gibt allein keinen Zugriff auf Statistiken.

**Datenbank pausiert?** Im Supabase-Dashboard auf „Resume“ klicken. Jedes Gerät hält den vollen Verlauf und reicht Fehlendes nach.

**Umzug in ein anderes Projekt:** `oche.sql` dort ausführen, Adresse und API-Schlüssel in `index.html` und im Workflow ersetzen. Die Geräte füllen die neue Datenbank beim nächsten Öffnen.
