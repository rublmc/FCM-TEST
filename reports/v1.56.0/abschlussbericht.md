# Entwicklung und Prüfung von FC MANAGER 27 v1.56.0

Veröffentlichte Ausgangsversion 1.55.0, Commit `28d9b8e08244a0ac279d85bd4a6ba316dc12cb30`. Die 90 Spieldateien wurden per Git-Blob-Hash abgeglichen. Der Kandidat enthält 22 Overlay-Dateien und wurde per Git-Blob-Hash mit dem lokalen Overlay abgeglichen. Die Audioordner und die vorhandenen Soundmodule wurden bytegenau mit 1.55.0 verglichen.

Quellstand des Kandidaten [7713594e5005a4e7910a59eb8c480845aeddb57c](https://github.com/rublmc/FCM-TEST/commit/7713594e5005a4e7910a59eb8c480845aeddb57c).

GitHub Actions meldet für alle vier Prüfjobs und den Paketjob Erfolg. [Workflow 49677937241](https://github.com/rublmc/FCM-TEST/actions/runs/49677937241)

## Testpakete

| Paket | Bestätigter Umfang |
| --- | --- |
| A – Design | 48 Kombinationen aus Ansicht und Breite von 320 bis 1440 CSS-Pixel. Browserbilder vom implementierten Spiel. Kontrast der fünf getesteten Designfarben auf Karten 6,16:1 bis 15,63:1. Classic Retro und Modern Dark Clean im laufenden Spiel. |
| B – Bedienung | Gruppenzustand, Schnellzugriffe, 18 zusätzliche Zielansichten, Zurück-Navigation und gespeicherter Transferfilter nach Neuladen. |
| C – Mannschaftstaktik | Philosophie übernehmen, Feld ändern, Vorlagen speichern und laden, Modi wechseln, Spielstand sichern und neu laden. |
| D – Rollen | Manuelle Rollen und Anweisungen, automatische Rollenvergabe, positionsbezogene Auswahl, getrennter Nationalmannschaftszustand. |
| E – Matchengine | 36 Bedingungen für die Basis und 216 Bedingungen für den Kandidaten mit jeweils 1.500 Poisson-Simulationen. Außerdem vollständige Live-Partien, Karten, Auswechslungen, Verlängerung und Elfmeterschießen. |
| F – Analyse | 600.000 Simulationswürfe für mögliche Torchancen mit festem Seed zur Prüfung von Treffer- und xG-Summen. Live-Ergebnisse, Chancen, Schüsse aufs Tor, Saisonaggregation und Bildschirmbilder der Spielanalyse. |
| G – Gesamttests | JavaScript-Syntax, Backup und Wiederherstellung, direkte Migration aus 1.53.0, 1.54.0 und 1.55.0, vollständiger Saisonwechsel, Vereinswechsel, zehn Vollweltspielzeiten pro Version, Browser- und Archivprüfung. |

## Visueller Abgleich

Das Menü folgt dem Referenzbild mit zwei geöffneten Einstiegsgruppen, zwei Spalten auf Smartphones, weißer Outline-Ikonografie, neutralen Karten und kleinen Gruppenanzahlen. Die Fußballwelt zeigt fünf Einträge aus der Anforderung. Die Safari-Safe-Area verwendet die vorhandenen CSS-Umgebungswerte. Die Darstellung wurde mit Chromium und mobilen Viewports geprüft. Physische iPhone-Hardware und eine vollständige manuelle Prüfung jeder Dialogvariante bleiben offen.

## Performance

Median aus 5 Stichproben je Version mit abwechselnder Reihenfolge, identischer Chromium- und Serverkonfiguration, frischen Browserkontexten, 20 Ländern und 37 Ligen. Der Ligaspieltag misst die Hintergrundberechnung im vorhandenen Vereinsindex. Der Benchmark bestimmt Browser-Wanduhrzeiten auf localhost und die Größe des belegten JavaScript-Heaps. Die kurzen Messungen reagieren auf Systemlast. Rohdaten stehen in [benchmark-optimized.json](benchmark-optimized.json).

| Messgröße | 1.55.0 | 1.56.0 | Veränderung |
| --- | ---: | ---: | ---: |
| Startbildschirm und 20 Länderpakete | 832 ms | 734,6 ms | -11,71 % |
| Neue Karriere ab Vereinswahl | 2.501 ms | 2.359 ms | -5,68 % |
| Spielstand erneut laden | 195 ms | 203 ms | 4,1 % |
| Erster Ligaspieltag mit 334 Partien | 407,5 ms | 418 ms | 2,58 % |
| Saisonwechsel nach Vorspulen der übrigen Partien | 4.591,9 ms | 4.244,4 ms | -7,57 % |
| Statistikzentrum mit einer archivierten Saison | 11,9 ms | 14,1 ms | 18,49 % |
| Serialisierung | 52,4 ms | 41,2 ms | -21,37 % |
| Ladevalidierung | 23,6 ms | 21,9 ms | -7,2 % |
| Vollständig initialisierter Spielstand | 2.850.987 Bytes | 2.850.987 Bytes | 0 % |
| JavaScript-Heap nach Garbage Collection | 18.444.460 Bytes | 18.424.264 Bytes | -0,11 % |

In der letzten Messreihe waren Paketinitialisierung, neue Karriere, Saisonabschluss und Serialisierung im Median schneller. Erneutes Laden, erster Ligaspieltag und Statistikzentrum waren um rund 8 ms, 11 ms und 2 ms langsamer. Eine ausnahmslose Performancegleichheit ist damit nicht bestätigt.

## Matchbalance

Die kontrollierten Spiele verwenden den Produktions-Torkern und identische Startwerte. Variiert werden drei Formationen, vier Gegnerstile und drei Stärkeunterschiede. Der Baseline-Lauf nutzt die etablierte Grundeinstellung. Der Kandidat testet sechs Philosophien in jeder Kombination. In diesen Stichproben hatten je nach Konstellation unterschiedliche Einstellungen die höchste Punktausbeute. Der Vergleich hält die Aufstellungen und Eingangsbedingungen fest. Langfristige Konditionseffekte werden in vollständigen Live-Spielen getrennt beobachtet.

Punktbeste Philosophie je geprüfter Konstellation: Konterfußball 15, Gegenpressing 21.

| xG-Prüffall | Erfasste Chancen | Tore | Summe xG |
| --- | ---: | ---: | ---: |
| balanced | 30.114 | 5.611 | 5.658,03 |
| open | 69.063 | 13.064 | 13.222,62 |
| defence | 16.487 | 3.049 | 3.002,7 |

Live-xG addiert die jeweils verwendete bedingte Trefferwahrscheinlichkeit der gezogenen Chancen. Der Schnellmodus behält die Poisson-Berechnung und erzeugt keine nachträglichen xG-Ereignisse. Passwerte beziehen sich auf modellierte Aufbauaktionen. Platzgenaue Schussdaten stehen nicht zur Verfügung.

## Langzeitsimulation

Beide Versionen haben jeweils zehn Saisonübergänge und 117.640 Ligaspiele mit 20 Länderpaketen, 37 Ligen und 670 Vereinen im Produktionskern abgeschlossen. Europapokalrunden wurden zusätzlich ausgespielt. Das Skript beschleunigt die Kalender- und Vertragsschritte. Den Produktionsablauf eines vollständigen Saisonwechsels deckt der Browserintegrationstest separat ab.

| Kennzahl | 1.55.0 | 1.56.0 |
| --- | ---: | ---: |
| Tore je Ligaspiel | 2,65 | 2,65 |
| Heimsiege in % | 46,42 | 46,37 |
| Remis in % | 24,76 | 24,9 |
| Transfers | 4.556 | 4.580 |
| Ablösegesamtvolumen in Mio. € | 19.141,4 | 19.648,95 |
| Spieler nach Saison 10 | 17.638 | 17.692 |
| Ø Kadergröße nach Saison 10 | 23,3 | 23,33 |
| Vereine mit negativem Budget nach Saison 10 | 29 | 33 |
| Statistikarchiv nach Saison 10, UTF-16-Codeeinheiten | 1.420.728 | 1.420.756 |

Auf den GitHub-Runnern waren die Gesamtsummen des letzten vollständigen Quellstands für beide Versionen gleich: 117.640 Ligaspiele, 312.206 Tore, 4.623 Transfers und 19.635,25 Mio. € Ablösen. Die automatisierten Weltläufe prüfen die Hintergrundsimulation. Die menschliche Taktik wird separat im Browser und im Torkern geprüft. [CI-Gesamtsummen](ci-long-run.json)

Die lokalen aggregierten Jahreswerte waren bis einschließlich Saison sieben gleich. Ab Saison acht unterschieden sich Trainerwechsel und Folgewerte. Die genauen Ursachen der unterschiedlichen Folgeverläufe wurden nicht isoliert. Finanzbuchhaltung, Transferliquidität, Zuordnungen und Saisonarchive erfüllten die Invarianten in beiden Läufen. Das Spielstandformat wurde für v1.56.0 beibehalten.

## Verbleibende Grenzen

- Der KI-Gegner im Live-Spiel passt die Ausrichtung und seine Absicherung an den beobachteten Verlauf an. In Hintergrundspielen greifen weiterhin die vorhandenen KI-Formationen und Trainerstile. Eine vollständige minutengenaue Rollen- und Formationssimulation für jede Hintergrundpartie ist nicht Bestandteil des Kandidaten.
- Der Live-Bericht speichert 15-Minuten-Abschnitte und beobachtete Chancenarten. Für alte Spielstände und reine Schnellergebnisse bleiben nicht erfasste Werte leer. Ein präzises räumliches Schussmodell und eine eigene erfolgsbezogene Rollenbewertung je Spieler bleiben offen.
- Für eine dauerhafte Langzeitbewertung der sechs Philosophien wären mehr Kader, Gegnerprofile und Spielstände nötig. Die lokale Stichprobe zeigt keine für alle getesteten Bedingungen punktbeste Philosophie.
- Sicherheitskopie, 34 Bildschirmbilder, Changelog und Dateiliste liegen im Testrepository. Produktiv wurde weiterhin der festgeschriebene 1.55.0-Commit gelesen.
