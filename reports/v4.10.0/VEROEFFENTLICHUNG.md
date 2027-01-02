# TEST 4.10.0 · Build 41000

Ausschließlich rublmc/FCM-TEST, Branch dev/v4.10.0. LIVE bleibt unverändert.

- [Kandidat](https://github.com/rublmc/FCM-TEST/tree/ae7fcc2745c5719a490f04c3052e1c4ef23b74aa/candidates/v4.10.0) mit Spielcode 8d4c812f2660c402f3d29dea3dd6ef027ee50ce6.
- [Programmarchiv](https://raw.githubusercontent.com/rublmc/FCM-TEST/ae7fcc2745c5719a490f04c3052e1c4ef23b74aa/backups/FC_Manager_27_v4.10.0.zip) aus Commit ae7fcc2745c5719a490f04c3052e1c4ef23b74aa, 4.642.961 Bytes, SHA-256 `f88a192a1f5061774e2611281eb7a859f07b04880e4f8d41c1c847b22b42e7e7`. CRC, erneutes Entpacken, alle 189 Kandidatendateien plus [KI-Übergabe](../../FCM_KI_UEBERGABE.md) bytegleich geprüft. Heruntergeladenes GitHub-Archiv identisch.
- TEST-main 2dc81a3a14c6cd4f77dc9c3e97ecdff74bd36afb ergänzt die [Pages-Bereitstellung](https://github.com/rublmc/FCM-TEST/actions/runs/53295189211) um den festgeschriebenen Kandidaten. Ältere TEST-Pfade und Archive bleiben erhalten.
- [Testbericht](TESTBERICHT.md) · [Berechnung und Kalender](TECHNIK.md) · [Mehrjahresprüfung](BALANCE.md) · [Bildnachweise](screens)

## Öffentliche Prüfung am 02.01.2027
[TEST 4.10.0](https://rublmc.github.io/FCM-TEST/test-v41000/) lieferte HTTP 200. Der festgeschriebene Pages-Prüfschritt und die unabhängige lokale Gegenprüfung bestätigten alle 189 Dateien. public.cjs bestätigte die Versionskennung, Manifest, installierbare PWA in Chromium ohne gemeldeten Installationsfehler, Offline-Neustart mit neutraler Karriere und 29 Kapiteln in Chromium und WebKit. WebKit lief beim zweiten Aufruf mit abgeschaltetem lokalen Proxy und Antwort aus dem Service Worker. Beide Engines dekodierten die 140 bisherigen WebP mit 2.997.216 Bytes offline.

Scope und Cache sind auf test-v41000/ beschränkt. Cache-Kennung 597d329c598d8487. Datenbanken fcm27-test-41000 und fcm27-test-41000-packages. Der Test eines Revisionswechsels innerhalb dieses Pfades überträgt keine Daten aus LIVE oder einem älteren TEST-Pfad. Für bestehende Karrieren eine JSON-Kopie verwenden. Kein physischer iPhone-Test.
