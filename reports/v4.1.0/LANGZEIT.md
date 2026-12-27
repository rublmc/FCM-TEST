# ROW-Langzeitprüfung · technischer Zwischenstand

`row-season.cjs` übernimmt das reguläre Fortschrittsverfahren aus dem 4.0.2-Test. Es beginnt mit einem importierten neutralen Datenbankpaket und nutzt die normalen Funktionen für Kalenderfortschritt, Begegnungen, Saisonwechsel, Speichern und Wiederaufnahme. Es prüft nach jeder Etappe Kadergröße, eindeutige Spieler-IDs, endliche Etats, gültige Vertragsdaten, eindeutige UEFA-Teilnehmer und Tabellenkonsistenz.

| Prüfung | Zwischenstand |
| --- | --- |
| Chromium, Seed 4003, voller neutraler nativer Bestand | Saison 2026/27 abgeschlossen und nach 2027/28 erneut geladen. 380/380 Begegnungen der aktiven Liga verarbeitet. 211 ROW-Vereine mit 23–26 Spielern, vier laufende ROW-Leihen vor dem Abschluss, keine offene Leihe nach dem regulären Rückkehrschritt, 303 generierte Nachwuchsspieler nach dem Wechsel. |
| WebKit, Seed 4004, voller neutraler nativer Bestand | Lauf gestartet. Kein vollständiger Fünfjahresnachweis. |
| Chromium, Seed 4017, reduzierter nativer Testbestand | Ergänzung auf dem aktualisierten Kandidaten. Alle 211 ROW-Kader. Der verkleinerte native Bestand dient nur dem Test und ist unveröffentlicht. |

Die Browserproben ersetzen das echte zusammengeführte Datenbankpaket nicht. Die endgültige Langzeit- und Performanceabnahme bleibt offen.

Der vollständige neutrale WebKit-Lauf mit Seed 4004 bestätigte inzwischen ebenfalls den ersten Saisonwechsel inklusive Reload. 306/306 aktive Ligaspiele, 211 ROW-Vereine, 23–27 Spieler je Verein nach dem Wechsel und 285 generierte Nachwuchsspieler sind belegt. Der volle Chromium-Lauf mit Seed 4003 wurde nach dem gesicherten ersten Wechsel und weiteren Spielen in 2027/28 beendet, damit die laufenden Mehrjahresprüfungen Browserzeit erhalten.

Der Chromium-Lauf mit reduziertem nativen Bestand (Seed 4017, 56 Vereine und allen 211 neutralen ROW-Kadern) hat zusätzlich 2026/27, 2027/28 und 2028/29 abgeschlossen und wieder geöffnet. Die ROW-Kader lagen bei Saisonende zwischen 22 und 28 Spielern. Der nächste Wechsel und der Vergleichslauf mit dem vorhandenen Sechs-Vereine-Fixture stehen noch aus.

Die bisherigen Browserläufe können abhängig von der Startzeit vor der separat geprüften Korrektur der Leihgehaltsaufteilung liegen. Für die Schlussabnahme den tatsächlich geladenen Kandidaten dokumentieren.

## Korrektur der Saisonabgrenzung

Der kompakte neutrale Testbestand mit sechs nativen Vereinen machte sichtbar, dass Wochen zwischen frühem nativen Saisonende und dem Juli-Start fälschlich im nächsten ROW-Jahr auftauchten. Die korrigierte Verarbeitung schließt den ROW-Kalender bis zum 30. Juni ab, verwendet diesen Stand für Finanzen und Qualifikation und legt für die Folgesaison einen eigenen Kalender ab 1. Juli an. Die direkte Browserprobe Februar bis 12. Juli erwartet genau die beiden Juli-Samstage. Die beiden Fünfjahresläufe der korrigierten Fassung verwenden Chromium mit Seed 4003 und WebKit mit Seed 4004. Beide nutzen das vorhandene neutrale native Sechs-Vereine-Fixture und alle 211 neutralen ROW-Kader.
