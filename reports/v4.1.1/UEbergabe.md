# Übergabe 4.1.1 TEST · Build 4101

4.1.1 wurde nach dem ausdrücklichen Live-Auftrag veröffentlicht. Der Live-Pfad, die Kopie der bisherigen Live-Daten und der Rückfall sind in [LIVE.md](LIVE.md) dokumentiert. Die folgenden Punkte halten den früheren TEST-Stand fest.

Entwicklungsbranch `dev/v4.1.1` auf Basis von `916805088ac422c3cc177ec47c2279ff1f5ed635` aus `dev/v4.1.0`. Der LIVE-Auftrag wurde gestoppt. Spielcode, Version, Migration und Archiv liegen im Entwicklungsbranch.

- [Geprüfte TEST-Auslieferung](AUSLIEFERUNG.md) unter dem Kandidatencommit `9ee7f8f0cdd38439fc8450574e2d7b73f11e64e0` im TEST-Repo.
- [Kandidat](../../candidates/v4.1.1/) und [Spiel-ZIP](../../backups/FC_Manager_27_v4.1.1.zip)
- [Prüfsumme Spiel-ZIP](../../backups/FC_Manager_27_v4.1.1.zip.sha256)
- [Fehlerursache, Migrationsregeln und Datenbankstatistik](MIGRATION.md)
- [Tests und offene Prüfpunkte](TESTS.md)
- Das separat importierbare Paket 2.0.3 wurde privat erstellt und bleibt außerhalb der Git-Historie und Pages. Es lässt sich bei Bedarf mit dem enthaltenen Migrator aus dem unveränderten Original 2.0.2 reproduzieren.
- Die persönliche iPhone-Abnahme umfasst Installation, privaten Paketimport und das Öffnen einer kopierten 4.1.0-Karriere einschließlich Brøndby. Die geprüften und noch offenen Wettbewerbspfade stehen im Prüfbericht.
- 2.0.4 steht nur auf der Roadmap. LIVE setzt eine ausdrückliche Freigabe durch Michi voraus.

Die Flaggenkorrektur zeigt dokumentierte Verbandszuordnungen für 5.122 ROW-Spieler an. Bei 46 fehlt die Angabe. Beide Browser bestätigten im bestehenden Brøndby-Kader 25 Flaggen. Für bereits installierte Datenbanken oder vorhandene 4101-Spielstände ist kein erneuter Datenimport erforderlich.

Die private Folgeausgabe von Datenbank 2.0.3 ergänzt 43 der 46 ursprünglich offenen Flaggen. Für die neu ergänzten Angaben ist der Import des Nachtrags erforderlich. Anschließend die vorhandene Karriere erneut öffnen. Die Quellenliste und die Datenbank werden privat bereitgestellt.
