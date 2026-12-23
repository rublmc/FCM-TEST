# Update und Rückfall · Build 3603 TEST

Der Kandidat verwendet eine eigene Manifest-Identität, einen eigenen Pfad und Service-Worker-Scope und eigene Namensräume für Cache, Karrieren und Pakete. Die bisherigen Versionen verbleiben unter ihren bisherigen Adressen. Spielstände werden nur als ausdrücklich exportierte Kopien importiert.

1. Vor dem Test den bisherigen Spielstand in seiner App über Start → Spielstände als JSON exportieren und die Datei in „Dateien“ sichern.
2. Build 3603 im Browser oder mit eigener Installation öffnen. Testprofil und Versionskennzeichnung prüfen.
3. Kopie über Start importieren, passenden Datenbankstand und vorhandene Grafik- und Soundpakete lokal prüfen. Spiel fortsetzen, manuell sichern, App neu öffnen und Datum sowie Verein kontrollieren.
4. Zum Rückfall wieder die eigene 3602-Installation oder [TEST 3.6.2](https://rublmc.github.io/FCM-TEST/test-v3602/) aufrufen. Dort bleibt der alte Speicherstand verfügbar. Ein Rückimport von 3603 nach 3602 ist nicht als Migrationspfad belegt.
5. Bei Rücknahme einer Veröffentlichung nur den 3603-Block aus dem TEST-Pages-Workflow zurücknehmen. Kein globales Cache- oder Datenbank-Löschen auslösen. 3.6.2 bleibt auf `91dbaa496462a32a120851d2996999185e8cda14` fixiert.
6. Quellstand lokal aus einem verifizierten Archiv oder einem eindeutigen Kandidatencommit wiederherstellen. Der Kandidat enthält die aktuelle technische Übergabe und Roadmap. Originalpakete verbleiben bei Michi.

## Persönliche iPhone-Abnahme

- [ ] 3602 und 3603 nebeneinander installieren und beide erneut starten.
- [ ] 3603 im Flugmodus öffnen und den Testspielstand fortsetzen.
- [ ] Eigenen Spielstand als Kopie importieren. Den ursprünglichen Spielstand in 3602 prüfen.
- [ ] Hoch- und Querformat mit Browserleisten, Home-Indikator und bis zum letzten Button scrollen.
- [ ] Zentrale, Verträge, Kalender, Wettbewerbsregister, Trainingsplan und NLZ beurteilen.
- [ ] Voransprache, Halbzeitansprache, Bank, fünf Wechsel, Noten und Fitness prüfen.
- [ ] Lokales Originalsoundpaket in 3603 installieren. Stadiongrundrauschen 242, Crossfade, Ereignisse, Pause, Halbzeit und Wiederaufnahme hören.
- [ ] Grafikpaket einlesen. Celtic und Bodø/Glimt sowie Vereinslos-Fallback prüfen.
- [ ] Abweichungen mit Build, Gerät, Bildschirmaufnahme und reproduzierbarem Ablauf festhalten.

## Zweiter Kandidat derselben Build-Nummer

Die Nachprüfung verwendet weiterhin dieselbe 3603-Testkarriere. Ein Worker-Update ersetzt nur den 3603-Cache. Der ursprüngliche 3603-Quellstand und sein ursprüngliches Archiv bleiben am Commit d6fe4c7 abrufbar. Ein gezielter Rückfall innerhalb von 3603 erfolgt über beide Kandidatenreferenzen im TEST-Pages-Workflow. Dabei bleiben die Datenbanken erhalten. Für einen getrennteren Rückfallpfad bleibt die vorhandene 3602-PWA verfügbar.
