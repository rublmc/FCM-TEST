# Übergabe · 4.2.3 TEST · Build 4203

Aktuell in Entwicklung auf `dev/v4.2.3`. Arbeitsbasis `6a94608`. Stand und genauer nächster Schritt stehen im [Fortschritt](FORTSCHRITT.md). Keine Auslieferung von 4.2.3. LIVE 4.2.2 bleibt bei `979223d`.

## Wiedereinstieg nach der Implementierung

Der Versionskandidat liegt unter `candidates/v4.2.3/`. Die neuen Komponenten sind im Fortschrittsbericht aufgelistet. `manager-reminders.js` enthält Datums-, Zustands- und Nachrichtenlogik. `refreshManagerReminders` im Kernel projiziert den tatsächlichen Karrierebestand. Nach jeder Änderung an Kandidatendateien den Service Worker mit `python3 reports/v4.2.3/cache.py` aktualisieren.

Logiktest: `node reports/v4.2.3/reminders.cjs` bestanden. Für die Abnahme sind `browser.cjs`, `season.cjs`, `update.cjs` und der Origin-Abgleich erforderlich. Das Archiv und TEST-Pages erst nach bestandener technischer Prüfung vorbereiten. Private Paketdaten und JSON-Spielstände bleiben außerhalb des Repositories.
