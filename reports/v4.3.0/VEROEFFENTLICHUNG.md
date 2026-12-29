# Veröffentlichung und Rückfall · v4.3.0 (4300)

## Technische Abnahme

- Ausgangsbestand LIVE 4.2.3 bei `3ebce06343165785121df31ec5dd409daf975da7`. Das bereitgestellte Programmarchiv stimmt im SHA-256 mit [dem versionierten LIVE-ZIP](../../backups/live/v4.2.3/FC_Manager_27_v4.2.3.zip.sha256) überein. Das Archiv wurde vollständig auf Lesbarkeit geprüft.
- Geprüfter Quellkandidat der bisherigen Browserregressionen ist `546be2666d63a91a0ec01368b581258dece1c44b`. Der Finanzvergleich mit den ursprünglichen acht Profilen und der gepinnten Gegenmatrix ist weiterhin eine Freigabebedingung. [Fortschritt](FORTSCHRITT.md)
- Die Spielstandprobe mit einer privaten Kopie von 4.2.3 prüft Import, Identität der laufenden Karriere, Fortbestand der Vertrags- und Kontodaten und Wiederaufnahme ohne Netzwerk. Das Prüfsystem arbeitet mit temporären Browserprofilen. [Prüfbericht](TESTBERICHT.md)
- Persönliche iPhone-Abnahme ausstehend.

## TEST-Auslieferung nach der Abnahme

1. Einen unveränderlichen Commit in FCM-TEST auswählen. Das ZIP aus dessen ausgeliefertem Kandidatenbaum erzeugen. Archivtyp, Dateiumfang und Integrität prüfen, anschließend vollständig entpacken und jede Datei mit dem Kandidaten vergleichen. SHA-256 für ZIP und geprüften Download festhalten.
2. In der vorhandenen Pages-Pipeline von FCM-TEST ausschließlich den neuen Pfad `test-v4300/` ergänzen. Worker-Scope, Installationskennung, Spielstanddatenbank und Paketdatenbank gegenüber 4203 und LIVE prüfen.
3. Über HTTPS alle Dateien mit dem gepinnten Commit abgleichen. Karriere anlegen und fortsetzen, manuelle App-Updatesuche, Offline-Reparatur sowie Neustart ohne Netz prüfen. Aktuellen Status und Commit dokumentieren, dann persönliche Prüfung anbieten.

## LIVE-Auslieferung nach separater Freigabe

1. LIVE-Head erneut lesen und über einen eigenen Sicherungsbranch sichern. Versionsstand und SHA-256 des Rückfallarchivs bestätigen.
2. Nur den freigegebenen Code und die öffentlichen App-Ressourcen übernehmen. Für LIVE werden die Installation mit Manifest-ID `./start.html`, der bisherige Service-Worker-Scope und die Datenbanken `fcm27-live-4` und `fcm27-live-4-packages` beibehalten. Cache-Inventar für den tatsächlich veröffentlichten Dateibaum neu erzeugen. Vor Veröffentlichung Wiederaufnahme mit einer lokalen Kopie, Update und Paketbestand kontrollieren.
3. GitHub Pages nach dem regulären Commit über HTTPS prüfen. Bei einem kritischen Fehler den Release-Commit regulär revertieren und die öffentliche Auslieferung von 4.2.3 erneut verifizieren. JSON-Spielstandkopien vor dem Update aufbewahren. Ein Revert am Programm ersetzt keinen Spielstand und stellt keinen früheren Spielstand wieder her.

## Ausgelieferter TEST-Kandidat und persönliche Abnahme

Kandidatencommit `10d757d2e489504287958206f83887493a46c045`. Start und Browserprobe über [TEST 4300](https://rublmc.github.io/FCM-TEST/test-v4300/) bestanden. [Prüfbericht](TESTBERICHT.md)

Für die persönliche Prüfung am iPhone den TEST-Link in Safari öffnen, zum Home-Bildschirm hinzufügen und einen eigenen JSON-Export als Kopie importieren. Anschließend den Liveticker mit Konferenz, Tabelle und Wechsel prüfen. In der Testkarriere speichern, die App beenden und ohne Verbindung wieder öffnen. Die persönlichen Originaldatenpakete werden lokal importiert. Die LIVE-Freigabe folgt als eigener Schritt nach dieser Prüfung.

## Nachbesserung 4300

Das aktualisierte Archiv enthält 37 bytegleich wiederhergestellte Programmdateien. SHA-256 `2006eb903f59547c43b4dd9715586ebafc809682d78dea6040c46d937e8b0912`. Build, Manifest-Identität, Datenbanken und Worker-Scope bleiben 4300. Der neue Worker nutzt eine aktualisierte Cache-Revision. Der vorherige TEST-Stand bleibt über Kandidatencommit `10d757d` reproduzierbar.

Öffentliche Nachprüfung bestanden. Kandidat und Archiv `59d57f43c97464f414c9f937cd3a5d957725a724`, Pages `d11c1fdc22a474795614d9bd2de84af954a57ef1`. Der [Pages-Workflow](https://github.com/rublmc/FCM-TEST/actions/runs/52624574839) war erfolgreich. Startseite und alle 37 Dateien sind über HTTPS bytegleich. Chromium und WebKit bestätigten die neue Cache-Revision, den bisherigen isolierten Scope und die Offline-Wiederaufnahme. Der öffentliche ZIP-Download ist bytegleich mit dem lokal geprüften Backup. Die TEST-Versionen 4301 und 4302 bleiben erreichbar. LIVE bleibt 4.2.3 bei `3ebce06`. Erneute persönliche iPhone-Abnahme offen. [TEST 4300](https://rublmc.github.io/FCM-TEST/test-v4300/) · [ZIP](https://raw.githubusercontent.com/rublmc/FCM-TEST/59d57f43c97464f414c9f937cd3a5d957725a724/backups/FC_Manager_27_v4.3.0.zip)
