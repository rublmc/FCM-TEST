# Leistungsmessung im lokalen Chromium-Test

Je drei neue Browserkontexte pro Version, Reihenfolge 2.3.1, 2.3.2, 2.3.2, 2.3.1, 2.3.1, 2.3.2. Mediane in Millisekunden. Identischer Mobil-Viewport, Seed 23027 und jeweils 15.410 Spieler. Der Start endet am sichtbaren Karriereknopf. Erst nach diesem Messpunkt wartet der Test vor der Vereinswahl auf die Übernahme durch den Service Worker. Der Karrierestart beginnt mit der Vereinswahl. Laden misst einen Reload der aktiven Karriere. Die Modulzeiten messen den synchronen Aufruf einschließlich DOM-Aufbau ohne anschließendes Zeichnen. [Rohdaten](performance.json).

| Vorgang | 2.3.1 | 2.3.2 | Änderung |
|---|---:|---:|---:|
| Start | 364 | 280 | -23,1 % |
| Neue Karriere | 1180 | 1024 | -13,2 % |
| Erneut laden | 1021 | 880 | -13,8 % |
| Büro | 7,7 | 5,8 | -24,7 % |
| Taktik | 15 | 13,4 | -10,7 % |
| Kader | 16 | 14 | -12,5 % |
| Transfermarkt | 26,2 | 32,8 | +25,2 % |
| Stadion | 2,9 | 2,7 | -6,9 % |
| Finanzen | 7,1 | 6,9 | -2,8 % |
| Statistiken | 2,7 | 2,5 | -7,4 % |
| Einstellungen | 5,9 | 5,5 | -6,8 % |
| Spielersuche | 4,2 | 4,4 | +4,8 % |

Die Messreihe ist klein. Beim Transfermarkt steigt die Medianzeit um 6,6 ms. Die Spielersuche ist getrennt erfasst. Der Markt enthält zusätzliche Elemente für Suche und Aktionen. Ihr exakter Anteil ist nicht nachgewiesen. Die Werte hängen auch von Browserlast und Datenmenge ab. Für iOS lassen sich daraus keine gesicherten Zeiten ableiten.
