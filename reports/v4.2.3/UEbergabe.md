# Übergabe · FC MANAGER 27 4.2.3 TEST · Build 4203

Entwicklungsbranch `dev/v4.2.3`. Der Kandidat für die Nutzerabnahme ist auf `219814cd0dc12617dd8dcc7c9b802f617ea51753` gesichert. Die vorherige Entwicklungsarbeit steht in `ccd00b493faf036e6e5727671fc9331eed248b42`. TEST-Pages-Pin `e84cbdd79cf2c8ee168c608fadc6888755cd0af5`. LIVE 4.2.3 wurde von Michi freigegeben und regulär veröffentlicht. [LIVE-Bericht](LIVE.md)

Der Assistent behandelt Fan-Termine, Mannschaftstrainingsplan, Jugend, Scouting, Spieler-, Sponsoren- und Personalverträge. Einstellungen und Zustand jedes Vereins bleiben im Karrierespielstand unter `managerReminders`. Beim Laden alter Spielstände beginnt die periodische Erfassung bei fehlendem Nachweis am aktuellen Spieldatum. Vertragsdaten kommen aus dem tatsächlichen Bestand. Einzeltraining ist ausgeschlossen. Die vorhandene Backup-Regel bleibt unabhängig.

[Geprüfte TEST-PWA](https://rublmc.github.io/FCM-TEST/test-v4203/) · [Fortschritt](FORTSCHRITT.md) · [Prüfbericht](TESTBERICHT.md) · [Änderungen](CHANGELOG.md) · [ZIP und SHA-256](../../backups/FC_Manager_27_v4.2.3.zip.sha256)

## Persönliche Abnahme

In 4.2.2 ein JSON-Backup exportieren, dann in TEST unter Datenverwaltung als Kopie importieren. Private Pakete separat in TEST installieren. Unter **Büro → Aufgaben / Nachrichten** den Zugriff und die Erledigung prüfen. **Einstellungen → Manager-Erinnerungen** steuert die Anzeige. Eine bewusste Bestätigung steht unter **Training → Trainingsplan**. Unter **Einstellungen → App & Offline** Updatesuche und Offline-Dateien prüfen. iPhone und das private Soundpack 2 waren für die automatisierte Prüfung nicht verfügbar.

## Wiedereinstieg

Bei Fortsetzung den aktuellen TEST-Branch mit dem Kandidatenpin vergleichen, Prüfbericht und Nutzerfeedback lesen. Sind gezielte Korrekturen nötig, nur betroffene Tests erneut ausführen. Nach Änderungen an Kandidatendateien `python3 reports/v4.2.3/cache.py` ausführen und ZIP/Prüfsumme neu erstellen. Die Browserläufe sind in `browser.cjs`, `update.cjs` und `season.cjs` reproduzierbar. Keine Version 4.2.4 und keine LIVE-Veröffentlichung ohne gesonderten Auftrag.
