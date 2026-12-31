# LIVE 4.5.4 / Build 4504 • 31.12.2026

Michi hat die Veröffentlichung dieses geprüften Kandidaten ausdrücklich freigegeben. Keine Folgeentwicklung, kein Multiplayer und keine neuen Kosten.

## Identität und Absicherung
- LIVE vorher `9e934b4c11fc123852d6f37881f61a9e7d280eb0` (4.5.3 / 4530). Rückfallbranch `backup/live-v4.5.3-before-v4.5.4` exakt darauf verifiziert. Vorheriges LIVE-ZIP SHA-256 `47f7d580d8619d83288c084c0e33a370b42367432e567043a57316abf4051d70`, alle 39 LIVE-Dateien bytegleich bestätigt.
- TEST-Kandidat `c567de1c02e15918f4d7eb159a531a282ea79c67`, Archiv `afe139d704dff4d09262b5be6293d35cd171813e`, SHA-256 `57af10b9e4b49b4624a05add5e963e1fd707ac1c3664965f9c00b100bfef7b63`. 38 Programmdateien exakt gegen ZIP abgeglichen. Originalarchiv mit Übergabedatei unverändert. TEST-Pages `9b1d4afe2803601d60c8a2a398b9a87043bab556`, Lauf 52847890785.
- Nur Modus-/Versionsanzeige, LIVE-Manifest, README und Service-Worker-Hashes gegenüber TEST angepasst; bestehende LIVE-Speicheridentität und Paketdatenbank erhalten. 4504 als Kennung, nicht numerische Sortierung, übernommen. Worker-Revision `a394f26795fe4821`, alle 36 Ressourcen per Hash geprüft. JS-Syntax bestanden. Lokal und öffentlich identischer Git-Tree `79321ac04757815c920203dc753c9feffe7fca77`. LIVE-Commit `4e053a9df6f7caee8cac50da54bed0df7bfc7856`. Keine späteren Entwicklungsversionen übernommen.
- Vorhandene TEST-Nachweise wiederverwendet: Navigation/Schnellaktionen, Liveticker/Torhinweise, Bank und Positionsanzeige, Saisonübergang, Paket-, Speicher- und Update-Regression, Gitleaks redigiert ohne Treffer, Performance-Messung mit dokumentierten Einschränkungen. LIVE-spezifische Textänderungen enthalten keine privaten Daten/Zugangsdaten. Kein erneuter Langzeitlauf.

## LIVE-Migration
Isolierte lokale Origin /FCM/ mit tatsächlichen Versionen 4.5.3 → 4.5.4. Chromium 151.0.7922.34 (Headless Shell) und WebKit 26.5 (Playwright Revision 2336) beide erfolgreich. Vier neutrale Pakete und unabhängiger JSON-Export/Import mit Vergleich gespeicherter wichtiger Felder und Paket-Hashes, Offline-Reparatur, beschädigtes Update, simulierter Schreibfehler und konkurrierender Tab sperren Installation, Aktivierung der neuen Worker-Version, fremder Cache erhalten und Offline-Wiederaufnahme. WebKit auch ohne Abort-Event. Keine persönliche Karriere oder privaten Pakete verwendet. Keine Browserdaten gelöscht.

chromium Kein Update und Offline-Reparatur geprüft.
chromium Defekter Download und Speicherfehler abgefangen.
{"engine":"chromium","previousCareer":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":false,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}
webkit Kein Update und Offline-Reparatur geprüft.
webkit Defekter Download und Speicherfehler abgefangen.
{"engine":"webkit","previousCareer":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":true,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}

## Öffentliche Auslieferung
GitHub Pages [Lauf 52929966200](https://github.com/rublmc/FCM/actions/runs/52929966200) completed / success. HTTPS-Dateiabgleich der 36 Worker-Ressourcen plus Worker und Root-Einstieg bestanden; öffentlicher Chromium- und WebKit-Test mit neuen isolierten Karrieren, Updateprüfung und Offline-Neustart bestanden. Chromium ohne Installierbarkeitsfehler. Keine tatsächliche iPhone-/Originalaudio-Abnahme. Kaderaufbau in vorhandener Vergleichsmessung langsamer, Ticker deutlich schneller; kein allgemeines Performance-Versprechen. Historischer WAV-Sonderfall, persönliche Karriere, reale K.-o.-Entscheidung und VoiceOver offen (siehe TESTBERICHT.md).

HTTPS byte-identical: 37 runtime resources including worker; root entry matches index.html
Chromium headless installability {"installabilityErrors":[]}
{"engine":"chromium","url":"https://rublmc.github.io/FCM/","status":200,"offline":true,"club":"SV Darenhain DE","scope":"https://rublmc.github.io/FCM/","databases":["fcm27-live-4","fcm27-live-4-packages"],"caches":["fcm-live-4:https://rublmc.github.io/FCM/:a394f26795fe4821"]}
cached response 200 true
{"engine":"webkit","url":"https://rublmc.github.io/FCM/","status":200,"offline":true,"club":"SV Darenhain DE","scope":"https://rublmc.github.io/FCM/","databases":["fcm27-live-4","fcm27-live-4-packages"],"caches":["fcm-live-4:https://rublmc.github.io/FCM/:a394f26795fe4821"]}

## Sicherung und Fortsetzung
Altes LIVE 4.5.3 über Rückfallbranch und geprüftes Archiv erhalten. Rollback nicht mit Spielstand-Rückmigration verwechseln; bei Bedarf unabhängig exportierte JSON-Kopie nutzen, keine Browserdaten löschen. Das neue LIVE-ZIP enthält die aktuellen Spieldateien und die aktualisierte KI-Übergabe, keinen Spielstand und keine privaten Pakete. Originales 4.5.4 TEST-ZIP bleibt unverändert. Kein weiterer Entwicklungsauftrag; vor neuer Arbeit GitHub-Stand prüfen, nur TEST, keine weiteren LIVE-Veröffentlichungen ohne Michis Freigabe.
