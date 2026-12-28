# FC MANAGER 27 · LIVE 4.2.3 · Build 4203

LIVE-Commit `3ebce06343165785121df31ec5dd409daf975da7` auf `rublmc/FCM:main`. Freigegebener TEST-Kandidat `219814cd0dc12617dd8dcc7c9b802f617ea51753`. [LIVE starten](https://rublmc.github.io/FCM/start.html)

Die LIVE-Konfiguration nutzt dieselbe PWA-ID und Start-URL `./start.html`, dieselben IndexedDB- und LocalStorage-Namensräume und denselben auf den eigenen Scope begrenzten LIVE-Cachepräfix wie 4.2.2. Die Integritätswerte aller 35 Worker-Ressourcen wurden neu berechnet und geprüft.

Chromium und WebKit installierten das Update aus LIVE 4.2.2 am gleichen lokalen Pfad. Die geprüften Spielfelder und gespeicherten Daten aller vier Pakettypen blieben unverändert. Offline-Reparatur, beschädigter Download, ausgelöster Schreibfehler, weiteres Fenster sowie Offline-Neustart wurden mit einem kontrollierten Folgeupdate geprüft. Die Testkarriere war neutral. Ein physisches iPhone und persönliche Spielstände waren nicht Teil des Release-Laufs.

Der [Sicherungsbranch](https://github.com/rublmc/FCM/tree/backup/live-v4.2.2-before-v4.2.3) zeigt auf `979223dff8a452671f98f2d3419e945af25832d2`. Das [ZIP von 4.2.2](../../backups/live/v4.2.2/FC_Manager_27_v4.2.2.zip) wurde erneut per SHA-256 geprüft. Bei Rückfall zuerst `3ebce06`, danach `5ff372b` regulär revertieren und GitHub Pages prüfen. JSON-Kopien behalten. Die Programm-Rückkehr stellt keine früheren Spielstände aus dem Browser wieder her.

Das [LIVE-ZIP](../../backups/live/v4.2.3/FC_Manager_27_v4.2.3.zip) entspricht exakt dem LIVE-Commit und enthält ausschließlich Spieldateien und die README. ZIP-Integrität und entpackter Dateibaum wurden geprüft. [SHA-256](../../backups/live/v4.2.3/FC_Manager_27_v4.2.3.zip.sha256)

Die erste öffentliche Ressourcenprüfung fand einen lokalen Git-Metadateneintrag in der Offline-Liste. Der Folgecommit `3ebce06` entfernt den Eintrag. Der Spielcode und die Speicherstruktur sind identisch zum ersten Release-Commit.

## Öffentliche Prüfung

Der endgültige Worker, die Startseite und alle 35 Laufzeitressourcen stimmen über HTTPS bytegenau mit `3ebce06` überein. Chromium bestätigte im isolierten Profil HTTP 200, die öffentliche Version 4.2.3, keine Installierbarkeitsfehler, die vorhandene PWA-Identität, LIVE-Speichernamen, den Worker-Scope, die manuelle Updatesuche und die Offline-Wiederaufnahme der Testkarriere.
