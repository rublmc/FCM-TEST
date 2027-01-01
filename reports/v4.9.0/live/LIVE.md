# LIVE 4.9.0 / Build 4900 · 01.01.2027

Michi hat die Veröffentlichung ausdrücklich freigegeben. Keine weitere Entwicklung, kein Multiplayer und keine neuen Kosten.

## Identität und Absicherung
- LIVE vorher `522e204bbbe972e0f40eef878f294d6790b9aeb8` (4.7.1/4701g); Rückfallbranch `backup/live-v4.7.1-before-v4.9.0` exakt darauf gesichert. Vorheriges LIVE-ZIP SHA-256 `47befc803bcc4a4caebe5d56de1b1efaa231405c879551bd13e53cf9a7fd534d`, alle bisherigen LIVE-Dateien bytegleich bestätigt.
- TEST-Code `d41f878f8abe652eb98f3bad6002270bd6205669`, Archiv `2bf4ebf43f8463ccd7f4556286a015a69c4123f6`, SHA-256 `60d199be3c3d672d02bfd8f60103e20a0bb93c756ad4223439def45033d7bdea`, 184 Programmdateien und archivierte Übergabe bytegleich. TEST-Pages `dce2acb65d774724963d5191947215c2ff5fc618`, [Lauf 53199253369](https://github.com/rublmc/FCM-TEST/actions/runs/53199253369). 4.8.0 separat gesichert, TEST-Pfade und Archive unverändert.
- LIVE-Commit `a9c109441b945637e012b4c56ae97f7c22c67aa8`, Tree `8ef863d4bbb14ebe06bea5f22ad82144370ea6cf` lokal/remote identisch. Nur LIVE-Modus, Titel, README, Manifest und Worker-Hashes gegenüber geprüftem Kandidaten angepasst. 182 Worker-Ressourcen, Revision `f3978d9cad26d4cf`; alle 140 bereits für 4.7.1 freigegebenen WebP unverändert (2.997.216 Bytes). JS-Syntax bestanden. LIVE-Manifest, relative Start-URL, Browser-Speicheridentität und Paketdatenbank erhalten. TEST-Gitleaks redigiert ohne Treffer; keine privaten Dateien oder Spielstände übernommen.
- Vorhandene TEST-Nachweise 4800/4900 wiederverwendet: KI-Kaderbedarf, Transfer-/Leihfenster, Rotation, Delegation, Prioritäten, Spieltag ohne Nebenmodule, Karrierehistorie; aktive/abgeschlossene JSON direkt und als Kette; ESLint, fast-check, Playwright, Gitleaks und lokale Performance. Keine erneute Langzeitsimulation. Standard-Neutral-WAV in beiden Engines erfolgreich; der künstlich erzwungene Decoderfehler in WebKit bleibt offen. Kein Originalsound-Hörtest, kein echtes iPhone, keine allgemeine Leistungs- oder Balancegarantie.

## LIVE-Migration
Direkter Übergang von der tatsächlich veröffentlichten 4.7.1 zu 4.9.0 auf isolierter lokaler Origin /FCM/. Chromium 151.0.7922.34 und Playwright-WebKit Revision 2336. Vier neutrale Pakete, unabhängiger JSON-Export/Import und Vergleich wichtiger gespeicherter Felder (Verein, Spieler, Clubs, Spielplan, Finanzen, Stadionprojekt) und Paket-Hashes, Offline-Reparatur, beschädigtes Update, simulierter Schreibfehler und konkurrierender Tab sperren Installation, Aktivierung der neuen Worker-Version, fremder Cache erhalten und Offline-Wiederaufnahme. Kein persönlicher Spielstand oder private Originalpakete verwendet.
chromium Kein Update und Offline-Reparatur geprüft.
chromium Defekter Download und Speicherfehler abgefangen.
{"engine":"chromium","previousCareer":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":false,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}
webkit Kein Update und Offline-Reparatur geprüft.
webkit Defekter Download und Speicherfehler abgefangen.
{"engine":"webkit","previousCareer":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":true,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}

## Öffentliche Auslieferung
GitHub Pages [Lauf 53204414371](https://github.com/rublmc/FCM/actions/runs/53204414371) completed / success. HTTPS-Abgleich der 182 Worker-Ressourcen plus Worker und Root-Einstieg bytegleich. Chromium und WebKit mit frischen isolierten Karrieren, Aktienmarkt und Trainerprofil, Updateprüfung und Offline-Neustart erfolgreich; alle 140 WebP offline dekodiert. Chromium ohne Installierbarkeitsfehler.
HTTPS byte-identical: 183 runtime resources including worker; root entry matches index.html
Chromium headless installability {"installabilityErrors":[]}
offline artwork {"count":140,"size":2997216}
{"engine":"chromium","url":"https://rublmc.github.io/FCM/","status":200,"offline":true,"club":"SV Darenhain DE","scope":"https://rublmc.github.io/FCM/","databases":["fcm27-live-4","fcm27-live-4-packages"],"caches":["fcm-live-4:https://rublmc.github.io/FCM/:f3978d9cad26d4cf"]}
cached response 200 true
offline artwork {"count":140,"size":2997216}
{"engine":"webkit","url":"https://rublmc.github.io/FCM/","status":200,"offline":true,"club":"SV Darenhain DE","scope":"https://rublmc.github.io/FCM/","databases":["fcm27-live-4","fcm27-live-4-packages"],"caches":["fcm-live-4:https://rublmc.github.io/FCM/:f3978d9cad26d4cf"]}

## Sicherung und Fortsetzung
Altes LIVE 4.7.1 über Rückfallbranch und geprüftes Archiv erhalten. Rollback ist keine Spielstand-Rückmigration; unabhängige JSON-Kopie sichern und bei Bedarf getrennt importieren, keine Browserdaten löschen. Neues LIVE-ZIP enthält Programmdateien und aktualisierte KI-Übergabe, keinen Spielstand und keine privaten Medien-/Quellpakete. Originalarchive und TEST-Pfade unverändert. Persönliche iPhone-Abnahme für 4900 offen. Die TEST-Nachweise zu Spielbalance, Leistung und Audio sind repräsentativ, nicht lückenlos. Keine weitere Veröffentlichung ohne Michis Freigabe.
