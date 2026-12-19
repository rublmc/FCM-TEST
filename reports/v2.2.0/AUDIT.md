# Technische Bestandsaufnahme von 2.1.0

Live-Commit `1b27d1f6fcaba7a84fd05b313a4354d5a04cc8d4`. Der komplette Laufzeitbaum entspricht dem archivierten Kandidaten 2.1.0. Alle 76 Precache-Hashes und der Service Worker wurden zusätzlich verglichen. [Datei-Inventar](inventory.json)

## Module und Aufrufwege

| Bereich | Geprüfte Abhängigkeiten und Ansatz |
|---|---|
| Start, Karriere, Speicherung | `start.html`, `index.html`, `setup.js`, `engine.js`, `data.js`, `storage.js`, `packages.js`, `zipdata.js`, `fictional.js`. Unterschiedliche IndexedDBs für Spielstände und Pakete. Bestehende Slot-Warteschlange und Backup-Serialisierung weiterverwenden. |
| Oberfläche | Die sieben CSS-Dateien kombinieren Retro-Regeln, Modern Dark Clean und Fresh Edition. Markup wird dynamisch generiert, zusätzlich mit Theme-Tokens und Inline-Stilen. Selektoren für persistente oder dynamisch gesetzte Zustände, Animationen, Safe-Areas und Grafikgeometrie vor Bereinigung erhalten. |
| Navigation und Modulreihenfolge | `navigation.js`, `standard.js`, `menu.js`, `club.js`, `layout.js`, `appearance.js`. Standards sind bereits ein Taktik-Zielanker, besitzen aber einen eigenen Hauptnavigationseintrag. Spieler-Suche und Scouting führen in getrennte Unteransichten desselben Kadersystems. |
| Kader und Personal | `squad.js`, `tactics.js`, `tactical.js`, `skills.js`, `captain.js`, `setpieces.js`, `training.js`, `coach.js`, `staff.js`, `academy.js`. Zehn Bankplätze kommen aus `MAX_BENCH_SIZE`. Spielerprofile nutzen Scout-Sichtbarkeit und Marktwertlogik. |
| Markt und Verträge | `transfers.js`, `negotiation.js`, `loans.js`, Kader-Filter und Scoutaktionen. Die Suchoberfläche muss bestehende Datenfreigaben, Auftrags- und Kostenpfade beibehalten. |
| Live und Bericht | `liveticker_engine.js`, `liveticker_ui.js`, `matchmetrics.js`, `matchplan.js`, `matchreport.js`, `grades.js`, `gameflow.js`. Sticky-Spielstand kann die darunterliegende Halbzeitansicht überdecken. In Halbzeit führen der Pausenknopf und der Halbzeitknopf beide zum selben Fortsetzen. |
| Audio | `package_audio.js`, `sound.js`, `crowd.js`, `settings.js`. Nur maximale Priorität wird zur Zufallsauswahl zugelassen. Vordergrundkanäle teilen sich eine Instanz. Soundzuordnung 242 ist nicht konfigurierbar. V2 Originalpaket im Workspace nicht vorhanden. |
| Kalender und Welt | `calendar.js`, `agenda.js`, `world.js`, `league.js`, `cups.js`, `international.js`, `intl.js`, `intl_data.js`, `natlive.js`, `statistics.js`, `chronicle.js`. Scheduler und Archiv direkt über Produktionsfunktionen testen. Übergänge, Tabellen und Live-Veranstaltungen haben unterschiedliche Einstiegspunkte. |
| Verwaltung | `finance.js`, `sponsors.js`, `stadium.js`, `stadium3d.js`, `motivation.js`, `life.js`, `interview.js`, `trainer.js`, `texts.js`, `utils.js`. Stadionanimator hat einen Schließen-Pfad, benötigt aber genauen Blick auf Seitenwechsel und Dokument-Sichtbarkeit. |
| PWA, Build, Anbieter | `manifest.webmanifest`, `sw.js`, `pwa.js`, App-Icons, lokal gebündeltes Pako. Cachemanifest wird aus endgültigem Laufzeitbaum erzeugt. GitHub-Workflow und bisherige Playwright-Skripte bleiben Ausgangspunkt. |

Es wurden keine unbewiesenen fachlichen Balanceprobleme als Fehler eingestuft. Das ZIP enthält eine ältere, lokal gebündelte Pako-Version. Die Grenzen für Dekomprimierung werden im ZIP-Leser bereits separat geprüft. Der Bibliothekswechsel ist nur sinnvoll, wenn Regressionen für Archiv und Browser geprüft sind.
