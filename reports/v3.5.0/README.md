# Technischer Prüfbericht · FC MANAGER 27 3.5.0 TEST

Basis ist FCM-TEST `dev/v3.4.0`, Commit `e470875a29f5db9fbb30891c1607bda6fd3b03e3`. Der eigenständige Kandidat liegt unter `candidates/v3.5.0`. Dieser Stand ist ein Testkandidat. Die vollständige Restintegration und persönliche Geräteabnahme bleiben offen.

| Prüfung | Ergebnis |
| --- | --- |
| Formation | Chromium und WebKit. Großer Editor, elf Marker, Maus, Live-Kürzel, Rand, Sperre des Torwarts, Speichern, Abbruch und Wiederanlauf. Zusätzlich Chromium-Touch-Emulation mit Messung der Seitenposition. |
| Stadion | Chromium und WebKit. Originale Canvas-Gesamtansicht, unterschiedliche Ausbaustände, Gesten, automatische Drehung, Aufräumen. Stadionausbau im Saisonlauf. |
| Nationalitäten | Gespeichertes Länderfeld, Original-Flaggen und neutraler Platzhalter. England, Wales, Schottland und Nordirland werden als eigene Fußballverbände dargestellt. Anzeige in Kader, Profil, Markt, Verträgen, Scouting, Jugend und Nationalteam. |
| Horizontale Inhaltsbreite | `layout.cjs` misst Dokument, Kacheln, Tabellenzellen und Dialogbereiche bei 320, 375, 390, 430, 480, 1280, 1440 und 1920 Pixeln. 15 Routen plus verfügbare Unterreiter bei 320 px und sechs Ansichten während des Match-Vergleichs. Einzelne Bildschirme wurden visuell mit Browser-Screenshots geprüft. Eine vollständige visuelle Referenzprüfung sämtlicher Zustände wurde nicht durchgeführt. |
| Live-Spiel und Spielkern | Zeitfortschritt über vier Vorbereitungswochen und anschließend identisches Ergebnis, Ereignisse, Wechsel, Statistik, Spielerdaten, Finanzen und Archiv in einem gesetzten Szenario gegenüber 2.3.3. Chromium und WebKit. Kein Spielfeld im Liveticker. |
| Sound | Die tatsächliche private 242 wurde ausschließlich lokal importiert. Zwei Übergänge je Browser bei gleichbleibender Summenverstärkung und höchstens zwei Playern. Beide werden beim Stopp freigegeben. Die abschließende akustische iPhone-Prüfung bleibt offen. |
| Nationalmannschaft und Büro | In Chromium und WebKit Angebotsannahme, Nominierung, Defensivtaktik, Co-Trainer, Trainervertragsdialog und Wiederaufnahme. Kontrolliert vorbereitetes Angebot. Seltene Pflichtdialoge, eigenständige Pressezweige und vollständige Nationaltrainerkarriere offen. |
| Vereinsmanagement | Vertragsverlängerung, Sponsorenabschluss, Stadionbau und Scouting im Fünfjahreslauf. Transferfenstergrenzen, seltene Gegenangebote und Einzelfälle bei Personal und Nachwuchs bleiben technische Detailprüfungen. |
| Langlauf | Fünf Saisonwechsel bis 2031/32, 236 eigene Begegnungen, Speichern und Laden an den Übergängen. [Langzeitbericht](LANGZEIT.md) |
| Spielstände | Import unabhängiger Kopien aus 2.3.3 sowie 3.1.0 bis 3.4.0. Getrennte Datenbanknamen und Fortschreibung des Testspielstands. [Spielstandbericht](SPIELSTAENDE.md) |
| ZIP und Offline | Archivverzeichnis und Dateiinhalte mit dem Kandidaten verglichen. SHA-256 und ZIP-Integrität geprüft. Chromium und WebKit starten aus separat entpackter Kopie nach Abschalten des Servers kalt und öffnen eine Testkarriere. Die installierte iOS-Web-App wurde nicht auf einem physischen Gerät geprüft. |

## Nachweise und Reproduktion

- `editor.txt`, `stadion.txt` und `rest.txt` enthalten die fokussierten Browsertests.
- `layout-*.json`, `phase-a-*.json`, `compare-*.json`, `regression-chromium.json` und `offline.txt` enthalten Testergebnisse.
- `screens/` enthält echte Browser-Aufnahmen von Smartphone- und PC-Ansichten, einschließlich Editor, Stadion, Tabellen, Nationalteam und Spielbetrieb.
- [Funktionsmatrix](FUNKTIONSMATRIX.md), [Soundbericht](SOUND.md) und [Performancebericht](PERFORMANCE.md) enthalten Befunde und offene Prüfungen.
- Die JS-Prüfskripte werden aus dem Repository mit Playwright ausgeführt. `BASE` überschreibt die Standard-URL `http://127.0.0.1:3000/`. Die Routen `test-v3500/` und `test-v2303/` stellen die jeweiligen Kandidaten bereit. `legacy-copy.cjs` nutzt zusätzlich die Routen der zu prüfenden Vorversionen. `disconnect.cjs` startet seinen eigenen Server mit einem optionalen `CANDIDATE`-Pfad.

## Status zur Abnahme

A–D sind in den dokumentierten Browserzuständen technisch geprüft. Für E stehen weitere historische Unteransichten, ältere Datenadministration und Sonderdialoge aus. F weist einen gemessenen Gewinn für die Vertragsprojektion aus. G deckt die dokumentierten Vergleichsszenarien, fünf Spielzeiten und die Versionsimporte ab. Noch offen sind ein durchgehender nationaler Karrierepfad, einige Vereins-Sonderfälle, vollständige visuelle Referenzabnahme, ein Langzeitspeicherprofil und das physische iPhone einschließlich Hörprüfung. Eine technische Freigabe zur Veröffentlichung von 4.0.0 ist damit noch nicht erreicht.
