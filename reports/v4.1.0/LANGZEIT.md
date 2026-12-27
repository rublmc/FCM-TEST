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

## Ergebnis der korrigierten Fünfjahresläufe

Beide Browser haben alle fünf Saisons einschließlich Speichern und Wiederaufnahme abgeschlossen. Die Tests verwendeten sechs neutrale native Vereine und alle 211 ROW-Kader mit 5.275 neutralen Spielern beim Start. Der technische Stand der beiden Läufe enthält die korrigierte Saisonabgrenzung.

| Browser / Seed | Saison | ROW-Kader zum Abschluss | Generierter Nachwuchs im Folgestand | ROW-Wochen bei Wiederaufnahme | Spielstandzeichen nach Reload |
| --- | --- | ---: | ---: | ---: | ---: |
| Chromium · 4003 | 2026/27 | 24–26 | 276 | 2 | 1681169 |
| Chromium · 4003 | 2027/28 | 21–28 | 578 | 1 | 1770537 |
| Chromium · 4003 | 2028/29 | 22–29 | 923 | 1 | 1854257 |
| Chromium · 4003 | 2029/30 | 22–30 | 1468 | 1 | 1927141 |
| Chromium · 4003 | 2030/31 | 20–28 | 1926 | 1 | 1920953 |
| WebKit · 4004 | 2026/27 | 24–25 | 302 | 2 | 1682664 |
| WebKit · 4004 | 2027/28 | 22–28 | 597 | 1 | 1781150 |
| WebKit · 4004 | 2028/29 | 22–30 | 951 | 1 | 1855631 |
| WebKit · 4004 | 2029/30 | 22–28 | 1485 | 1 | 1925955 |
| WebKit · 4004 | 2030/31 | 21–28 | 1955 | 1 | 1916891 |

Die danach angepasste gemeinsame Leihgehaltsabrechnung wurde mit einem gezielten Abrechnungstest und einem weiteren vollständigen Chromium-Saisonwechsel mit Seed 4003 auf dem endgültigen Spielcode geprüft. Der frühere reduzierte Vergleichslauf mit 56 nativen Vereinen und Seed 4017 erreichte ebenfalls 2031/32.
