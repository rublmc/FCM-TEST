# Tatsächlich durchgeführte Prüfungen

| Prüfung | Umfang |
|---|---|
| Syntax und Paket | Node-Syntax aller Spielmodule, Manifest-Dateiliste, CRC, Asset-Versionen, SHA-256 und ZIP-Inhalt |
| Darstellung | Chromium und WebKit, 320, 375, 390, 402, 430, 768, 1024 und 1440 px, heller und dunkler Modus. Je 188 automatisierte Ansichtsaufrufe und Zusatzprüfungen für Live, Halbzeit, Standards, Scouting und 3D-Stadion |
| Kontrast | Normale, sekundäre, aktive und gesperrte Kernzustände aus dem Token-System nach WCAG gerechnet. Automatisierte Kontrolle gilt für diese Farbpaarungen, nicht für jede dynamisch gerenderte Farbe |
| Live | Klassische Statistik, 10 Bankplätze, 5 reguläre Wechsel, Spieltag bis zum Abpfiff, ein Anpfiffknopf in der Halbzeit und Spielstandkarte ohne Überlagerung |
| Audio | Native Wiedergabe neutraler WAVs, Ende, Überspringen, ausgeschaltet, Unterbrechung und blockiertes Audio. Heim-/Auswärts- und Vereinsfilter, bevorzugte Nummer 242, lokale Änderung, gewichteter Beutel, Crossfade und Beenden beider Schleifeninstanzen |
| Daten | Drei Pakettypen, Rundreise, falsche ZIP-/JSON-Datei, fehlende Referenz, doppelte IDs, falsche Version, Pfade, simulierte Quota-Verletzung und lokale Persistenz |
| Manuelles Backup | Ein JSON-Download in Chromium und WebKit. Aus dem Download importierter Spielstand bytegleich |
| Update | Update von realer 2.1.0-Testkarriere auf 2.2.0, drei alte Pakete und separates migriertes Wappen. Zweiter Cache-Wechsel und Chromium-Offline-Neustart |
| Langzeit | 5 × 10 vollständige Saisons mit Produktions-Spieltag und Saisonabschluss, 588.200 Liga-Begegnungen, stabile Club-/ID-Konsistenz |
| Performance | Vergleich auf demselben Chromium-Host. Einzelne Start-/Lademessungen und Median synchroner Wiederholungen, ohne Browser-Paint-Zeit; die Resultate sind indikativ |

- [Ansichten Chromium](surfaces-chromium.json) und [WebKit](surfaces-webkit.json)
- [Audioprüfung Chromium](audio-chromium.json) und [WebKit](audio-webkit.json)
- [Paketprüfung Chromium](packages-chromium.json) und [WebKit](packages-webkit.json)
- [Kontrastwerte](contrast.json), [PWA-Migration](migration.json) und [fiktiver Spieltag](fictional-match.json)

Der zusätzliche Test mit abgeschaltetem HTTP-Server bestätigte in Chromium und WebKit den Offline-Neustart mit drei Paketen sowie WAV- und MP3-Wiedergabe aus IndexedDB. Die Playwright-Umschaltung selbst bleibt in Linux-WebKit unbeständig. Physische iPhone-Prüfung und Wiedergabe privater Originalaufnahmen bleiben offen. Die UI-Läufe prüfen Hauptziele und ausgewählte Aktionen. Seltene Kombinationen und Einzelereignisse wurden nicht pauschal als geprüft gewertet.

[Offline-Audio in Chromium](offline-chromium.json) · [Offline-Audio in WebKit](offline-webkit.json) · [Reproduktion](repro/) · [GitHub-CI](https://github.com/rublmc/FCM-TEST/actions/runs/50461246661)
