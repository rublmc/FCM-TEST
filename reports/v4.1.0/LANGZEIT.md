# ROW-Langzeitprüfung · technischer Zwischenstand

`row-season.cjs` übernimmt das reguläre Fortschrittsverfahren aus dem 4.0.2-Test. Es beginnt mit einem importierten neutralen Datenbankpaket und nutzt die normalen Funktionen für Kalenderfortschritt, Begegnungen, Saisonwechsel, Speichern und Wiederaufnahme. Es prüft nach jeder Etappe Kadergröße, eindeutige Spieler-IDs, endliche Etats, gültige Vertragsdaten, eindeutige UEFA-Teilnehmer und Tabellenkonsistenz.

| Prüfung | Zwischenstand |
| --- | --- |
| Chromium, Seed 4003, voller neutraler nativer Bestand | Saison 2026/27 abgeschlossen und nach 2027/28 erneut geladen. 380/380 Begegnungen der aktiven Liga verarbeitet. 211 ROW-Vereine mit 23–26 Spielern, vier laufende ROW-Leihen vor dem Abschluss, keine offene Leihe nach dem regulären Rückkehrschritt, 303 generierte Nachwuchsspieler nach dem Wechsel. |
| WebKit, Seed 4004, voller neutraler nativer Bestand | Lauf gestartet. Kein vollständiger Fünfjahresnachweis. |
| Chromium, Seed 4017, reduzierter nativer Testbestand | Ergänzung auf dem aktualisierten Kandidaten. Alle 211 ROW-Kader. Der verkleinerte native Bestand dient nur dem Test und ist unveröffentlicht. |

Die Browserproben ersetzen das echte zusammengeführte Datenbankpaket nicht. Die endgültige Langzeit- und Performanceabnahme bleibt offen.
