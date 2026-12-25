# Technische Soundprüfung · 4.0.0 TEST

Sound 242 behält das vorhandene Routing. Michis letzte Entscheidung wird umgesetzt. Die automatische Grundsoundauswahl und die Einstellmöglichkeiten Paketangabe, 220 ms und 400 ms bleiben erhalten.

Die Tests verwenden ausschließlich vorhandene neutrale Testsignale. Chromium und WebKit haben Wiedergabe mit mehreren Schleifenübergängen, Ereignismischung, Wiederaufnahme nach Pause/Halbzeit und Wiederanlauf des AudioContext geprüft. Getrennte Aufrufe für Heim-/Auswärtstor und Karte, Chancen, verschiedene Anstoßvarianten, abgespielte und abgebrochene Halbzeitansprachen, Wiederholungssperre, Kanalsteuerung sowie Fallback bei Decoderfehler und WAV über 4 MB wurden mit dem Medienzustand verglichen. Chromium prüfte zusätzlich Audio aus dem lokalen Paket bei abgeschaltetem Netzwerk. Die drei Crossfade-Einstellungen werden mit eigenen Tests nach Reload gemessen. Die Oberfläche zeigt nicht verwendete Paketzuordnungen und der Auswahlfilter behält die bestehenden Ausschlüsse.

Persönlich offen bleiben Originaltöne, ihre Klangmischung, Geräteunterbrechungen durch iOS und Michis Installation auf dem physischen iPhone. Nicht jede mögliche Kombination aus privaten Dateien, Ereignissen und Lautstärken wurde technisch separat ausgelöst.

| Einstellung | Wirksam nach Neustart | Chromium | WebKit |
| --- | --- | --- | --- |
| Paketangabe | 650 ms laut neutralem Testpaket | [Bestanden](tests/fade-chromium-0.log) | [Bestanden](tests/fade-webkit-0.log) |
| 220 ms | 220 ms | [Bestanden](tests/fade-chromium-220.log) | [Bestanden](tests/fade-webkit-220.log) |
| 400 ms | 400 ms | [Bestanden](tests/fade-chromium-400.log) | [Bestanden](tests/fade-webkit-400.log) |

[Wiedergabe und Mischpfade in Chromium](tests/audio-chromium.log) · [WebKit](tests/audio-webkit.log)
