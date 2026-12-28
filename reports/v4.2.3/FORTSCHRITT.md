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

## 28.12.2026 · Wiederaufnahme und erste Abnahme

Remote-Startpunkt `ccd00b493faf036e6e5727671fc9331eed248b42` auf `dev/v4.2.3`. Der vorgesehene TEST-Pfad lieferte HTTP 404. Import-, Spielstand- und Updateverfahren wurden mit den Berichten zu 4.2.2 abgeglichen.

Im Kernel wurden der Zugriff auf geplante Winterpausen-Fan-Termine und das automatische Aussortieren aktiver Erinnerungsnachrichten korrigiert. Der Updatecode wurde aus 4.2.2 übernommen. Die Updateprüfung bestand mit Chromium und WebKit, darunter vier Pakettypen, Offline-Reparatur, beschädigter Download, simulierter Schreibfehler und Sperre bei einem weiteren Fenster. Der erste Dreisaisonlauf bestand in beiden Engines, vor den gezielten Korrekturen am Erinnerungscode. Wiederholung am endgültigen Kandidaten und Abschluss der UI-/Migrationstests stehen aus.

## 28.12.2026 · Browserabnahme

Zwischencommit `c050c91f6a24e6ca5bab0e08721536a62890fd2d` wurde auf GitHub bestätigt. Die UI-Probe deckte auf, dass der vorhandene Nachrichtenadapter die neue Aktionsart noch nicht freigab. Er gibt jetzt ausschließlich die aktive, zum aktuellen Verein gehörende Erinnerungsaktion frei. Chromium und WebKit bestätigten den Direktlink und die übrigen UI- und Migrationsprüfungen. ZIP wurde gepackt, entpackt und bytegenau mit dem Kandidaten verglichen. Der endgültige Mehrsaisonlauf und das öffentliche TEST-Deployment stehen noch aus.

## 28.12.2026 · Technische Abnahme und TEST-Pages

Kandidat `219814cd0dc12617dd8dcc7c9b802f617ea51753` gesichert. Beide Engines bestanden den finalen Dreisaisonlauf, die separate Vereinswechselprobe und die Browserprüfung des Archivs. Der WebKit-Schreibfehler wurde nach einem zunächst nicht reproduzierbaren Prüfschritt im einzelnen Lauf am entpackten ZIP ausgelöst und abgefangen. ZIP-Download bytegenau bestätigt. Pages-Pin `e84cbdd79cf2c8ee168c608fadc6888755cd0af5` ändert ausschließlich den TEST-Workflow. Auslieferungsprüfung und iPhone-Abnahme bleiben zu diesem Zeitpunkt offen.

## 28.12.2026 · Öffentliche TEST-Abnahme

Startseite und 37 Dateien über HTTPS bytegenau bestätigt. Öffentliche Chromium- und WebKit-Probe mit isolierten Browserkarrieren inklusive Aufgaben, Nachrichten, Erinnerungseinstellungen, manuellem Updatecheck und Offline-Neustart bestanden. Das Chromium-Profil meldete keine Installierbarkeitsfehler. LIVE-Branch und öffentliche LIVE-Titelanzeige bestätigten weiterhin 4.2.2. Nächster Schritt ist Michis iPhone-Abnahme mit einer Spielstandkopie. [TEST-PWA](https://rublmc.github.io/FCM-TEST/test-v4203/)
