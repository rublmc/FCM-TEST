# LIVE 4.9.1 / Build 4901 – Freigabe am 02.01.2027 MEZ
Michi hat die Veröffentlichung ausdrücklich freigegeben. Keine Folgeentwicklung.

## Identität und Absicherung
- Vorherige LIVE-Version 4.9.0 / 4900: `a9c109441b945637e012b4c56ae97f7c22c67aa8`. Rückfallbranch `backup/live-v4.9.0-before-v4.9.1` exakt darauf gesichert. Archiv `0fa6b08f52acf3ec61a1926d6104573c3f9ed3d2`, SHA-256 `a35984aa448e540cd25a3eb6840596c376ee11783456346bb526deaa67a2e737`, alle bisherigen LIVE-Dateien bytegleich bestätigt.
- TEST-Code `0a4f4f080dd95c1b820995624b8f6bdaf154b26f`, TEST-Archiv `1476c6c827f0ada29c7f240557d2d37cc09ee41a`, SHA-256 `0d674e8afcd136e6b3beb7feba67052051b5bfd9177a0a804af8afd9ad1ed660`. Alle 186 Kandidatendateien exakt mit dem geprüften ZIP abgeglichen. TEST bleibt unverändert.
- LIVE-Commit `f9f996e89c091cd6c938545430d481fed4e3793f`, Tree `12d464674ab738a030a9abca06bd821225b45d39` (lokal/remote identisch), Worker-Revision `1f658adb15c8bb8a`, 184 Worker-Ressourcen. LIVE-Speicher `fcm27-live-4` und `fcm27-live-4-packages`, Worker-Scope /FCM/, installierte Manifest-ID ./start.html erhalten. Alle 140 freigegebenen WebP unverändert. JavaScript-Syntax bestanden. TEST-Sicherheitsprüfung redigiert ohne Treffer; keine privaten Materialien übernommen.
- LIVE-spezifische Anpassung: Versions-/Kanal-/Speicherkennungen, Manifest, Hilfetext, Pfad zu den neutralen Musterpaketen, integritätsgeprüfter Worker. 4900 sendet beim manuellen Update noch keine Zielkennung. Der einmalige Altprotokoll-Übergang ist nur ohne gespeicherte Freigabe und bei vorhandenem bekannten 4900-Cache zulässig; Integritätsprüfung, Speicher- und Mehrfenstersperre bleiben erhalten. Ab 4901 bleibt die genaue Zielkennung Pflicht. Alte TEST-Kandidaten nicht geändert.
- Vier neutrale Muster-ZIPs sind getrennte Downloads im LIVE-Pfad `muster-v4901/`; nicht im Worker, nicht im Programm-ZIP. Für vollständige Wiederherstellung der Downloadfunktion die vier ZIPs unverändert vom gepinnten LIVE-Commit oder aus dem TEST-Berichtsordner übernehmen.

## Lokale LIVE-Migration
Direkter Übergang des tatsächlichen LIVE 4900 zu 4901 auf isolierten Profilen unter /FCM/. Playwright 1.62.1, Chromium 151.0.7922.34, WebKit 2336. Neutraler fester Spielstand und vier unabhängige neutrale Pakete plus JSON-Export/Import. Offline-Reparatur, beschädigter Download, simulierter Schreibfehler und konkurrierender Tab sperren Installation. Direkte manuelle Installation über 4900, Wiederöffnung, Paket- und Spielstanddatenvergleich, fremder Cache erhalten und Offline-Wiederaufnahme in beiden Browsern bestanden.
chromium Kein Update und Offline-Reparatur geprüft.
chromium Defekter Download und Speicherfehler abgefangen.
chromium LIVE 4901 activated
{"engine":"chromium","withinBuild":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":false,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}
webkit Kein Update und Offline-Reparatur geprüft.
webkit Defekter Download und Speicherfehler abgefangen.
webkit LIVE 4901 activated
{"engine":"webkit","withinBuild":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":true,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}

Die erste Probe verwendete versehentlich ein auf 4901 begrenztes Stadion-Muster; stattdessen kompatible neutrale 4.8.0-Fixture verwendet. Die zweite Probe aktivierte 4901 erfolgreich, aber der Prüfselektor wählte auf Mobilbreite ein verborgenes Versionslabel. Nach Korrektur des Prüfselektors beide vollständigen Läufe bestanden; keine Lockerung von Speicher-/Updateprüfungen. Kein persönliches iPhone und keine Originalpakete. Bekannter künstlicher WebKit-WAV-Decoderfehler bleibt dokumentiert. Keine Wiederholung der vollständigen Langzeitprüfung.
