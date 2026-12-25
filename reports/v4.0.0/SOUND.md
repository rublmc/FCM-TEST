# Technische Soundprüfung · 4.0.0 TEST

Sound 242 behält das vorhandene Routing. Michis letzte Entscheidung wird umgesetzt. Die automatische Grundsoundauswahl und die Einstellmöglichkeiten Paketangabe, 220 ms und 400 ms bleiben erhalten.

Die Tests verwenden ausschließlich vorhandene neutrale Testsignale. Chromium und WebKit haben Wiedergabe mit mehreren Schleifenübergängen, Ereignismischung, Wiederaufnahme nach Pause/Halbzeit und Wiederanlauf des AudioContext geprüft. Getrennte Aufrufe für Heim-/Auswärtstor und Karte, Chancen, verschiedene Anstoßvarianten, abgespielte und abgebrochene Halbzeitansprachen, Wiederholungssperre, Kanalsteuerung sowie Fallback bei Decoderfehler und WAV über 4 MB wurden mit dem Medienzustand verglichen. Chromium prüfte zusätzlich Audio aus dem lokalen Paket bei abgeschaltetem Netzwerk. Die drei Crossfade-Einstellungen werden mit eigenen Tests nach Reload gemessen. Die Oberfläche zeigt nicht verwendete Paketzuordnungen und der Auswahlfilter behält die bestehenden Ausschlüsse.

Persönlich offen bleiben Originaltöne, ihre Klangmischung, Geräteunterbrechungen durch iOS und Michis Installation auf dem physischen iPhone. Nicht jede mögliche Kombination aus privaten Dateien, Ereignissen und Lautstärken wurde technisch separat ausgelöst.
