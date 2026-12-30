# LIVE 4.5.2 / Build 4502 • 30.12.2026

Michi hat die Veröffentlichung von 4.5.2 ausdrücklich freigegeben. Keine Änderungen an der laufenden TEST-Entwicklung 4.5.3. Kein weiterer Langzeitlauf, keine neuen Kosten, kein Multiplayer.

## Identität und Absicherung
- LIVE vorher: b7ac4de9c4d1a567d3f8ad946bf934cc4081f31d (4.5.0). Rückfallbranch `backup/live-v4.5.0-before-v4.5.2` exakt auf diesem Commit verifiziert. Vorheriges LIVE-ZIP mit SHA-256 und allen 39 Spieldateien bytegleich bestätigt.
- TEST-Kandidat 15ed5be, Archivcommit 6f6487fcf599ed08a38e6ff071f10714eb961b65. Originalarchiv SHA-256 5c945fe802349f28133323cf8be57c50a6cdceb1bd3723310d63a0086e385a8b, 38 Dateien exakt gegen Kandidaten geprüft. TEST-Pages 21d519ed911c8ffa50921e30ec30d5c48d982044, Lauf 52793607324.
- Nur TEST-Kennungen, LIVE-Manifest, README und Service Worker für LIVE angepasst; Programmversion 4.5.2 / 4502 und bestehende LIVE-Speicheridentität unverändert. Kein Code aus 4.5.3. Worker-Revision 0f00955e842f25db, 36 Ressourcen mit Hash geprüft, öffentliche Git-Tree-ID exakt b440ee973e99d562617f01339ea22953241a8303. LIVE-Commit 78afccfa41f493c2bee9c652a28accf20646d1a9.
- Vorhandene TEST-Nachweise wiederverwendet: 16 Prüfgruppen, beide Browser, Datenbank 2.0.3/Grafik 1.4/Stadion 2.0 mit neutralem Sound, gezielte Saisonwechsel. Gitleaks 8.30.1 Kandidat ohne Treffer; LIVE-spezifische Textänderungen enthalten keine privaten Daten/Zugangsdaten. Alle JS-Dateien zusätzlich Syntax geprüft.

## LIVE-Migrationsprüfung
Isolierte lokale Origin /FCM/ mit tatsächlichen Versionen 4.5.0 → 4.5.2. Chromium 151.0.7922.34 (Headless Shell) und WebKit 26.5 (Playwright Revision 2336) beide erfolgreich. Vier neutrale Pakete und unabhängiger JSON-Export/Import mit Vergleich der gespeicherten wichtigen Felder und Paket-Hashes; Offline-Reparatur; Ablehnung eines defekten Updates; simulierter Schreibfehler und konkurrierender Tab sperren Installation; WebKit zusätzlich ohne Abort-Event; neue Worker-Version und Cache, Fortsetzen ohne Netz, unveränderte gespeicherte Daten einschließlich Pakete; fremder Cache erhalten. Keine echte Karriere oder privaten Pakete verwendet. Keine Browserdaten gelöscht.

chromium Kein Update und Offline-Reparatur geprüft.
chromium Defekter Download und Speicherfehler abgefangen.
{"engine":"chromium","previousCareer":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":false,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}
webkit Kein Update und Offline-Reparatur geprüft.
webkit Defekter Download und Speicherfehler abgefangen.
{"engine":"webkit","previousCareer":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":true,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}

## Öffentliche Auslieferung
GitHub Pages [Lauf 52796919014](https://github.com/rublmc/FCM/actions/runs/52796919014) completed / success. HTTPS-Dateiabgleich der 36 Worker-Ressourcen plus Worker und Root-Einstieg bestanden; öffentlicher Chromium- und WebKit-Test mit neuen isolierten Karrieren, Updateprüfung und Offline-Neustart bestanden. Chromium ohne Installierbarkeitsfehler. Keine tatsächliche iPhone-/Originalaudio-Abnahme. Kein Urteil zur dauerhaften Zahlungsfähigkeit oder Spitzenspielerquote; bekannte Grenzen siehe TESTBERICHT.md. WebKit-WAV-Sonderfall weiter offen. Keine vollständige Wiederholung der Simulation.

HTTPS byte-identical: 37 runtime resources including worker; root entry matches index.html
Chromium headless installability {"installabilityErrors":[]}
{"engine":"chromium","url":"https://rublmc.github.io/FCM/","status":200,"offline":true,"club":"SV Darenhain DE","scope":"https://rublmc.github.io/FCM/","databases":["fcm27-live-4","fcm27-live-4-packages"],"caches":["fcm-live-4:https://rublmc.github.io/FCM/:0f00955e842f25db"]}
cached response 200 true
{"engine":"webkit","url":"https://rublmc.github.io/FCM/","status":200,"offline":true,"club":"SV Darenhain DE","scope":"https://rublmc.github.io/FCM/","databases":["fcm27-live-4","fcm27-live-4-packages"],"caches":["fcm-live-4:https://rublmc.github.io/FCM/:0f00955e842f25db"]}

## Sicherung und Fortsetzung
Altes LIVE 4.5.0 über Rückfallbranch und geprüftes Archiv erhalten. Rollback nicht mit Spielstand-Rückmigration verwechseln; bei Bedarf unabhängig exportierte JSON-Kopie nutzen, keine Browserdaten löschen. Das neue LIVE-ZIP enthält die aktuellen Spieldateien und die aktualisierte KI-Übergabe, keinen Spielstand und keine privaten Pakete. Das ursprüngliche TEST-ZIP bleibt unverändert; eine separate Kopie mit aktueller Übergabe wird ergänzt. Aktiver Arbeitsbranch 4.5.3 separat, keine Änderungen daran; aktuelles HEAD dort vor Fortsetzung prüfen. Keine weiteren Veröffentlichungen ohne Michis Freigabe.
