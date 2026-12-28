# FC MANAGER 27 · 4.2.1 LIVE · Build 4201

LIVE-Commit `a52c67084654731f224a7f83a49802cdee633a00` auf `rublmc/FCM:main`. Basis war der geprüfte TEST-Kandidat `9e4116016829c5c02141de53e19fc809920f3750`. Der reguläre Push aktualisierte GitHub Pages. Der vorherige Commit `893dbdec33a1e569b6c49005a2698225d75aa1ea` bleibt auf dem bestätigten Sicherungsbranch. [LIVE-Start](https://rublmc.github.io/FCM/start.html) · [Sicherung und Rückfall](LIVE-RUECKFALL.md)

## Prüfung

- Lokale Same-Origin-Probe in Chromium und WebKit mit 4.2.0 und 4.2.1, echter 4.2.0-Karriere aus dem Testbrowser, Datenbank 2.0.3, Original-Grafikpaket 1.4, Original-Stadionpaket 2.0 und neutralem Soundpaket. Spielstand und die vier Paketbestände wurden vor und nach dem Update verglichen. Paketdateien und gespeicherte Paketdaten stimmten bytegleich überein.
- Der neue Worker aktivierte unter derselben LIVE-Registrierung. Der vorige LIVE-Cache wurde ersetzt, ein unabhängiger Testcache blieb bestehen. PWA-ID und `start.html` blieben erhalten. Beide Browser konnten die Karriere und Stadionbilder offline öffnen.
- GitHub Pages meldete den neuen Commit als aufgebaut. Über öffentliches HTTPS stimmten Startseite, Service Worker und alle 33 geprüften Laufzeitdateien bytegleich mit dem Release überein.
- Auf der öffentlichen LIVE-Seite in einer isolierten Chromium-Sitzung geprüft: Versionsanzeige, 4.2.0-Kopie, 38-Pixel-Wappen, Stadion-Fallback, privater Originalimport mit 194 Zuordnungen, dynamischer Name, 3D-Dialog und Offline-Wiederaufnahme. Die drei überprüften privaten Paket- und Bildpfade lieferten HTTP 404. Kein tatsächlicher persönlicher Spielstand wurde verwendet.
- Keine privaten Paketdateien im Release oder im Spiel-ZIP. Die veröffentlichten Bilddateien sind bytegleich mit 4.2.0. Ein eigener physischer iPhone-Test wurde nicht durchgeführt.

## Archive

Das geprüfte, separat entpackte Spiel-ZIP stammt aus dem LIVE-Commit und wurde mit dessen Dateibaum verglichen. Der GitHub-Download war bytegleich. Größe 1.446.749 Byte. SHA-256 `980dafef218b19bbe78dc488f566abb7cf4fc592cfcee786cdd8c9f320fa7cc6`. [LIVE-ZIP](../../backups/live/v4.2.1/FC_Manager_27_v4.2.1.zip) · [Prüfsumme](../../backups/live/v4.2.1/FC_Manager_27_v4.2.1.zip.sha256)
