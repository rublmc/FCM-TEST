# Technische Abnahme 4.1.1 TEST · Build 4101

## Geprüft

- Das unveränderte Originalpaket 2.0.2 und das daraus erzeugte private Paket 2.0.3 wurden in Chromium und WebKit importiert. Beide führen im neuen Laufzeitformat zu 23.564 eindeutigen Paketdatensätzen. Ein Paket mit doppelter ID wurde abgewiesen.
- Chromium bestätigte den ursprünglichen Brøndby-Fehler in 4.1.0 mit der bereitgestellten 4.1.0-Spielstandkopie und dem echten Paket 2.0.2. In 4.1.1 zeigte die Vereinsansicht in beiden Browsern 25 Spieler, auch über die gespeicherte Wettbewerbs-ID. Der KI-Kader besetzte elf Startelf- und zehn Ersatzplätze.
- Die alte Karriere wuchs beim ersten Öffnen mit installiertem kompatiblem Paket von 18.641 auf 23.809 eindeutige Spieler. Vorhandene native Spielerwerte, Vertragsdaten, Kalender, Wettbewerbsdaten, Taktik und Finanzen blieben beim Abgleich gleich. Ein vollständiger Ligaspieltag war spielbar. Die neue Karriere mit 2.0.3 war ebenfalls start- und speicherbar.
- Erneutes Laden duplizierte keine Spieler. Herkunftsangaben kamen unverändert aus der Speicherung zurück. Ein absichtlich beschädigter Wörterbuchverweis wurde abgefangen. Die gemeinsame Spielerzuordnung war nach Wechseln zwischen regulären und ROW-Vereinen unmittelbar konsistent.
- Der Test prüfte alle 37 spielbaren Liga-Projektionen, den nationalen Pokal, die drei UEFA-Wettbewerbe mit 108 unterschiedlichen Teilnehmern und die Nationalmannschaftsprojektion. Er spielte stellvertretend einen Ligaspieltag. Eine vollständige Austragung jeder einzelnen Liga, jedes Pokals und jedes Turniers sowie alle Verhandlungs- und Leihvarianten bleiben offen.
- Mit neutralen Testkadern bestand der bisherige ROW-Regressionspfad in Chromium. Geprüft wurden vier Wochen Hintergrundsimulation für 211 Vereine, idempotente Finanzbuchung, UEFA-Kontingente, Vaduz, internationale Freundschaftsspiele, vier Transferrichtungen, Leihe samt Rückkehr, Nominierung und Laden nach den Wechseln.
- Der Nationalmannschaftstest deckte eine lokale Namenskollision in der Torschützenstatistik auf. Nach der Korrektur bestanden beide Browser Trainerangebot, Nominierung, Taktik, zwei Begegnungen, Rückkehr zum Verein, Speichern und Wiederladen. Der erste TEST-Deploy wurde dafür abgebrochen.
- Chromium bei 390 px und WebKit bei 1280 px bestanden die geprüfte Seitenbreite. Ein physisches iPhone und weitere Geräte bleiben persönliche Abnahmepunkte.
- Das Spiel-ZIP wurde entpackt und byteweise mit dem Kandidaten verglichen. Die separate entpackte Kopie startete in Chromium, legte eine isolierte Karriere an und lud sie ohne Netzverbindung wieder. Enthalten sind nur Laufzeitdateien und die Bedienhinweise. Die privaten Originalpakete und die Spielstandkopie gehören nicht zum Spiel-ZIP.

## Messwerte auf dem Cloud-Rechner

Einzelmessungen im Browser mit 1.000 wiederholten Vereinsabfragen mit je 25 Treffern. Die Browserläufe überlappten teilweise. Die Zeiten sind keine belastbare Geräte-Benchmark.

| Messung | 4.1.0 Chromium | 4.1.1 Chromium | 4.1.1 WebKit |
| --- | ---: | ---: | ---: |
| Altes Paket 2.0.2 importieren | 4.743 ms | 4.030 ms | 4.956 ms |
| Neues Paket 2.0.3 importieren | – | 1.920 ms | 3.454 ms |
| Neue Karriere mit vollständigen Kadern öffnen | 7.009 ms | 3.433 ms | 10.575 ms |
| Ligaspiel in der geprüften Karriere verarbeiten | 31.352 ms | 4.187 ms | 6.593 ms |
| Vereinsindex-Abfragen | 674,6 ms | 0,3 ms | 1,0 ms |
| Spielstandgröße neue Karriere | 3.833.266 B | 8.847.335 B | 8.847.731 B |

Der migrierte bestehende Spielstand enthält zusätzliche vollständige Herkunftsdaten und 5.168 zusätzliche Spieler. Er belegt 12.138.387 B gegenüber 6.192.083 B vor der Migration. Das verlustfreie Wörterbuch vermied rund 5,7 MB Mehrbedarf gegenüber der ersten Implementierung. Bei zwei neuen Chromium-Karrieren mit je 23.577 Spielern belegte der JavaScript-Heap nach Garbage Collection 36,7 MB in 4.1.0 und 55,6 MB in 4.1.1. 4.1.1 hält mehr Herkunftsdaten im Zugriff und einen Spieler-ID-Index. Die Heap-Belegung auf einem iPhone wurde nicht gemessen.

## Wiederholung

`migration.cjs` benötigt Playwright, einen lokalen HTTP-Server an Port 4182 sowie die beiden Originaldateien und das erzeugte Paket. Die drei privaten Dateipfade werden als Argumente übergeben. Die Diagnose-Oberfläche wird durch den Test eingebunden und gehört nicht zur PWA. [Migrations- und Datenbankbericht](MIGRATION.md)

## Korrektur der ROW-Flaggen

Das Paket 2.0.3 enthält veröffentlichte sportliche Verbandsangaben für 5.122 von 5.168 ROW-Spielern. Die Anzeige liest diese Angaben und berücksichtigt den Spielercode für den Nationalitätsfilter im Transfermarkt. Die Quelle bleibt als sportliche Angabe von Staatsangehörigkeit und Aufstellungsberechtigung getrennt. Das Paket, das Spielstandschema, die Ableitung für reguläre Spieler und die Nationalmannschaftslogik bleiben erhalten. Ohne geeignete Quelle erscheint der Platzhalter.

Chromium und WebKit bestanden den erweiterten Migrationstest. Er kontrolliert den tatsächlichen Wettbewerbsdialog mit dem importierten Brøndby-Kader, darunter 13 dänische und eine schottische Flagge. Er prüft die vollständige Flaggenabdeckung der 5.122 verfügbaren Angaben und das weiterhin ungesetzte Laufzeitfeld `nat` bei diesen ROW-Daten.

## Nachrecherche der fehlenden ROW-Flaggen

Die private Paketausgabe 2.0.3 „ROW-Flaggen“ ergänzt 43 von 46 offenen Spielerangaben. Damit liegen für 5.165 von 5.168 ROW-Spielern Anzeigenachweise vor. Verwendet wurden offizielle Vereinsprofile von Qarabağ und Ludogorez, FuPa-Spielerprofile, der veröffentlichte Kader von Hapoel Tel Aviv sowie Einzelprofile und Biografien. Bei fünf FuPa-Profilen mit mehreren Angaben verwendet die einspaltige Ansicht die erste aufgeführte Angabe. Die übrigen Quellencodes werden im privaten Datensatz bewahrt.

Drei Fälle bleiben mangels belegter Flagge offen. Der montenegrinische Verband führt Bogich Milošević, Strahinja Božović und Luka Baštrica in ihren Kadern. Diese Vereinszuordnung reicht für eine Flagge nicht aus.

Der Vergleich des entpackten Pakets fand ausschließlich 43 neue Einträge unter `research.sportNationality`. Spieler-IDs, Kader, Verträge, Stärke und `nationalTeam` blieben erhalten. Das Paket wird separat und privat bereitgestellt. Nach dem Import übernimmt die TEST-Version beim erneuten Öffnen einer passenden Karriere die markierten Angaben anhand von Spieler-ID und Name. Bereits vorhandene Angaben haben Vorrang. Der Test vergleicht den Spielerbestand und Spielplan und prüft das wiederholte Öffnen.
