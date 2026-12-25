# Performance · 4.0.0 TEST

Erste Vergleichsmessung in Chromium mit sämtlichen Ländern und demselben synthetischen Vereinsstart. Tabelle in Millisekunden. Die Tabellenwerte sind Mediane mehrerer Render-Aufrufe. Die Karriereanlage wurde einmal pro Build gemessen.

| Vorgang | 3.6.3 | 4.0.0 |
| --- | ---: | ---: |
| Karriereanlage | 13468,5 | 12740,9 |
| Verträge | 10,7 | 4,2 |
| Spielersuche | 38,3 | 38,1 |

Auf dem Host liefen parallel Langzeittests und Browser-Prüfungen. Diese Zahlen sind keine isolierte Geräte-Benchmark und erlauben keine Aussage über dauerhafte Beschleunigung oder Laufzeiten am iPhone. Live-Projektionen verbleiben weiterhin beim benötigten Reiter. Die neuen Ansichten für Fantermine und Speicherstatistik werden nur im zuständigen Bereich vorbereitet.

In der Dialogmessung blieben nach zwei Aufwärm- und zwölf Öffnungs-/Schließvorgängen jeweils 4.634 DOM-Knoten und 61 registrierte Listener erhalten. Der nach GC erfasste Heap stieg bei beiden Versionen um rund 0,11 MB. Die mediane Zeit für Öffnen und Schließen lag bei 801,4 ms für 3603 und 702,0 ms für 4000. Die Stadion-Frame-Mediane waren 61,5 und 67,7 ms. Das ist eine Kurzprobe mit vergleichbaren Zuständen auf demselben geteilten Host, keine Langzeitmessung des Gerätspeichers. [3603](tests/diagnostics-before.log) · [4000](tests/diagnostics-after.log)

## Archive und Live-Projektion

Erster Lauf unter Last und unmittelbare Wiederholungsmessung. Alle Werte in Millisekunden. In beiden Durchläufen wurden dieselben 64 Archivberichte und 150 Live-Aufrufe je Register verwendet. Der große Ausreißer der Spielanalyse und die hohen Aufstellungszeiten wiederholten sich beim eingegrenzten Vergleich nicht. Das Ausmaß der Hostlast lässt sich aus dieser Messung nicht quantifizieren.

| Fall | Erste Messung 3603 → 4000 | Wiederholung 3603 → 4000 |
| --- | ---: | ---: |
| Spielanalyse, Median | 0,6 → 22,9 | 0,7 → 1,0 |
| Archivierter Spielverlauf, Median | 0,4 → 0,8 | 0,5 → 0,5 |
| Live-Aufstellung, Median | 69,7 → 99,8 | 10,5 → 8,4 |
| Live-Aufstellung, p95 | 160,0 → 235,0 | 54,2 → 44,4 |

[Archiv 3603](tests/perf-repeat-archive-before.log) · [Archiv 4000](tests/perf-repeat-archive.log) · [Live 3603](tests/perf-repeat-live-before.log) · [Live 4000](tests/perf-repeat-live.log)

## Langzeitstabilität

Zwei deterministische Spielkarrieren im Chromium-Kernlauf, Deutschland beziehungsweise Deutschland und Österreich als spielbare Länder, unterschiedliche Vereine und Seeds. Normaler Kalender-, Transfer- und Wettbewerbskern, Live-Partien und Autosave blieben aktiv. Für den Langzeitlauf wurde die laufende Oberflächenprojektion ausgesetzt. Die Prüfungen der Oberfläche wurden separat ausgeführt.

| Seed | Partien | Stichproben | Spieler zu Beginn 2031/32 | Länge des serialisierten Spielstands |
| --- | ---: | ---: | ---: | ---: |
| 3302 | 217 | 51 | 17.523 | 6.727.745 Zeichen |
| 3303 | 244 | 56 | 17.484 | 6.725.702 Zeichen |

Je fünf Saisonübergänge und Wiederaufnahmen, keine doppelte Spieler-ID, kein doppelter Matcharchivschlüssel und konsistente Tabellen- und Finanzfelder in den geprüften Stichproben. Diese Läufe messen den logischen Spielstandumfang. Sie liefern keine iPhone-Heap-Messung und keinen statistischen Nachweis zur Spielbalance. [Lauf 3302](tests/season-1.json) · [Lauf 3303](tests/season-2.json)
