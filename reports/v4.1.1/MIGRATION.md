# 4.1.1 TEST · Spielermigration und Datenbank 2.0.3

## Fehlerursache

Das bereitgestellte 2.0.2-Paket führte 25 Brøndby-Spieler unter `worldRosters.row_dk_br_ndby_if`. Der 4.1.0-Referenzspielstand war mit der ursprünglichen Datenbank `legacy-2026-27` erstellt worden. Er hatte das Vereinsregister und den historischen Wettbewerbsgegner `x_br_ndby_if` gespeichert, aber keine ROW-Spieler. Der Paketimport änderte in 4.1.0 nur die Grundlage neuer Karrieren. In Chromium blieb Brøndby selbst nach Installation des vorhandenen 2.0.2-Pakets für die importierte 4.1.0-Karriere leer.

## Laufzeit und Spielstände

- Der ZIP-Importer überführt die alte Zusatzliste vor Validierung und Speicherung in `players`. Neu importierte Datenbanken speichern nur die normalisierte Struktur. Der Datenbankexport verwendet diese Struktur. Die getrennten Vereinsregister bleiben zur Unterscheidung der Simulationstiefe bestehen.
- Die Karriere verwendet eine maßgebliche Spielerliste mit Indizes nach ID und Verein. Wechsel aktualisieren die Zuordnung im Index. Reine Darstellungsabfragen verwenden dieselben Spieler wie die Simulation.
- Der Testbuild 4101 arbeitet mit eigener IndexedDB und nimmt 4.1.0-Spielstände über den vorhandenen JSON-Kopieimport entgegen. Beim Öffnen der Kopie werden alte Metadaten und gegebenenfalls alte getrennte Listen normalisiert. Karrieregewachsene Spielerdaten haben Vorrang. Ein bestätigter früherer ROW-Bestand wird nicht nachträglich aus der Paketvorlage aufgefüllt.
- Eine passende ältere 2026/27-Karriere ohne ROW-Spieler übernimmt die externen Kader beim Öffnen, sobald das passende Paket lokal installiert ist. Die Migration verwendet die Paket-IDs und behält native Spieler, vorbereitete Spielpläne und bestehende Verträge. Historische Wettbewerbs-IDs bleiben bestehen und lösen auf den kanonischen Kader auf. Uneindeutige oder widersprüchliche IDs führen zum kontrollierten Abbruch.
- Wiederholte Angaben zur Herkunft werden beim Speichern verlustfrei als Zeichenkettenwörterbuch codiert. Jeder Datensatz bleibt genau einmal unter `players`. Alte Backups ohne Wörterbuch bleiben lesbar. Ein ungültiger Wörterbuchverweis wird vor dem Schreiben eines neuen Slots abgewiesen.

## Datenbankstatistik

| Datenbestand | 2.0.2 | 2.0.3 |
| --- | ---: | ---: |
| Spielbare Ligen | 37 | 37 |
| Reguläre Vereine | 670 | 670 |
| Weitere Vereine | 211 | 211 |
| Spieler in `players` | 18.396 | 23.564 |
| Spieler in `worldRosters` | 5.168 | entfällt |
| Brøndby IF | 25 | 25 |

23.564 eindeutige Spieler-IDs und 881 Vereins-IDs wurden feldweise abgeglichen. Der Bestand enthält keinen Verein ohne Kader, keine ungültige Zuordnung und keine vollständig identischen Spielerzeilen. Drei Gruppen haben im gleichen Verein denselben normalisierten Namen. Zwei Gruppen lassen sich anhand der Position beziehungsweise des Alters unterscheiden. Bei einer Gruppe reichen die vorhandenen Angaben für keinen zweifelsfreien Personenabgleich. Beide Datensätze bleiben erhalten. Bei fünf gemeinsam referenzierten URLs handelt es sich um Kaderseiten mit verschiedenen Spielern. Es gibt keine doppelte Kombination aus normalisiertem Namen und vorhandenem Geburtsdatum. 788 bisher fehlende Altersangaben wurden übernommen.

Das private Archiv enthält `manifest.json` und `database.json`. Größe 1.331.117 Byte. SHA-256 `eaf0facddb4741802c30e0ccdee2bd22f5be2d2d1327dd79fcebdcb992de40f6`. Der Originalbestand und jedes Spielerfeld wurden nach dem Entpacken verglichen. Reproduzierbar mit `migrate-database.py` und dem privat bereitgestellten Original.

## Roadmap 2.0.4

Separater Folgeschritt für den Aktualitätsabgleich der echten Kader, Vereinswechsel, Abgänge, fehlende Spieler, Positions- und Stammdaten sowie Quellen und Stichtage.
