# Vergleich FC MANAGER 27 v1.54.0 und v1.55.0

Die Ausgangsversion entspricht dem veröffentlichten Commit `bb0c5e728e2738c9ce77089184548cccbb78cc53`. Browsermessungen und Simulationen liefen mit Linux Chromium. Die Browsertests emulieren Geräteeinstellungen und Bildschirmgrößen.

## Performance

Der gepaarte Browserbenchmark läuft. Das Rohprotokoll der Ausgangsmessung steht in [baseline.json](baseline.json). Aus einem ausstehenden Kandidatenlauf werden keine Verbesserungen abgeleitet.

## Langzeitsimulation

Alle 90 deutschen Spielzeiten entsprechen der Ausgangsversion in sämtlichen gespeicherten Jahreskennzahlen. Die Läufe nutzen die tatsächlichen Ligen, Ergebnisse, Klubfinanzen, Transfers, Karrierezuordnungen, Jugendliga, Saisonstatistik und Auf-/Abstiegsregeln. Das Testskript steuert Kalender und Vertragsübergänge in vereinfachter Form. Der Browserintegrationstest deckt die vollständige Produktionsroutine für den Saisonwechsel und das anschließende Laden ab.

| Seed | Ligaspiele | Tore je Spiel | Heimsiegquote | Remisquote | Transfers | Ablösesumme |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 146001 | 29.760 | 2,66 | 46,5 % | 24,48 % | 1.371 | 5.980,9 Mio. € |
| 146002 | 29.760 | 2,65 | 46,05 % | 24,93 % | 1.343 | 5.797,6 Mio. € |
| 146003 | 29.760 | 2,64 | 46,58 % | 24,54 % | 1.394 | 5.552,3 Mio. € |

Alle deutschen Läufe beginnen mit 1.576 Spielern und 848,7 Mio. € zusammengefassten Vereinsbudgets bei 56 Vereinen. „Negatives Budget“ bezeichnet den negativen Kassenstand. Kreditverbindlichkeiten werden in dieser Spalte nicht mitgezählt. „Deutlich negativ“ verwendet die ligaabhängigen Schwellen für Notverkäufe.

| Seed | Saison | Spieler | Kadergröße Ø | Alter Ø | Vereinsbudgets gesamt | Negatives Budget | Deutlich negativ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 146001 | 10 | 1.483 | 23,36 | 25,45 | 1.360,2 Mio. € | 5 | 3 |
| 146001 | 20 | 1.505 | 23,27 | 25,42 | 1.239,55 Mio. € | 18 | 11 |
| 146001 | 30 | 1.521 | 23,38 | 25,44 | 1.012,25 Mio. € | 23 | 9 |
| 146002 | 10 | 1.488 | 23,25 | 25,43 | 1.449,3 Mio. € | 4 | 1 |
| 146002 | 20 | 1.503 | 23,55 | 25,45 | 1.501,3 Mio. € | 16 | 7 |
| 146002 | 30 | 1.507 | 23,25 | 25,36 | 1.216,75 Mio. € | 19 | 6 |
| 146003 | 10 | 1.517 | 23,25 | 25,45 | 1.410,3 Mio. € | 7 | 3 |
| 146003 | 20 | 1.497 | 23,32 | 25,37 | 1.351,6 Mio. € | 11 | 4 |
| 146003 | 30 | 1.511 | 23,32 | 25,51 | 1.278,2 Mio. € | 17 | 8 |

Über 90 deutsche Spielzeiten gab es 0 Kaderabweichungen nach dem Prüfkriterium 16–30 Spieler und mindestens ein Torwart sowie 4 Eingriffe der bestehenden Budgetuntergrenze. Der Anteil der Vereine mit negativem Budget nimmt im Langzeitverlauf zu. Transfers bewahrten in jeder geprüften Runde die Geldsumme und hielten die vorhandenen Liquiditätsgrenzen ein. Der beobachtete Verlauf ist in beiden Versionen gleich. Er rechtfertigt eine separate Untersuchung über die vollständige Fußballwelt, bevor Regeln geändert werden.

Der 30-Saison-Lauf für Deutschland, Frankreich und die Niederlande umfasst 7 Ligen, 68.700 Ligaspiele und die simulierten Europapokalrunden. Er prüft grenzüberschreitende Wechsel, Reputationsgrenzen, eindeutige Trainerstellen und historische Tabellen an den vorgesehenen Zeitpunkten. In Saison 30 waren 55 von 130 Vereinen mit negativem Budget erfasst.

Die Vollweltprüfung über alle 20 Pakete und 37 Ligen hat bis zum Berichtsstand 7 Spielzeiten und 82.348 Ligaspiele abgeschlossen. Die 30 Saisons sind für diesen Lauf noch offen.

## Browser, Datensicherheit und Grenzen

- Bestätigt wurden die Migration eines echten 1.54.0-Spielstands, der inländische und der internationale Vereinswechsel, die Saisonwechsel in Deutschland und in der Welt mit 37 Ligen, Finanzbuchhaltung, Nachwuchs, Nationalmannschaft, Scoutinggrenzen, Liveticker einschließlich Verlängerung und Elfmeterschießen, beide Designs und Navigation.
- Das Layoutprotokoll enthält 172 Messungen und 38 Screenshots. Es umfasst 320, 375, 390, 430, 768, 1024 und 1440 CSS-Pixel sowie Querformat. Auf echten iPhones und iPads wurde kein Test durchgeführt.
- Der Speichertest reproduziert eine abgebrochene IndexedDB-Transaktion, eine injizierte localStorage-Quota-Ausnahme, beschädigte Importe, wiederholte Aktivierung der Vereinswahl und die Wiederherstellung aus einer heruntergeladenen Datei in einem leeren Browserkontext.
- IndexedDB-Operationen einer geöffneten Seite werden geordnet ausgeführt. Gleichzeitiges Bearbeiten desselben Spielstands in mehreren unabhängigen Tabs wurde nicht abgesichert. Browser und Betriebssystem können Schreibvorgänge beim Beenden abbrechen. Die Wiederherstellbarkeit bezieht sich auf den zuletzt bestätigten Stand und auf exportierte Dateien.

## Nachweise

Die JSON-Dateien enthalten Jahreswerte, Browserprotokolle und die gemessenen Rohdaten. Die ZIP-Datei und die Bildschirmaufnahmen liegen im Verzeichnis `backups/`. Das Spielarchiv enthält 90 byteidentische Spieldateien und wurde per ZIP-CRC, Dateivergleich und SHA-256 geprüft.
