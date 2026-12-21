# FC MANAGER 27 · 3.3.0 TEST · Spielbetrieb

Der Testkandidat enthält den regulären Spielbetrieb und einen geprüften vollständigen Saisonverlauf. Einige Ansichten und seltene Entscheidungen der Phase 3 sind nur teilweise angebunden oder noch nicht geprüft. Die Veröffentlichungsreife für sämtliche Kriterien ist damit offen.

[Changelog](../../candidates/v3.3.0/README.md) · [Integrationscheckliste](../../candidates/v3.3.0/ZUORDNUNG.md) · [Fortschritt](STATUS.md) · [Browserbilder](screens/) · [ZIP](../../backups/FC_Manager_27_v3.3.0.zip)

## Ausgangsbasis und Abhängigkeiten

Abgeglichen wurden eefdb6db1c51ba96853e35f49ce3002150d46d49, 16fa1007294ad797d5c1eb03c2d691ed96bc1a7f, d5ef12eb974cfb33a15cffadcf38ff695b04af48 und 91237f87bc78733d275a53869bd4da5b0b0f0a34. Die bisherigen Kandidaten, Designreferenzen, Berichte und Backups sind weiterhin verfügbar.

- Der Kandidat rüstet den 3.2.0-Adapter und das freigegebene Design nach. Der Deklarationsauszug bindet startLiveMatchday, advanceBreakWeek, tickLiveMatchday, finalizeLiveMatchday und finishSeasonAndAdvance an. syncGameClock führt die vorhandenen Tagesprozesse für Training, Genesung, Transfers, Jugend, Personal, Finanzen, Sponsoren, Nationalteams, Stadion, Kalender und Nachrichten aus.
- Die alte Navigation und DOM-Renderer werden über Ereignisse und Projektionen angeschlossen. Die privaten Funktionen in match-bridge.js übersetzen den Zustand für match.js. Das umfasst auch die Unterbrechungen durch Wochenplanung, Spielvorbereitung, Interview, Nationalteam-Aufstellung und Trainervertragswahl. Für den normalen Karriereablauf wird der vorhandene nächste Termin verwendet. Die Wochen- oder Spieltagsaktion verarbeitet alle zwischenliegenden Tage im ursprünglichen Kern.
- texts.js ergänzt beim Laden bestehende Tickervarianten, Verletzungsereignisse und Interviewreaktionen. Der erste Vergleich zeigte, dass diese Top-Level-Anweisungen im reinen Deklarationsauszug fehlten. Die Anweisungen werden jetzt in ursprünglicher Reihenfolge ausgeführt. Die bisherigen Audiofunktionen verwenden einen eigenen Zufallspfad. Der Tickertimer, Vorlauf und vorhandene Pausen verwenden dieselbe Match-Engine.
- Die UI fragt den Spielzustand per Projektion ab. Für die Gegneranalyse werden abgeleitete Aufstellungs-Caches nach der Abfrage wiederhergestellt. Der Ticker zeigt klassische Werte, Torschützen und Ereignisse. Zugesetzte Texte werden als Text ausgegeben, strukturierte Spielstatistiken über die bestehenden Formatierer. Es gibt im Live-Ticker kein Spielfeld.
- Vor der Zeitaktion werden anstehende Schreiboperationen abgearbeitet. Während einer laufenden Partie sind manuelles Speichern und Slotwechsel gesperrt. Speichern nach Ergebnisabschluss verwendet den bestehenden Autosave und den bestätigten Slot. Der Match-Kern besitzt seine ursprüngliche Abrechnungs-Sperre. Die neue Schaltfläche ignoriert überlappende Aufrufe und unmittelbare Folgeaktivierungen. Die Kopien verwenden fcm27-test-3300, fcm27-test-3300-packages und fcm-test-3300:.

## Ergebnisse

| Anforderung | Nachweis oder Einschränkung |
|---|---|
| Fortsetzen, Tagesverarbeitung und Vorbereitung | Vier Vorbereitungswochen mit identischen Spieler-, Liga-, Spielplan-, Trainings- und Finanzdaten verglichen. Schnelles dreifaches Tippen verarbeitete eine Woche. Echte Vorbereitung, Gegner und eigene Aufstellung geprüft. |
| Match-Engine, Liveticker und Spieltempo | In beiden Browsern je eine vollständige Begegnung samt Voransprache, Halbzeit, Auswechslung und Mentalitätswechsel mit 2.3.3 verglichen. In Chromium 0:2 und 54 Tickereinträge, in WebKit 3:1 und 38 Einträge. Innerhalb des jeweiligen Browserpaares stimmen Ergebnis, Ereignisse, Karten, Aufstellungszustand, Werte, Spieler, Finanzbuchungen, Berichte und weitere geprüfte Felder überein. Chromium prüfte separat den laufenden Timer mit 4×, Pause und 2×. |
| Halbzeit und Sound | In beiden Browsern nutzte der Test das neutrale importierte Soundpaket. Sound 242 wurde bevorzugt. Der zweite Anpfiff blieb während der Ansprache gesperrt. Ende der Wiedergabe, abgelehnte Wiedergabe und stummgeschalteter Betrieb gaben die Steuerung frei. Der Test verwendete keine Originalaufnahmen oder ein iOS-Gerät. |
| Auswertung und Ergebnisbuchung | Torschützen, klassischer Statistikvergleich und Noten verwenden die archivierten Werte der Originalsimulation. Ein Ergebnis wurde pro Begegnung gebucht. Bericht, Spielplan, Spieler und Finanzwerte blieben nach Neuladen gleich. Während eines Spiels führte Neuladen zum bestätigten Stand vor der Begegnung. |
| Wettbewerbe | 34 Ligaspiele und 22 Cup-Partien in der automatisierten Karriere. Alle 306 Ligabegegnungen verarbeitet, einschließlich der KI-Spiele. DFB-Pokal und europäische Wettbewerbe im Lauf. Pokal-Sondertest mit Seed 3329 und archiviertem 3:4 im Elfmeterschießen nach einem 0:0. Eine vollständige selbst betreute Nationalmannschaftskarriere ist nicht separat abgenommen. |
| Kalender und Saisonwechsel | Kalender nutzt Spiel- und Terminprojektionen. Ein voller Lauf erreichte 2027/28, 12. Juli 2027, Matchday 1. Nach Wiederöffnung waren Datum, Saison, Spielplan, Vereinsanzahl, Spieleranzahl und Budget gleich. Einzelprüfung sämtlicher Terminverlegungen, Vertragsereignisse und Auf-/Abstiegsvarianten steht aus. |
| Spielstandkopien und Regression | 2.3.3-, 3.1.0- und 3.2.0-JSON-Kopien geladen und Kernfelder verglichen. Neu angelegte Karriere, Paketinstallation, Zentrale, Stadion, Zähler, Lesestatus, Export und nicht bearbeiteter 2.3.3-Testslot geprüft. Die Mannschaftsmodule sind beim Wechsel erreichbar. Nicht jede Aktion aus 3.2.0 erneut separat durchgespielt. |
| Gestaltung | Repräsentative Browserfotos mit den Vorgängern verglichen. Chromium und WebKit, 320, 375, 390, 430, 480, 1280 × 720, 1440 × 900 und 1920 × 1080. Sechs reguläre Routen bei jeder Größe ohne dokumentweiten Überlauf. Live-Pause, Statistiken, Aufstellung, Ansprachen und Verlängerung wurden gesondert aufgenommen. Mobile native Audio- und Touchprüfung bleibt offen. |
| ZIP und Testzugang | 28 Dateien, 1.341.083 Bytes. CRC, Dateiliste, Bytes und SHA-256 geprüft. Entpackte Version in Chromium und WebKit nach Abschalten des Testservers gestartet. Persönliche Cloud-Vorschau unter /test-v3300/. |

Der Saisonlauf verwendete Seed 3302, die vorhandenen Co-Trainer-Einstellungen und reale Kernaktionen zur automatischen Aufstellung. Der Lauf bestätigt 670 Vereine, 15.410 Spieler am Ausgangspunkt und 16.336 nach dem Saisonübergang. 12 gespeicherte Zwischenstände protokollieren Tabellen, Buchungen, Kalender, Nachrichtenzahlen und Größen. Die komprimierte Saisonkopie hatte 4.639.641 Zeichen vor und 4.648.219 nach erneutem Laden. Die geprüften Saisonwerte blieben gleich. Eine bytegenaue Vergleichsserie über alle 56 Partien gegen 2.3.3 wurde nicht durchgeführt. Der separate Vergleich umfasst repräsentative Wochen- und Matchzustände.

[Chromium](compare-chromium.json) · [WebKit](compare-webkit.json) · [Timer](clock.json) · [Audio Chromium](audio-chromium.json) · [Audio WebKit](audio-webkit.json) · [Saisonprotokoll](season.json) · [Pokal](knockout.json) · [Basisregression](regression-chromium.json) · [Offline](offline.txt)

## Offene Anbindungen

- Der Matchkern führt Nationalmannschaften, Interviews und Pflichtangebote im Hintergrund. Die neue Wettbewerbsansicht deckt Ligen und Clubpokale ab. Eigene Nationalteamturnieransichten, vollständige Wettbewerbshistorien und sämtliche sonstigen Wettbewerbsunteransichten benötigen zusätzliche Anbindung.
- Die Live-Ansicht bietet Formation und Taktikregler, Auswechslungen und Elfmeterschützenauswahl. Der grafische Live-Editor für eigene Formationen und sämtliche Nebenansichten des alten Live-Moduls wurden nicht vollständig portiert.
- Der Kalender zeigt vorhandene Begegnungen, Ergebnisse, Trainingsvorschau und Agenda. Vollständige Terminplanung und alle Detailansichten sowie der animierte Tagesablauf stehen aus. Die ursprüngliche taggenaue Verarbeitung bleibt im Kern.
- Transfermarkt, Verhandlungen, vollständige Finanz- und Vereinsverwaltung, Sponsoren, Ausbau, Jugend, Scouting und weitere Büro- oder Einstellungsfunktionen bleiben Vorschau.
- Die persönliche Abnahme am iPhone sollte mit einer kopierten Karriere beginnen und die Ansprache mit eigenem Soundpaket sowie Speichern und Wiederaufnahme vor und nach einer Partie prüfen.

## Reproduktion

Vom Repository-Stamm. BASE erwartet den statischen Server mit test-v2303/, test-v3100/, test-v3200/ und test-v3300/. Die vorhandene Playwright-Installation wird über NODE_PATH verwendet. Test-Hooks werden nur im jeweiligen Playwright-Kontext in den Modulauszug eingefügt und sind nicht Bestandteil des ZIPs.

    node reports/v3.3.0/compare.cjs chromium
    node reports/v3.3.0/compare.cjs webkit
    node reports/v3.3.0/audio.cjs chromium
    node reports/v3.3.0/audio.cjs webkit
    node reports/v3.3.0/clock.cjs
    node reports/v3.3.0/knockout.cjs
    node reports/v3.3.0/season.cjs
    node reports/v3.3.0/regression.cjs chromium
    node reports/v3.3.0/legacy-copy.cjs chromium 3.2.0
    node reports/v3.3.0/legacy-copy.cjs chromium 3.1.0
    CANDIDATE=/pfad/zur/entpackten/kopie node reports/v3.3.0/disconnect.cjs

Die Extraktion lässt sich mit node reports/v3.3.0/extract.cjs ausführen, sofern acorn und eslint-scope erreichbar sind. python3 reports/v3.3.0/cache.py erstellt danach die Offline-Prüfliste. Die Auslieferung umfasst einen statischen Ordner ohne Build-Schritt.
