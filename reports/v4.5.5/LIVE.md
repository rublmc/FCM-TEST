# LIVE 4.5.5 / Build 4505 • 31.12.2026

Michi hat die Veröffentlichung dieses geprüften Programm-Kandidaten ausdrücklich freigegeben. Keine neue Version, keine Änderung der Balance, keine neuen Sprachzuordnungen, kein Multiplayer und keine neuen Kosten.

## Identität und Absicherung
- LIVE vorher `4e053a9df6f7caee8cac50da54bed0df7bfc7856` (4.5.4). Rückfallbranch `backup/live-v4.5.4-before-v4.5.5` exakt darauf verifiziert. Vorheriges LIVE-ZIP SHA-256 `a6c33eb764b4202805ab2f4a45401cd0b5629a50e63b15d431406a67d314ddc6`, alle 39 LIVE-Dateien bytegleich bestätigt.
- TEST-Kandidat `fd57b580fe86ca7257bff2671ac99b09552fcfd9`, Archiv `9c0a22450a3bd7233dcbcf75ebf16b312f26883f`, SHA-256 `5547d02f96729325e1bde6fe1157e444e03c68171c2f6e3d5bcd79ac1375046d`. 38 Programmdateien exakt gegen ZIP abgeglichen. Originalarchiv mit Übergabedatei unverändert. TEST-Pages `a2978491eb76abc2b3666ce55dcd6d81bcd3639e`, Lauf 52953305781.
- Nur Modus-/Versionsanzeige, LIVE-Manifest, README und Service-Worker-Hashes gegenüber TEST angepasst; bestehende LIVE-Speicheridentität und Paketdatenbank erhalten. Worker-Revision `d78d0538ba53628b`, 36 Ressourcen per Hash geprüft. JS-Syntax bestanden. Lokal und öffentlich identischer Git-Tree `09d9b0e678d05f37006f9f792482c35e53322b7c`. LIVE-Commit `09b46b04db2e1c3f184115c2f040083fbf5cbf80`.
- Vorhandene TEST-Nachweise wiederverwendet: Auswahlrotation/Pools, 242 als Stadionbett, MP3-Import mit Integritätsschutz, Dekodierung, kurze WAV-Schleife und Ereignisse, Gitleaks redigiert ohne Treffer. Kein Originalaudio, keine privaten Pakete, keine CSV, keine Spielstände im Programm-ZIP oder LIVE. LIVE-spezifische Textänderungen enthalten keine Zugangsdaten. Kein erneuter Langzeitlauf.

## LIVE-Migration
Isolierte lokale Origin /FCM/ mit tatsächlichen Versionen 4.5.4 → 4.5.5. Chromium 151.0.7922.34 (Headless Shell) und WebKit 26.5 (Playwright Revision 2336) beide erfolgreich. Vier neutrale Pakete und unabhängiger JSON-Export/Import mit Vergleich gespeicherter wichtiger Felder und Paket-Hashes, Offline-Reparatur, beschädigtes Update, simulierter Schreibfehler und konkurrierender Tab sperren Installation, Aktivierung der neuen Worker-Version, fremder Cache erhalten und Offline-Wiederaufnahme. WebKit auch ohne Abort-Event. Keine persönliche Karriere oder privaten Pakete verwendet. Keine Browserdaten gelöscht.

chromium Kein Update und Offline-Reparatur geprüft.
chromium Defekter Download und Speicherfehler abgefangen.
{"engine":"chromium","previousCareer":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":false,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}
webkit Kein Update und Offline-Reparatur geprüft.
webkit Defekter Download und Speicherfehler abgefangen.
{"engine":"webkit","previousCareer":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":true,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}

## Öffentliche Auslieferung
GitHub Pages [Lauf 52975098426](https://github.com/rublmc/FCM/actions/runs/52975098426) completed / success. HTTPS-Dateiabgleich der 36 Worker-Ressourcen plus Worker und Root-Einstieg bestanden; öffentlicher Chromium- und WebKit-Test mit neuen isolierten Karrieren, Updateprüfung und Offline-Neustart bestanden. Chromium ohne Installierbarkeitsfehler. Keine tatsächliche iPhone-/Originalaudio-Abnahme. Die Audio-Prüfungen aus TEST sind technische Nachweise, keine Inhalts-/Lautstärkefreigabe. Bekannter erzwungener WebKit-WAV-Fallback weiterhin offen, keine WAV im Originalpaket. Keine automatische neue Sprachfreigabe.

HTTPS byte-identical: 37 runtime resources including worker; root entry matches index.html
Chromium headless installability {"installabilityErrors":[]}
{"engine":"chromium","url":"https://rublmc.github.io/FCM/","status":200,"offline":true,"club":"SV Darenhain DE","scope":"https://rublmc.github.io/FCM/","databases":["fcm27-live-4","fcm27-live-4-packages"],"caches":["fcm-live-4:https://rublmc.github.io/FCM/:d78d0538ba53628b"]}
cached response 200 true
{"engine":"webkit","url":"https://rublmc.github.io/FCM/","status":200,"offline":true,"club":"SV Darenhain DE","scope":"https://rublmc.github.io/FCM/","databases":["fcm27-live-4","fcm27-live-4-packages"],"caches":["fcm-live-4:https://rublmc.github.io/FCM/:d78d0538ba53628b"]}

## Sicherung und Fortsetzung
Altes LIVE 4.5.4 über Rückfallbranch und geprüftes Archiv erhalten. Rollback nicht mit Spielstand-Rückmigration verwechseln; bei Bedarf unabhängig exportierte JSON-Kopie nutzen, keine Browserdaten löschen. Das neue LIVE-ZIP enthält die aktuellen Spieldateien und die aktualisierte KI-Übergabe, keinen Spielstand und keine privaten Pakete. Originales 4.5.5 TEST-ZIP bleibt unverändert. Separate private Sound-ZIP v2.1 nur auf autorisiertem Gerät über bestehenden Paketimport verwenden; v2 bleibt unterstützt. Die Hörprobe ist getrennt von GitHub und der Spielveröffentlichung, verarbeitet die private ZIP lokal; keine Medien hochladen. Persönlich Audio 242, Auswahl, Lautheit, Unterbrechungen und Sprachzuordnung testen. Keine weiteren Releases ohne Michis Freigabe.
