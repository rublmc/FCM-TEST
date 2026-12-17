# FC MANAGER 27 – Hotfix 1.57.1

## Rückmeldung auf dem iPhone (17.12.2026)
Der Nutzer bestätigte die Installation der veröffentlichten v1.57.0 sowie Offline-Start, Spielstand-Erhalt nach dem Schließen und Sound/Stadionsprecher in der installierten App. Screenshot: geringe Lesbarkeit im Chancenmodell der Retro-Spielanalyse.

## Befund und Korrektur
Die helle Schrift der dunklen `.ana-box` wurde auf die hellen `.bmh-box`- und Tabellen-Flächen vererbt. Die Retro-Chancenmodellkarte und ihre Zahlen erhalten explizit den dunklen Textfarbwert. Die nativen Aufklappmarker der beiden Detailabschnitte werden mit `display: list-item` wiederhergestellt; klare Trennlinie, 44 px Mindesthöhe und sichtbarer Tastaturfokus. Dark-Farben bleiben unverändert. Keine Änderung der Berechnung oder der Spielstände.

## Verifikation
- [CI-Run 50026758877](https://github.com/rublmc/FCM-TEST/actions/runs/50026758877): Chromium und WebKit, zwei Designs, drei Bildschirmbreiten, 12/12 bestanden. Gemessener Mindestkontrast Retro 11,54:1, Modern Dark 14,24:1; 12 Tabellenzeilen, beide Details geöffnet, Phasen, Balken und Spieler sichtbar; kein horizontales Überstehen im geprüften Bereich.
- 94 Offline-Ressourcen integritätsgeprüft, Update-/Cache-Isolation, Offline-Status, beschädigter Kandidat und Audio-Range-Responses bestanden.
- Exakt fünf geänderte Dateien (clean.css, data.js, index.html, start.html, sw.js); alle anderen 94 Spieldateien unverändert gegen den geprüften 1.57.0-Baseline-ZIP.
- [Prüfartefakt inkl. Spiel-ZIP und Screenshots](https://github.com/rublmc/FCM-TEST/actions/runs/50026758877/artifacts/17101818125). SHA256 des Spiel-ZIPs: `61c580c1b3bd789292b128b4c67b809ee29c6654958d53159f9b0b474a4014a4`.
- Browser-Fixture reproduziert die Werte des gemeldeten Bildes; es handelt sich nicht um den tatsächlichen Spielstand des Nutzers. WebKit-Simulation ist kein physischer iPhone-Test des Hotfixes.

Live FCM bleibt 1.57.0 bis zur Freigabe des Nutzers. Die separate FCM-TEST-Vorschau wird über die Test-Pages-Pipeline vorbereitet.
