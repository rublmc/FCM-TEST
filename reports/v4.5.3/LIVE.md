# LIVE 4.5.3 / Build 4530 · 30.12.2026

Michi hat die Veröffentlichung ausdrücklich freigegeben. Nur der technisch abgenommene 4.5.3-Kandidat wurde veröffentlicht. Keine Folgeentwicklung, kein Multiplayer, keine Credit-Käufe.

## Identität und Absicherung
- LIVE vorher `78afccfa41f493c2bee9c652a28accf20646d1a9` (4.5.2). Rückfallbranch `backup/live-v4.5.2-before-v4.5.3` auf demselben Commit geprüft. Vorheriges LIVE-ZIP SHA-256 `a3bceb2ccd19b6256f5bf59b72eb7b9726ddf7688df5ca7b20924328fd66fb7e`; alle 39 LIVE-Dateien bytegleich bestätigt.
- TEST-Kandidat `fb7cb1e72f3a95bd48f878047e1e3707325a4fdb`, Archiv `cfc9b331cd738441ea37a028760838f5510459d2`, TEST-ZIP SHA-256 `535130078d90151ced25f1171a62a131b2c3db6a242a1adf0e02be74d9c68d45`. 38 Dateien bytegleich gegen Kandidat geprüft. TEST-Pages `fea86ff9430a0271fa332c15054a890b6d3b4e29`. Keine TEST-Codeänderung.
- Nur Modus-/Versionsanzeige, LIVE-Manifest, README und Service-Worker-Hashes gegenüber TEST angepasst; bestehende LIVE-Manifest- und Datenbankidentität erhalten. 36 Worker-Ressourcen, Revision `d720ed8c1e271008`. JavaScript-Syntax aller Dateien geprüft. Git-Tree lokal und entfernt identisch: `30ab470dc7988624f22bde170db8561bfbe8e403`. LIVE-Commit `9e934b4c11fc123852d6f37881f61a9e7d280eb0`.

## Migrationsprobe
Isolierte lokale Origin /FCM/ mit tatsächlichen Versionen 4.5.2 → 4.5.3. Chromium 151.0.7922.34 und WebKit 26.5 (Playwright Revision 2336). Vorhandenes reports/v4.5.0/live-update.cjs verwendet, nur erwartete Ausgangsversion 4.5.2 angepasst. Vier neutrale Pakete und unabhängiger JSON-Export/Import, verglichene Spieler-, Vereins-, Kalender-, Finanz- und Stadionprojektfelder und Paket-Hashes erhalten. Beschädigtes Update, simulierter Schreibfehler, Mehrfenstersperre, Offline-Reparatur, Cache, Offline-Neustart und fremder Cache geprüft. WebKit auch mit unterdrücktem Abort-Ereignis. Keine persönliche Karriere oder privaten Pakete verwendet.

```text
chromium Kein Update und Offline-Reparatur geprüft.
chromium Defekter Download und Speicherfehler abgefangen.
{"engine":"chromium","previousCareer":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":false,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}
webkit Kein Update und Offline-Reparatur geprüft.
webkit Defekter Download und Speicherfehler abgefangen.
{"engine":"webkit","previousCareer":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":true,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}
```

## Öffentliche Auslieferung
[GitHub Pages-Lauf 52825942954](https://github.com/rublmc/FCM/actions/runs/52825942954) completed/success. HTTPS-Dateiabgleich, Root-Einstieg, Chromium-Installierbarkeit, neue neutrale Karriere, manuelle Updateprüfung und Offline-Wiederaufnahme in Chromium und WebKit bestanden.

```text
HTTPS byte-identical: 37 runtime resources including worker; root entry matches index.html
Chromium headless installability {"installabilityErrors":[]}
{"engine":"chromium","url":"https://rublmc.github.io/FCM/","status":200,"offline":true,"club":"SV Darenhain DE","scope":"https://rublmc.github.io/FCM/","databases":["fcm27-live-4","fcm27-live-4-packages"],"caches":["fcm-live-4:https://rublmc.github.io/FCM/:d720ed8c1e271008"]}
cached response 200 true
{"engine":"webkit","url":"https://rublmc.github.io/FCM/","status":200,"offline":true,"club":"SV Darenhain DE","scope":"https://rublmc.github.io/FCM/","databases":["fcm27-live-4","fcm27-live-4-packages"],"caches":["fcm-live-4:https://rublmc.github.io/FCM/:d720ed8c1e271008"]}
```

## Sicherung und Grenzen
[Live-ZIP](../../backups/live/v4.5.3/FC_Manager_27_v4.5.3.zip), SHA-256 `47f7d580d8619d83288c084c0e33a370b42367432e567043a57316abf4051d70`, 1524710 Bytes. 39 Programmdateien und aktuelle KI-Übergabe, ZIP-Integrität und entpackter Dateiabgleich bestanden. Keine privaten Spielstände, Pakete oder Werkzeuge. Vorherige Version und TEST unverändert. Programmrollback ersetzt kein persönliches JSON-Backup. Keine physische iPhone-/Originalton-Abnahme, bekannter WebKit-WAV-Sonderfall offen. Vorhandene TEST-Nachweise wiederverwendet; keine Wiederholung von Finanzmatrix, Langzeitlauf oder umfassender Regression. Kein weiterer LIVE-Auftrag.
