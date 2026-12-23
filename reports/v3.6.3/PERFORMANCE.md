# Performance · 3.6.3 TEST

Die [ursprünglichen Messreihen](TESTERGEBNISSE.md#performance) enthalten Live-Projektionen, Archiv, Dialogspeicher und Stadion. Die zwei Mehrjahresläufe erfassten Spielstandgrößen und Wiederaufnahme bis 2031/32. Der aktuelle Auftrag ändert die Simulation nicht.

## Nachlauf gegen den zuerst ausgelieferten 3603-Kandidaten

Chromium auf demselben Host, dieselbe synthetische Karriere mit allen Ländern und 23 Spielern im eigenen Kader. Erstellung als Einzelmessung, Tabellen mit je zwölf Renderaufrufen. Vergleich enthält die jeweils gemessene Hostlast.

| Messung | d6fe4c7 in ms | Nachprüfung in ms |
| --- | ---: | ---: |
| Karriere erstellen | 1407,2 | 2230,1 |
| Verträge rendern, Median | 1,6 | 1,4 |
| Spielersuche rendern, Median | 6,7 | 8,0 |

Die Einzelmessung der Anlage und die beiden Tabellenwerte schwanken. Die Messung belegt keinen dauerhaften Laufzeittrend. Bei einer fokussierten Live-Auswahl berücksichtigt die Anzeige den Warnungszustand ohne eine zusätzliche Live-Projektion pro Aktualisierung.
