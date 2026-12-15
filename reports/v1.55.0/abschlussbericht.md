# Vergleich FC MANAGER 27 v1.54.0 und v1.55.0

Die Ausgangsversion entspricht dem veröffentlichten Commit `bb0c5e728e2738c9ce77089184548cccbb78cc53`. Browsermessungen und Simulationen liefen mit Linux Chromium. Die Browsertests emulieren Geräteeinstellungen und Bildschirmgrößen.

## Performance

Median aus je drei Läufen in abwechselnder Reihenfolge. Jeder Durchlauf nutzt einen frischen Browserkontext, denselben Seed und alle 20 Länderpakete. Der erste Ligaspieltag umfasst 334 Partien auf 37 Ligen und läuft über die Produktionsfunktion mit dem normalen Vereinsindex. Die Messung des Saisonwechsels beginnt nach dem Vorspulen der übrigen Ligaspiele. Ladezeiten sind Browser-Wanduhrzeiten auf localhost. Der Speicherbedarf ist der per Chromium DevTools gemessene belegte JavaScript-Heap nach Garbage Collection. Browserprozesse, Grafik und Gerätespeicher sind darin nicht enthalten. Die Messungen verteilen sich auf drei Stichproben auf einem gemeinsam genutzten Linux-System. Insbesondere kurze Messungen und der Kaltstart mit Paket-Downloads streuen.

| Messgröße | 1.54.0 | 1.55.0 | Abweichung |
| --- | ---: | ---: | ---: |
| Startbildschirm und 20 Länderpakete | 1.275,8 ms | 1.747,5 ms | 36,97 % |
| Neue Karriere ab Vereinswahl | 17.163 ms | 4.401 ms | -74,36 % |
| Bestehenden Spielstand laden | 632 ms | 308 ms | -51,27 % |
| Erster Ligaspieltag | 674,5 ms | 767,3 ms | 13,76 % |
| Saisonwechsel | 12.022,2 ms | 6.960,4 ms | -42,1 % |
| Statistikzentrum mit einer archivierten Saison | 17,8 ms | 12,7 ms | -28,65 % |
| Spielstandprüfung einschließlich Parse | 75,7 ms | 34,8 ms | -54,03 % |
| Spielstand serialisieren | 72,6 ms | 69,2 ms | -4,68 % |
| Spielstandgröße nach Initialisierung | 2.850.987 Bytes | 2.850.987 Bytes | 0 % |
| JavaScript-Heap | 18.407.156 Bytes | 18.909.204 Bytes | 2,73 % |

Die neue Karriere, Laden und Saisonwechsel waren im Median schneller. Die Paketinitialisierung und der erste Ligaspieltag waren langsamer. Die Größe des vollständig initialisierten Spielstands blieb gleich, während der gemessene Heap moderat zunahm. Daraus lässt sich keine allgemeine Beschleunigung aller Ansichten ableiten.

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

### Vollständige Fußballwelt

Seed 146004 absolvierte 30 Spielzeiten in 37 Ligen aus 20 Länderpaketen mit 670 Vereinen und 352.920 Ligaspielen. Erfasst wurden 14.972 Transfers mit 65.518,8 Mio. € Ablösevolumen, darunter 6.932 Auslandswechsel von Spielern. 856 grenzüberschreitende Trainerereignisse wurden aufgezeichnet. Dazu zählen auch Einstellungen von Trainern mit einer vorherigen Auslandsstation.

| Saison | Spieler | Kadergröße Ø | Alter Ø | Vereinsbudgets gesamt | Negatives Budget | Deutlich negativ | Archivgröße |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 10 | 17.694 | 23,26 | 25,39 | 18.833 Mio. € | 34 | 15 | 1.419.710 UTF-16-Codeeinheiten |
| 20 | 17.926 | 23,4 | 25,35 | 18.438,62 Mio. € | 121 | 68 | 2.594.415 UTF-16-Codeeinheiten |
| 30 | 17.817 | 23,38 | 25,34 | 16.418,02 Mio. € | 171 | 88 | 3.768.390 UTF-16-Codeeinheiten |

Der Lauf startete mit 10.041,9 Mio. € zusammengefasstem Vereinsbudget. In Saison 30 hatten 171 Vereine ein negatives Budget, 88 lagen unter den Schwellen für Notverkäufe und 3 erreichten die bestehende Budgetobergrenze. In den 30 Saisons gab es 23 Eingriffe der bestehenden Budgetuntergrenze. Kaderabweichungen nach dem Prüfkriterium 16–30 Spieler und mindestens ein Torwart: 0. Der Test belegt die Liquiditäts- und Buchhaltungsregeln, lässt die dauerhafte wirtschaftliche Gesundheit einzelner Vereine offen. Für die Vollwelt liegt kein zweiter jahrzehntelanger Finanzvergleich mit 1.54.0 vor.

Die internationalen Langläufe enthalten Ligaspiele und tatsächliche Europapokalrunden. Die Anzahl der Europapokalpartien ist in den ausgewiesenen Ligaspielzahlen nicht enthalten. Die tägliche Benutzersteuerung und nationale Pokal- und Turnierkalender wurden in gesonderten Browserprüfungen ausgeführt.

## Browser, Datensicherheit und Grenzen

- Bestätigt wurden direkte Migrationen realer 1.53.0- und 1.54.0-Spielstände, der inländische und der internationale Vereinswechsel, die Saisonwechsel in Deutschland und in der Welt mit 37 Ligen, Finanzbuchhaltung, Nachwuchs, Nationalmannschaft, Scoutinggrenzen, Liveticker einschließlich Verlängerung und Elfmeterschießen, beide Designs und Navigation.
- Wiederholte Ansetzung und Ausführung eines Nachholspiels erzeugen weder ein weiteres Spiel noch einen zusätzlichen Statistikeintrag. Der Rücktritt als Nationaltrainer und das erneute Laden erhalten die abgeschlossene Station. Ein separater Vier-Saison-Test hat zwölf Länderspielfenster, die EM 2028 und die WM 2030 mit den Produktionsfunktionen abgeschlossen.
- Der HTTPS-Test hat die Ersetzung des v1.54.0-Caches, die Verfügbarkeit der Skripte und Layoutdateien sowie das Offline-Neuladen einer gespeicherten Karriere in Chromium bestätigt.
- Das Layoutprotokoll enthält 172 Messungen und 38 Screenshots. Es umfasst 320, 375, 390, 430, 768, 1024 und 1440 CSS-Pixel sowie Querformat. Auf echten iPhones und iPads wurde kein Test durchgeführt.
- Der Speichertest reproduziert eine abgebrochene IndexedDB-Transaktion, eine injizierte localStorage-Quota-Ausnahme, beschädigte Importe, wiederholte Aktivierung der Vereinswahl und die Wiederherstellung aus einer heruntergeladenen Datei in einem leeren Browserkontext.
- IndexedDB-Operationen einer geöffneten Seite werden geordnet ausgeführt. Gleichzeitiges Bearbeiten desselben Spielstands in mehreren unabhängigen Tabs wurde nicht abgesichert. Browser und Betriebssystem können Schreibvorgänge beim Beenden abbrechen. Die Wiederherstellbarkeit bezieht sich auf den zuletzt bestätigten Stand und auf exportierte Dateien.

## Nachweise

Release-Commit [`dbd43a685876a3af5b9a0be4dcac30474ae186f5`](https://github.com/rublmc/FCM-TEST/commit/dbd43a685876a3af5b9a0be4dcac30474ae186f5). Alle sechs Prüfjobs und der Paketjob meldeten Erfolg. [GitHub Actions 49593284505](https://github.com/rublmc/FCM-TEST/actions/runs/49593284505)

Die reproduzierbaren Prüfungen für Browser, Spielstände, Performance und Langläufe stehen unter `tests/release-155-*.cjs`. Der Ausgangsstand des Live-Repositorys wurde am Ende erneut mit dem festgeschriebenen Commit verglichen.

Die JSON-Dateien enthalten Jahreswerte, Browserprotokolle und die gemessenen Rohdaten. Die ZIP-Datei und die Bildschirmaufnahmen liegen im Verzeichnis `backups/`. Das Spielarchiv enthält 90 byteidentische Spieldateien und wurde per ZIP-CRC, Dateivergleich und SHA-256 geprüft.
