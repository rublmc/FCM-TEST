# LIVE 4.7.0 / Build 4700 · 01.01.2027

Michi hat die Veröffentlichung ausdrücklich freigegeben. Keine zusätzliche Entwicklung, kein Multiplayer und keine neuen Kosten.

## Identität und Absicherung
- LIVE vorher `09b46b04db2e1c3f184115c2f040083fbf5cbf80` (4.5.5); Rückfallbranch `backup/live-v4.5.5-before-v4.7.0` exakt darauf geprüft. Vorheriges LIVE-ZIP SHA-256 `452bfbe47d1dde06ea203aa7c8577f3f9f2e005b4e4bf7b460b10775a6e261ec`, alle bisherigen LIVE-Dateien bytegleich bestätigt.
- TEST-Code `22f4e7dcdcd38d6013f3dc9ef8718f0867da7849`, Archiv `cb7da377a83d6f7be062feaa3cb1c8164af6d658`, SHA-256 `ce748903b0a33cdccc40388a7cc2f28a3a92b12ba7d94a06852dccb5d672a6f4`. Kandidat und Archiv einschließlich Übergabe abgeglichen. TEST-Pages `c5c9662996b45a7eeb784658b6effa02cbf065f0` mit [erfolgreichem Lauf 53049306210](https://github.com/rublmc/FCM-TEST/actions/runs/53049306210). Unverändert.
- LIVE-Commit `49135676a7762ba343f2bb5e8f48d8c6041a1c7f`, Tree `d5ad390b1e7b386437f145272246cadd61702db8`, lokal und remote abgeglichen. Ausschließlich LIVE-Modus, Titel, README, Manifest und Worker-Hashes gegenüber geprüftem Kandidaten angepasst. 39 Worker-Ressourcen, Revision `46c1a748dc6249ac`. JS-Syntax bestanden. LIVE-Manifest, relative Start-URL, Browser-Speicheridentität und Paketdatenbank erhalten. TEST-Gitleaks redigiert ohne Treffer; keine privaten Dateien oder Spielstände übernommen.
- 4.6.0 Vertragsverlängerungen, Privatkonto/Privatbesitz und Vereinshilfe integriert; 4.7.0 Festgeld, Aktienmarkt, Depot, persönliche Sponsoren, Spenden, Karriere/Bildung, sechs Schnellaktionen. Keine neuen Bilder. Vorhandene TEST-Nachweise wiederverwendet; kein erneuter Langzeitlauf.

## LIVE-Migration
Direkter Übergang von der tatsächlich veröffentlichten 4.5.5 zu 4.7.0 auf isolierter lokaler Origin /FCM/. Chromium 151.0.7922.34 und Playwright-WebKit Revision 2336. Vier neutrale Pakete, unabhängiger JSON-Export/Import und Vergleich wichtiger gespeicherter Felder (Verein, Spieler, Clubs, Spielplan, Finanzen, Stadionprojekt) und Paket-Hashes, Offline-Reparatur, beschädigtes Update, simulierter Schreibfehler und konkurrierender Tab sperren Installation, Aktivierung der neuen Worker-Version, fremder Cache erhalten und Offline-Wiederaufnahme. Kein persönlicher Spielstand oder private Originalpakete verwendet.
chromium Kein Update und Offline-Reparatur geprüft.
chromium Defekter Download und Speicherfehler abgefangen.
{"engine":"chromium","previousCareer":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":false,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}
webkit Kein Update und Offline-Reparatur geprüft.
webkit Defekter Download und Speicherfehler abgefangen.
{"engine":"webkit","previousCareer":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":true,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}

## Öffentliche Auslieferung
GitHub Pages [Lauf 53066273681](https://github.com/rublmc/FCM/actions/runs/53066273681) completed / success. HTTPS-Abgleich der 39 Worker-Ressourcen plus Worker und Root-Einstieg bytegleich. Chromium und WebKit mit frischen isolierten Karrieren, Aktienmarkt und Trainerprofil, Updateprüfung und Offline-Neustart erfolgreich. Chromium ohne Installierbarkeitsfehler.
Chromium headless installability {"installabilityErrors":[]}
{"engine":"chromium","url":"https://rublmc.github.io/FCM/","status":200,"offline":true,"club":"SV Darenhain DE","scope":"https://rublmc.github.io/FCM/","databases":["fcm27-live-4","fcm27-live-4-packages"],"caches":["fcm-live-4:https://rublmc.github.io/FCM/:46c1a748dc6249ac"]}
cached response 200 true
{"engine":"webkit","url":"https://rublmc.github.io/FCM/","status":200,"offline":true,"club":"SV Darenhain DE","scope":"https://rublmc.github.io/FCM/","databases":["fcm27-live-4","fcm27-live-4-packages"],"caches":["fcm-live-4:https://rublmc.github.io/FCM/:46c1a748dc6249ac"]}

## Sicherung und Fortsetzung
Altes LIVE 4.5.5 über Rückfallbranch und geprüftes Archiv erhalten. Rollback ist keine Spielstand-Rückmigration; unabhängige JSON-Kopie sichern und bei Bedarf getrennt importieren, keine Browserdaten löschen. Neues LIVE-ZIP enthält die aktuellen Programmdateien und aktualisierte KI-Übergabe, keinen Spielstand und keine privaten Medienpakete. Originalarchiv und TEST-Pfad unverändert. Persönliche iPhone-Abnahme, privater Spielstand, tatsächliche Audioinhalte und bekannte WebKit-WAV-Einschränkung bleiben offen; keine allgemeine Leistungs- oder Balancegarantie. Keine weitere Veröffentlichung ohne Michis Freigabe. 4.6.1 Privatleben-Bilder zurückgestellt, 5.0.0 Multiplayer zurückgestellt.
