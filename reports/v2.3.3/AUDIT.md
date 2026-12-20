# Bestandsaufnahme und Bereinigung

Vor dem Umbau erfasst **before.json** die Funktionen, Modulverweise, Aktionsattribute, Ereignistypen, Dialogaufrufe und Navigationsziele der 60 eigenen Skripte einschließlich Worker. **after.json** wiederholt dieselbe Prüfung. **baseline-audit.json** und **source-audit.json** ergänzen die vollständige Dateiliste mit Größen, CSS-Selektoren, DOM-Einstiegspunkten, Timer-, Speicher- und Ereignisverweisen. Dies ist eine statische Suche. Über Variablen vermittelte Aufrufe lassen sich damit nur teilweise zuordnen.

## Entscheidungen

* A · classic.css ist im neuen Paket durch die eigene Tribune-Gestaltung und einen kleinen Satz mechanischer Regeln ersetzt. Beide HTML-Einstiege und die Prüfliste des Workers sind aktualisiert. Die Ursprungsdatei bleibt bei 2.3.2. Keine weiteren Dateien oder benannten Spielfunktionen gelöscht.
* B · Gemeinsame Überschriften, horizontal isolierte Tabellen, Statusfarben, Dialoge und Bedienelemente ersetzen modulweise Farbvorgaben. Überholte Rahmen- und Transparenzattribute wurden aus Templates entfernt. Inline-Farben für Verletzte, Hochrechnungen, Spielerstatus und Verhandlungsreaktionen verwenden die Farbrollen der aktuellen Ansicht.
* C · bindings.css enthält ausgewählte Geometrie, Gesten und Platzierungsregeln der bisherigen Templates. Darunter sind Spielfeldlinien, Steuerung des Layouteditors und relative Größen der Datenspalten. Die Datei enthält kein alternatives Farbschema. Die Präsentation ist in tribune.css definiert. Nur [hidden] verwendet !important, damit der Layouteditor und dynamische Ansichten keine versteckten Elemente einblenden. Die unabhängige Startfehlermeldung in den HTML-Dateien muss auch bei einem CSS-Ladefehler funktionieren.
* D · Statische Hinweise auf ungenutzte Variablen oder Funktionen belegen keine sichere Löschung. Gemeinsame globale Bezeichner in Spiel und Worker, Callback-Funktionen, Paketkompatibilität, alte Speicher- und Darstellungsschlüssel bleiben bestehen. Die getrennten Laufzeitkontexte erklären ASSET_VERSION in data.js und sw.js.

## Messwerte

| Kennzahl | 2.3.2 | 2.3.3 |
|---|---:|---:|
|Dateien|77|78|
|Bytes|3237481|3136073|
|CSS-Bytes|143674|40860|
|CSS-Regeln|1658|558|
|Identische Regelblöcke je Datei|4|0|
|!important|15|1|
|Inline-Style-Fundstellen|66|54|

## Alle Programmdateien

JS-Funktionen werden durch Namen ermittelt. Es gibt keine Garantie für vollständige Pfadabdeckung. Funktionszählung und Referenzen stehen auch in den beiden JSON-Inventaren. Die Zuordnung von Spielbereichen und realen Bildpaaren steht in [BILDER.md](BILDER.md).

| Datei | Änderung | Bytes vorher | Bytes nachher | Funktionen | DOM-Templates | Dialogaufrufe |
|---|---|---:|---:|---:|---:|---:|
| academy.js | geändert | 60120 | 60155 | 67 | 0 | 18 |
| agenda.js | geändert | 38821 | 38773 | 20 | 1 | 4 |
| app-icon-180.png | gleich | 60153 | 60153 | 0 | – | – |
| app-icon-192.png | gleich | 67927 | 67927 | 0 | – | – |
| app-icon-512.png | gleich | 364435 | 364435 | 0 | – | – |
| app-icon-maskable-512.png | gleich | 218866 | 218866 | 0 | – | – |
| appearance.js | geändert | 1098 | 1103 | 2 | 0 | 0 |
| arena.webp | gleich | 111294 | 111294 | 0 | – | – |
| bindings.css | neu | – | 10833 | 0 | 0 | – |
| calendar.js | geändert | 83249 | 83009 | 38 | 1 | 11 |
| captain.js | gleich | 17363 | 17363 | 12 | 0 | 3 |
| chronicle.js | geändert | 28213 | 28284 | 22 | 1 | 0 |
| classic.css | entfallen | 143674 | – | 0 | – | – |
| club.js | geändert | 36406 | 36832 | 11 | 2 | 0 |
| coach.js | geändert | 16757 | 16853 | 14 | 0 | 2 |
| cups.js | geändert | 66611 | 66654 | 43 | 2 | 0 |
| data.js | geändert | 50320 | 50320 | 20 | 0 | 1 |
| engine.js | gleich | 26983 | 26983 | 24 | 4 | 5 |
| fictional.js | gleich | 2695 | 2695 | 1 | 0 | 0 |
| finance.js | gleich | 29496 | 29496 | 30 | 0 | 1 |
| fonts/CondBold.woff | gleich | 31224 | 31224 | 0 | – | – |
| fonts/ExtraBoldItalic.woff | gleich | 24260 | 24260 | 0 | – | – |
| fonts/LICENSE.txt | gleich | 11484 | 11484 | 0 | – | – |
| gameflow.js | geändert | 14800 | 14704 | 15 | 0 | 0 |
| grades.js | gleich | 15776 | 15776 | 27 | 0 | 0 |
| index.html | geändert | 10475 | 10511 | 0 | 1 | – |
| international.js | gleich | 12275 | 12275 | 14 | 0 | 0 |
| interview.js | geändert | 60989 | 60971 | 23 | 2 | 0 |
| intl.js | geändert | 99465 | 99886 | 104 | 1 | 4 |
| intl_data.js | gleich | 24586 | 24586 | 0 | 0 | 0 |
| layout.js | geändert | 22612 | 22651 | 24 | 0 | 0 |
| league.js | geändert | 73615 | 73644 | 47 | 1 | 0 |
| life.js | geändert | 50189 | 50338 | 54 | 0 | 1 |
| liveticker_engine.js | gleich | 133605 | 133605 | 62 | 0 | 6 |
| liveticker_ui.js | geändert | 62302 | 61971 | 13 | 2 | 0 |
| loans.js | geändert | 47787 | 47745 | 41 | 0 | 14 |
| logo.png | gleich | 54922 | 54922 | 0 | – | – |
| manifest.webmanifest | gleich | 710 | 710 | 0 | 0 | – |
| matchmetrics.js | gleich | 7605 | 7605 | 7 | 0 | 0 |
| matchplan.js | geändert | 61464 | 61481 | 47 | 2 | 0 |
| matchreport.js | gleich | 6711 | 6711 | 6 | 0 | 0 |
| menu.js | gleich | 9100 | 9100 | 6 | 0 | 0 |
| motivation.js | geändert | 11609 | 11649 | 9 | 0 | 0 |
| natlive.js | geändert | 21663 | 21656 | 27 | 1 | 1 |
| navigation.js | geändert | 16345 | 16384 | 14 | 4 | 1 |
| negotiation.js | geändert | 25022 | 25017 | 13 | 0 | 0 |
| package_audio.js | gleich | 20214 | 20214 | 24 | 0 | 0 |
| packages.js | geändert | 28695 | 28789 | 23 | 0 | 1 |
| pwa.js | geändert | 17113 | 17269 | 14 | 1 | 2 |
| setpieces.js | geändert | 20356 | 20395 | 21 | 0 | 0 |
| settings.js | geändert | 22967 | 23074 | 14 | 1 | 0 |
| setup.js | geändert | 27510 | 27557 | 11 | 8 | 5 |
| skills.js | gleich | 24633 | 24633 | 40 | 0 | 0 |
| sound.js | gleich | 76683 | 76683 | 0 | 0 | 0 |
| sponsors.js | geändert | 41924 | 42010 | 21 | 1 | 3 |
| squad.js | geändert | 90321 | 90478 | 50 | 3 | 17 |
| stadium-neutral.svg | gleich | 1803 | 1803 | 0 | – | – |
| stadium.js | geändert | 21169 | 21168 | 10 | 1 | 2 |
| stadium3d.js | geändert | 30258 | 29714 | 9 | 1 | 0 |
| staff.js | geändert | 15820 | 15784 | 12 | 0 | 1 |
| standard.js | geändert | 8625 | 8661 | 12 | 5 | 0 |
| start.html | geändert | 5639 | 5701 | 0 | 1 | – |
| statistics.js | geändert | 22873 | 22905 | 17 | 1 | 0 |
| storage.js | gleich | 21778 | 21778 | 27 | 0 | 9 |
| sw.js | geändert | 13611 | 13697 | 5 | 0 | 0 |
| symbols.svg | gleich | 5434 | 5434 | 0 | – | – |
| tactical.js | gleich | 21583 | 21583 | 20 | 0 | 1 |
| tactics.js | geändert | 43248 | 43310 | 30 | 1 | 2 |
| texts.js | gleich | 47287 | 47287 | 7 | 0 | 0 |
| trainer.js | geändert | 47467 | 47611 | 21 | 2 | 2 |
| training.js | geändert | 41650 | 41848 | 35 | 1 | 0 |
| transfers.js | geändert | 99417 | 99361 | 75 | 0 | 10 |
| tribune.css | neu | – | 30027 | 0 | 0 | – |
| utils.js | gleich | 3020 | 3020 | 9 | 0 | 0 |
| vendor/pako-LICENSE.txt | gleich | 1104 | 1104 | 0 | – | – |
| vendor/pako-inflate.js | gleich | 22682 | 22682 | 0 | 0 | – |
| visual.js | gleich | 3879 | 3879 | 6 | 0 | 0 |
| world.js | geändert | 46638 | 46716 | 63 | 0 | 0 |
| zipdata.js | gleich | 7004 | 7004 | 6 | 0 | 0 |
