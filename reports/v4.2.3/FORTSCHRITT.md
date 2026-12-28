# Fortschritt · 4.2.3 TEST · Build 4203

## 28.12.2026 · Bestandsaufnahme

Basis `6a946085e35207d0e9c7c9a65ae9fdfcae5b5071` auf FCM-TEST mit der bestätigten Spielbasis `017228f`. LIVE-Referenz `979223d`, Pages-Referenz `b001cde`. Der Remote-Abgleich zeigte noch keinen Branch `dev/v4.2.3`.

Aufgabenzentrale, Posteingang, Kalender-Fan-Termine einschließlich Saison-/Pausenveranstaltungen, Mannschaftstrainingsplan, Jugendbereich, Scouting und Vertragsbereiche sind vorhanden. Fan-Meldung und Spieler-Vertragsaufgabe sollen über dieselben Erinnerungen gesteuert werden. Die Fan-Stimmungsmechanik, bestehende Vertragsabläufe und die Fünf-Spiele-Backupregel bleiben erhalten. Die Fristdarstellung im Vertrag verwendet den 30. Juni des Vertragsjahres. Kein zusätzlicher Bereich für Einzeltraining.

Nächster Schritt: additive, vereinsbezogene Erinnerungsdaten im Karrierespielstand und Bedienung in Aufgaben, Nachrichten und Einstellungen integrieren. Danach gezielte Browser-, Speicher- und Saisonprüfungen.

## 28.12.2026 · Implementierung

- Kandidat unter `candidates/v4.2.3/` mit sieben Erinnerungsarten. Gemeinsamer Zustand, direkte Aktionen, Verschieben, Vereinswechsel, historischer Nachrichtenstatus und Einstellungen pro Karriere.
- Spielzeit aus `meta.currentDate`. Initialisiert fehlende periodische Daten ab dem Laden. Verträge prüfen belegte Ablaufdaten. Training kann ohne Planänderung bestätigt werden.
- Fan-Aufgabe und alte wöchentliche Fan-Warnung durch den gemeinsamen Zustand ersetzt. Die Fan-Stimmungsberechnung bleibt erhalten. Vertragshinweise in der Vertragsübersicht und die Fünf-Spiele-Regel bleiben erhalten.
- Geänderte Programmteile: `manager-reminders.js`, `kernel.js`, `contracts-display.js`, `career.js`, `actions.js`, `match.js`, `team.js`, `club.js`, `design.css` sowie Kennzeichnungen, Manifest und Service Worker des neuen Kandidaten. `app-update.js` bytegleich zu 4.2.2.
- Bestanden: `node reports/v4.2.3/reminders.cjs`. Browser- und Mehrsaisontests siehe Testbericht. Zwischenstand basiert auf `2ad8574`; der Implementierungscommit liegt auf `dev/v4.2.3`.
- Nächster Schritt: praktische Browserläufe abarbeiten, Ergebnisse prüfen, erst danach Kandidat und Archiv abnehmen. LIVE bleibt 4.2.2.
