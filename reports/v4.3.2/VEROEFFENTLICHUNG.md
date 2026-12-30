# Auslieferungsplan 4.3.2 · Build 4302

Der getrennte TEST-Pfad ist `test-v4302/`. Erst nach vergleichender Sportmessung, Regression, Migration und PWA-Prüfung ausliefern. Programm-ZIP `FC_Manager_27_v4.3.2.zip` aus dem geprüften Kandidatencommit erstellen, alle Dateien nach Entpacken vergleichen und den tatsächlichen Download prüfen. Danach HTTPS, Manifest-ID, Speichertrennung, Offline und manuelle Updatesuche in Chromium und WebKit prüfen. LIVE bleibt 4.2.3.

## Technische Prüfung und Programmarchiv

Spielcode-Pin `d75d6cab897d07321b6f882e8894955e87cd8d8c`. Die sportlichen Vergleiche, Browserregressionen, Migration und lokale PWA-Prüfung sind dokumentiert. Das Archiv `backups/FC_Manager_27_v4.3.2.zip` ist intern intakt und enthält 38 Dateien. Alle Dateien wurden wiederhergestellt und stimmen bytegleich mit dem gepinnten Kandidaten überein. Das Archiv enthält ausschließlich freigabefähige Programmdateien. SHA-256 `a34359615d4774f79e6f4a7888c063a2f2c184922dabd0fc0243d0553050bf35`. Die öffentliche HTTPS-Prüfung folgt.

## Öffentlich verifiziert

Kandidat mit Archiv `c1b01e35e38749c27516769a6c52657f3ef49451`. Pages-Commit `a5348094a77982c5813e177c86ad1877d95181b7`. Der [Pages-Workflow](https://github.com/rublmc/FCM-TEST/actions/runs/52621013042) war erfolgreich. Ein getrennter HTTPS-Dateivergleich bestätigte die Startseite und alle 38 Kandidatendateien bytegleich. Die unabhängigen Browserläufe endeten jeweils erfolgreich. Chromium und WebKit bestätigten Build 4302, die isolierte Manifest-ID, die beiden eigenen IndexedDB-Namen, den Worker-Scope, den Cache, eine neue Karriere, Aufgaben, Posteingang, Updatesuche und Offline-Wiederaufnahme. Chromium zeigte keine Installierbarkeitsfehler. Ein vorheriger paralleler Testaufruf endete trotz positiver Einzelprotokolle mit einem Fehlercode. Die getrennten Nachläufe endeten beide mit Code 0.

Das Programm-ZIP wurde lokal entpackt und in Chromium tatsächlich als isolierte PWA mit Offline-Karriere gestartet. Der öffentliche ZIP-Download ist bytegleich mit dem lokal geprüften Backup. 4301 blieb öffentlich erreichbar. LIVE wurde lesend bei `3ebce06343165785121df31ec5dd409daf975da7` bestätigt. Physische iPhone-Abnahme offen. [TEST 4.3.2](https://rublmc.github.io/FCM-TEST/test-v4302/) · [ZIP 4.3.2](https://raw.githubusercontent.com/rublmc/FCM-TEST/c1b01e35e38749c27516769a6c52657f3ef49451/backups/FC_Manager_27_v4.3.2.zip)

## Liveticker-Nachbesserung

Geprüfter Spielcode `51173163ab82c8dfcdec58a552ecc044d1b8a165`. Build 4302, TEST-Pfad, Manifest-ID, IndexedDB und Worker-Scope bleiben erhalten. Die Cache-Revision wurde aktualisiert. ZIP und entpackter Spielbaum sind dateigenau geprüft. Die Wiederherstellung aus dem entpackten Archiv bestand mit aktiviertem Worker und Offline-Wiederaufnahme in WebKit. Größe 1.462.166 Bytes. SHA-256 `92b1588b153e24ca23eb674741aa0694c0e9d6e8fb1ccec6950c05a10b8ea12b`. Der aktualisierte Stand von 4.3.0 bleibt separat auf `test-v4300/` verfügbar. Der frühere 4302-Kandidat und sein ZIP bleiben über `c1b01e3` abrufbar.
