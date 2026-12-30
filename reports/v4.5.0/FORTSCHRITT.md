# TEST 4.5.0 · 4500 · 30.12.2026
Basis dev/v4.4.0 f75c31b. Anhang SHA-256 33d709e2c57c2e7f26b45bab7942888cbae58867239899353387093c0853b459 geprüft. Alle gemeinsamen Dateien identisch, GitHub-Archiv enthält zusätzlich die Übergabe. Vor Änderungen separates git archive des Kandidaten, der Übergabe und Berichte geprüft.

Neu isolierte TEST-Version. Karriere läuft mit eigener Datenbankkopie außerhalb von Git. Wiederaufnahme nur mit unverändertem Messkernel und passendem Prüfstand. Auf localhost:4581 den Ausgangskandidaten bedienen und die Variablen FCM_DATABASE, FCM_MATRIX_CHECKPOINT und FCM_SEASON_RESULT auf private Pfade setzen.

    BASE=http://127.0.0.1:4581/ FCM_CANDIDATE=candidates/v4.5.0 FCM_SEASONS=20 FCM_SEED=4501 FCM_STRATEGY=balanced FCM_MATRIX_RESTART_EACH_SEASON=1 FCM_MATRIX_SEED_INITIAL_NATIONAL=1 FCM_SPORTS_AUDIT=1 node reports/v4.5.0/season.cjs 3

## Messung und gezielte Optimierung
Der Langzeittest läuft mit Kernel 1059a5d. Die einzige nachgelagerte Änderung im Kernel betrifft die lesende Spielersuche. Für die Wiederaufnahme den Kandidaten aus 1059a5d in ein getrenntes Verzeichnis entpacken und FCM_CANDIDATE sowie den lokalen Server darauf richten. monitor.py mit dem privaten Verzeichnis als Argument parallel starten. Der Prüfstand heißt checkpoint. Nie die Dateien dieses Verzeichnisses übernehmen.

Erster Übergang mit 881 Vereinen, kein Kader unter elf. Chromium-Migration 4.4.0 und 4.3.2 mit DB 2.0.3 bestanden. Fehlerhafte JSON-Dateien, simulierte QuotaExceededError und abgebrochene IndexedDB-Transaktionen in beiden Engines geprüft. Nach Schließen und Öffnen erneut lesbar. Keine echte Datenträgerfüllung. Audit von 24 JS-Dateien einschließlich Bibliotheken auf Syntax und relative JS-Importpfade. Keine doppelten gleichnamigen Funktionsdeklarationen am Zeilenanfang je eigenem Modul und keine exakt identischen einfachen CSS-Blöcke im Scanner. Kein Beweis vollständiger Erreichbarkeit oder Leckfreiheit.

## Browserprüfung auf 15c40a5
Migrationen, Backup, Transaktionen, Mehrfensterschutz, Module, Live, Wettbewerbe, Grafik und Updates in beiden Engines bestanden. Einschränkung im WebKit-WAV-Ersatzpfad, neutraler MP3-Ersatzpfad bestanden. Details in FCM_TESTBERICHT_4.5.0.md. Ein erster Start des Zeitvergleichs ohne Prüfstandspfad wurde vor der Simulation abgewiesen. Mit separaten Pfaden lief je eine Saison, danach Kontrollpaar aus identischem 4.4.0-Prüfstand.

## Nach Saison 5
58.820 Ligaspiele. Alle fünf Abschlüsse mit 35 Auf- und 35 Abstiegen, kein Team ohne Torwart in der Schlussmessung. Speicher- und Kontrollpaarwerte im Prüfbericht. Exakte Gleichheit der Ergebnisse trotz gleichem RNG nicht belegt. Weiterlauf bis Saison 20 und Prüfung auf nachhaltige Fehlentwicklungen offen.

## Nach Saison 15
15 Übergänge mit 176.460 Ligapartien und 15 Prüfständen. 23.526 Spieler nach Wiederladen, JSON 11,08 MB. Saisonendkader 16–30. Nach dem Wechsel 166 negative Konten inklusive ROW. Aus der Statistik vor dem Übergang 38 native Vereine mit fünf negativen Saisonabschlüssen in Folge, davon 30 anschließend auf Ligaebene 3. Fünf mit zehn negativen Abschlüssen in Folge. Keine pauschale Kassenkorrektur. Auswertung mit summary.py <privates Verzeichnis>. Abschluss erst nach 20 Spielzeiten.

## Abschluss des Prüflaufs
20 von 20 Saisons, gespeicherter Stand 09.07.2046 auch nach der Suchoptimierung in beiden Engines überprüft. Migration 4.2.3 zusätzlich bestanden. Siehe FCM_TESTBERICHT_4.5.0.md und FCM_KONZEPT_5.0.0.md. TEST für Nachprüfung, LIVE gesperrt.
