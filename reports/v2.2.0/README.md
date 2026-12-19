# FC MANAGER 27 v2.2.0 — Next Generation

Der Release-Kandidat baut bytegenau auf dem veröffentlichten 2.1.0-Stand 1b27d1f6fcaba7a84fd05b313a4354d5a04cc8d4 auf. Entwicklung, ZIP und Testnachweise liegen im separaten Branch dev/v2.2.0 von FCM-TEST.

Next Generation führt ein gemeinsames helles und dunkles Design, einen neu aufgebauten Liveticker, eine einzelne Halbzeitsteuerung und eine gewichtete Auswahl lokaler Sounds ein. Spielersuche und Scouting teilen einen Einstieg, Standards liegen in der Taktik. Die Wappenmigration übernimmt vorhandene Bilder verlustfrei, wenn der lokale Speicher die Schreibtransaktion bestätigt.

Der Laufzeitbaum umfasst 73 statt 77 Dateien und 3.034.934 statt 3.085.750 Byte. Drei Stylesheets ersetzen die bisherigen sieben. Der Median der wiederholten Namenssuche fiel in der lokalen Messung von 16,0 auf 4,1 ms. Die Messung erfasst die Filter-/Sortierberechnung, ohne Browser-Paint-Zeit.

Der GitHub-Workflow war in Chromium und WebKit erfolgreich. Der zusätzliche Offline-Test mit abgeschaltetem Server bestätigte in beiden Browsern auch den Neustart der Karriere, lokale Pakete und die Wiedergabe neutraler WAV- und MP3-Dateien.

Fünf Karrieren mit je zehn Spielzeiten wurden auf einer Welt mit 37 Ligen und 670 Vereinen im Zeitraffer ausgeführt. Spielstände, lokale Pakete, persönliche Layouts sowie zehn Ersatzspieler bleiben erhalten.

- [Bestandsaufnahme](AUDIT.md) · [Fehlerkorrekturen](BUGFIXES.md) · [Bereinigung](CLEANUP.md)
- [Design](DESIGN.md) · [Audio](AUDIO.md) · [Screenshots](screenshots/)
- [Tests](TESTS.md) · [Langzeitsimulation](SIMULATION.md) · [Migration](MIGRATION.md) · [Bekannte Einschränkungen](KNOWN_ISSUES.md)
- [ZIP direkt herunterladen](https://raw.githubusercontent.com/rublmc/FCM-TEST/275e0b5b8b7eee6dff7f03ae9850473eb0fb0711/backups/FC_Manager_27_v2.2.0.zip) · SHA-256 889ad54c5041ef5ebe1e4661fc301836e28b553cb37a7059d71a97ee33e0cab2
- [Dateiliste und SHA-256](package.json) · [Größenvergleich](size.json) · [Performance-Messung](performance.json)
