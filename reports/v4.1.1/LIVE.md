# Live-Veröffentlichung 4.1.1

- Live-Repository `rublmc/FCM`, Branch `main`, Commit `f857e0bbe218984a6c8778db2eb062a791f370cf`
- Spielgrundlage `9ee7f8f0cdd38439fc8450574e2d7b73f11e64e0` aus dem geprüften TEST-Kandidaten für Build 4101
- Live-Einstieg `/FCM/start.html` und App-Identität beibehalten. Die getrennte TEST-Seite unter `/FCM-TEST/test-v4101/` bleibt erhalten.
- [Live-App](https://rublmc.github.io/FCM/start.html) · [Live-Commit](https://github.com/rublmc/FCM/commit/f857e0bbe218984a6c8778db2eb062a791f370cf)

4.1.1 übernimmt die bisherigen Live-Karrieren und installierten Pakete in eigene lokale IndexedDB-Speicher. Die vorherigen Speicher bleiben im Browser erhalten. Die Kopie erfolgt einmalig je Speicher per Transaktion. Der Paketwechsel erfordert IndexedDB. Der Service Worker lädt die neue Live-Fassung mit Dateiprüfsummen vollständig vor ihrer Aktivierung. Der bisherige Startpfad und das Aktivierungsprotokoll sind kompatibel.

Chromium und WebKit haben eine in 2.3.3 erzeugte Karriere mit 18.396 Spielern samt Datenbank-, Grafik- und neutralem Soundpaket übernommen. Die gespeicherten Spieler-IDs, Vereinszuordnungen, Stärken und der Spielplan blieben gleich. Getrennt geprüft wurde die Offline-Wiederaufnahme der neuen Live-Fassung. Im gleichen Browserprofil konnten nach Rückfall auf 2.3.3 der originale Spielstand und die drei ursprünglichen Pakete wieder geöffnet werden. Chromium hat zusätzlich den vollständigen Service-Worker-Übergang und -Rückfall mit derselben Registrierung ausgeführt. WebKit-Speicherübernahme und Rückkehr wurden separat vom Aktivierungszeitpunkt des Alt-Workers geprüft. Physisches iPhone und private Originalsounds wurden nicht geprüft.

## Rückfall und Sicherungen

Der unveränderte Ausgangscommit `a2deab0c8cd2971b8c1eb5341f933078d1542b42` liegt auf `backup/live-v2.3.3-before-v4.1.0`. Bei einem Server-Rückfall den Live-Commit auf `main` revertieren und die alte Pages-Auslieferung prüfen. 2.3.3 liest weiterhin seine originalen Daten. Neuere Fortschritte verbleiben im separaten 4.1.1-Speicher und stehen nach Wiederherstellung von 4.1.1 wieder zur Verfügung.

Privates Dateibackup `FC_Manager_27_Live_4.1.1.zip`, SHA-256 `dec23538441a5e6213263822e950db973981069bc704fd5c987d963461b5fac9`. ZIP-Integrität geprüft. Die Live-Veröffentlichung enthält keine privaten Datenbank-, Grafik-, Spielstand- oder Soundpakete.

## Öffentliche Auslieferung

35 öffentliche HTTPS-Antworten einschließlich Startpfad, Installationsmanifest, Service Worker und Laufzeitdateien stimmten bytegenau mit dem Live-Commit überein. Chromium und WebKit haben die öffentlich ausgelieferte Startseite geöffnet und Version 4.1.1 sowie den Einstieg „Neue Karriere“ bestätigt.
