# Prüfbericht · FC MANAGER 27 v3.4.0 TEST

**Status**: separat nutzbarer Testkandidat. Vollständige Abnahme bleibt offen. Der technische Zwischencommit für Arbeitspaket A ist `ef85e96`. Entwicklungsbranch `dev/v3.4.0` ausschließlich in `rublmc/FCM-TEST`. Ausgangspunkt ist `dcd4a769e4a619f19e8402a47b74a7431856add7`. Die ursprüngliche Engine für die Vergleichstests stammt aus `91237f87bc78733d275a53869bd4da5b0b0f0a34`.

## Ergebnisse nach Prüfung

| Umfang | Ergebnis und Nachweis |
| --- | --- |
| Sound und Halbzeit | [Zuordnungsmatrix](SOUND.md). Neutraler Audiotest in Chromium und WebKit mit echter Medienwiedergabe, Auflösung der Halbzeitpause bei Audioende, Wiedergabefehler, Stummschaltung und sicherer Wiederaufnahme. Je Browser sechs protokollierte Ereignisauslösungen mit neutralem Testsignal. Lokaler tatsächlicher MP3-Import mit s001 und aktiviertem s247. Im privaten Teilsatz fehlt unter anderem 242. |
| Tabellen, Datum, Nachrichten | Acht Smartphone-/PC-Breiten in beiden Browsern. Kader, Status und Verträge haben einzeilige Zellen und eine eigene scrollbare Fläche. Lange Texte bleiben in Nachrichten umbrechbar. Datumsanzeige geprüft, interner ISO-Wert blieb identisch. |
| Live-Taktik und Pause | Dieselbe grafische Komponente wie in der Aufstellung. Elf Slots, zehn Bankplätze, Bestätigen eines Wechsels ohne Minutenfortschritt und ausdrückliches Fortsetzen geprüft. Die Tickeransicht enthält kein Spielfeld. |
| Simulation | Seed-gestützte Vergleiche mit 2.3.3 in Chromium und WebKit. Vier Vorbereitungswochen, vollständiges Spiel, Ereignisse, Wechsel, Statistik, Tabellen, Spieler, Finanzen und Archiv stimmten innerhalb der jeweiligen Vergleichspaare überein. Die erste Prüfung fand einen zusätzlichen Zufallsaufruf in der Anzeige von Live-Noten. Seit der Korrektur nutzt die Darstellung für vorhandene Noten nur bereits erzeugte Notenwerte. |
| Wettbewerbe und Kalender | Monats- und Wochensicht, Spielplan, Ergebnisse, Qualifikation, Rangliste und Turnierhistorie als Browseransichten geprüft. Planungsaktionen verwenden die originalen Funktionen. Einzelne Nationalteam-Unterbereiche, Trainerwechsel, Turnierzweige und Sonderdialoge sind weiter offen. |
| Transfers und Verträge | Originale Marktfilter, Beobachtungsliste, Transfer-, Vertrags-, Leih- und Bieterfunktionen angebunden. Im Browser wurden ein vom Test gesetztes eingehendes Angebot, sein Abschluss und die Persistenz geprüft. In der Saison wurde ein reguläres Vertragsangebot angenommen. Vollständige End-to-End-Abdeckung für Kauf, Leihwechsel, alle Gegenangebote und alle Fenstergrenzen steht aus. |
| Finanzen und Sponsoren | Originales Ledger, Vorschau, Kredit und Sponsorenverhandlungen. Buchung des Stadionauftrags und des Scoutingauftrags sowie Abschluss eines Hauptsponsors in beiden Browsern. Nicht jedes Kredit-, Kündigungs-, Verlängerungs- und Prämien-Szenario einzeln abgefahren. |
| Stadion, Jugend, Scouting und Personal | Ausbauauftrag, einmalige Abbuchung und Fertigstellung mit 40.500 → 43.500 Plätzen in der Zentrale geprüft. Scoutingauftrag wurde im Saisonlauf nach dem Zeitfortschritt abgeschlossen. Förderpläne, Jugendvertrag, NLZ und Personal sind angebunden, Vertrags-, Entlassungs- und Nachwuchs-Eckfälle sind offen. |
| Nachrichten und Entscheidungen | Transfer-, Spieler- und Nationaltrainer-Nachrichten führen zu den zugehörigen Aktionen. Nicht verknüpfte Spezialaktionen und weitere Büroberichte bleiben in der Integrationsliste. |
| Saison | 53 verarbeitete Begegnungen, darunter Pokal und Nachholspiel. Alle 306 Ligabegegnungen verarbeitet, Saisonwechsel auf 2027/28, Wiederaufnahme mit gleichem Kontostand und Spieltag. Stadionauftrag, Sponsor, Vertragsangebot und abgeschlossener Scoutingauftrag im selben Lauf. Siehe `season.json`. |
| Speicherung | Import einer 2.3.3-Kopie sowie Export/Import aus 3.1.0, 3.2.0 und 3.3.0 mit Vergleichen spielrelevanter Daten. Fehlerhaftes JSON wurde abgewiesen. Änderungen der Vereinsmodule wurden gespeichert und nach erneutem Start geladen. TEST nutzt eigenen IndexedDB-Namensraum. |
| Design | Screenshots aus beiden Browsern unter `screens/`. Visuelle Stichproben auf Desktop und Smartphone geprüft. Neue Datenansichten nutzen die bisherigen Komponenten. Das Spielfeld wurde ausschließlich zur Aufstellungsansicht im Live-Spiel ergänzt. Ein vollständiger visueller Vorher-Nachher-Vergleich aller seltenen Zustände und ein physischer iPhone-Test bleiben offen. |
| ZIP und PWA | `backups/FC_Manager_27_v3.4.0.zip` mit HTML, JS, CSS, PWA-Dateien und allen Programmassets. SHA-256 im gleichnamigen Begleitfile. CRC, Dateiliste und Bytes der entpackten Kopie geprüft. Offline-Nachweis unter `offline.txt`. |

## Ausführung

Vom Repository-Stamm. Die bestehenden Playwright- und Audit-Abhängigkeiten können verwendet werden. `BASE` verweist auf den Testserver mit den Routen `test-v2303/`, `test-v3100/`, `test-v3200/`, `test-v3300/` und `test-v3400/`. Testadapter werden im jeweiligen Browserkontext ergänzt und gehören nicht in die auslieferbare Version.

- `node reports/v3.4.0/compare.cjs chromium` oder `webkit`
- `node reports/v3.4.0/phase-a.cjs chromium` oder `webkit`
- `node reports/v3.4.0/audio.cjs chromium` oder `webkit`
- `node reports/v3.4.0/audio-routing.cjs chromium` oder `webkit`
- `node reports/v3.4.0/club-test.cjs chromium` oder `webkit`
- `node reports/v3.4.0/season.cjs`
- `node reports/v3.4.0/legacy-copy.cjs chromium 3.3.0` und entsprechend für 3.1.0 und 3.2.0
- `python3 reports/v3.4.0/backup.py` und `CANDIDATE=<entpacktes-Verzeichnis> node reports/v3.4.0/disconnect.cjs`

## Persönliche Abnahme

In der Testvorschau auf dem iPhone eine neue TEST-Karriere öffnen oder eine Sicherungskopie importieren. Soundpaket getrennt importieren. Ein Heim- und ein Auswärtsspiel starten und Anpfiff, Hintergrundschleife, Ereignisse, Halbzeitsprecher und Abpfiff mit aktiviertem Ton prüfen. Während der Partie die Aufstellungen öffnen, Matchuhr und zehn Bankplätze prüfen, einen Wechsel bestätigen und die Partie im Ticker gezielt fortsetzen. Die vollständige Originalsound- und Geräteprüfung bleibt offen. Version 3.5.0 erst nach Rückmeldung und Freigabe beginnen.
