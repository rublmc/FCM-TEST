# TEST 4.5.0 · Build 4500 · 30.12.2026
[Öffentlicher Start](https://rublmc.github.io/FCM-TEST/test-v4500/) · [Pages-Lauf 52745844561](https://github.com/rublmc/FCM-TEST/actions/runs/52745844561) erfolgreich.

Kandidat mit Archiv auf dev/v4.5.0 bei 364448155921286c27f9900a47fb0eddbabd5e87. TEST-Pages main fca1767b42192de36be69aeec83d4502fe552be2 fügt nur den neuen Pfad und dessen Verifikation hinzu. Startseite und 38 Dateien mit reports/v4.3.0/verify-pages.py und --build 4500 per HTTPS bytegleich geprüft. Öffentlicher Browserlauf reports/v4.2.3/pages-smoke.cjs mit FCM_RELEASE=4.5.0 und FCM_BUILD=4500 in Chromium und WebKit, HTTP 200, eigene Stores und Scope, Cache 4d0254d0f819fc5a, neue Karriere, Updatesuche und Offline-Wiederaufnahme erfolgreich. Chromium meldete keine Installationsfehler.

[ZIP herunterladen](https://raw.githubusercontent.com/rublmc/FCM-TEST/364448155921286c27f9900a47fb0eddbabd5e87/backups/FC_Manager_27_v4.5.0.zip)
SHA-256 `daa0bd6528a789454b7222b064e2206d090166078274b7672df282b794c13ad6`. 1.519.887 Bytes, 38 Spieldateien und 3 Dokumente inklusive Übergabe. ZIP-Test und entpackter Abgleich bestanden. Erneuter Download bytegleich, daraus Chromium-Start und Offline-Karriere bestanden.

Rückfall bei TEST-Problemen über den unveränderten Pfad test-v4400 mit eigenem älterem JSON-Backup. Keine Rückwärtsmigration zusichern. 4500-Slot vorher sichern und installierte Pakete behalten. Keine Speicher löschen. Kein LIVE-Push. LIVE main beim Kontrollabruf unverändert 41a67d7fbdf707ed8e91f5145382aa9b0a4bb3ae. Offene Punkte und iPhone-Prüfung siehe [Bericht](../../FCM_TESTBERICHT_4.5.0.md). Keine LIVE-Empfehlung.
