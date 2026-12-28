# Liveticker · Zwischenprüfung 4.3.0

- `conference.cjs` prüft die Wettbewerbsprojektion über deutsche Ligaebenen, eine ausländische Liga, nationalen und internationalen Pokal, Nationalteams und Testspiele. Andere Begegnungslisten bleiben unverändert.
- `live-table.cjs` nutzt die vorhandenen Sortierfunktionen für Ligatabelle, europäische Ligaphase, Nationalteamgruppe und Qualifikation. Die Tests bestätigen Positionswechsel, Ausblendung bei K.-o. und Testspiel, unveränderte Ergebniseingaben und das Auslassen eines bereits verbuchten Ligaspiels.
- `live-browser.cjs` bestand in Chromium und WebKit. Geprüft sind Führung, Gleichstand und Rückstand, unveränderte offizielle Tabelle, getrennte Klappzustände bei Live-Aktualisierung, 320 bis 430 CSS-Pixel sowie 1280 CSS-Pixel, die Anzeige einer gespeicherten Nebenposition, Auswahlabbruch, direkter Wechsel im Spiel und in der Halbzeit sowie das unmittelbare Entfernen des verwendeten Bankplatzes und der entsprechende Tickereintrag.
- Offen bleiben vollständige Browserfälle für sämtliche genannten Wettbewerbe und Auf-/Abstieg, der physische iPhone-Lauf und die gemeinsame Release-Regression nach den Finanzänderungen.

Zusatzlauf in Chromium und WebKit: ausgeschöpftes Wechsellimit sperrt die Bank, schnelles doppeltes Antippen verbucht einen Wechsel, beide Klappzustände bleiben nach Neuladen gesetzt.

## Wettbewerbspfade auf Kandidat 546be26

`competition-browser.cjs` lief mit einer fiktiven Karriere in Chromium und WebKit bei 390 × 844 und 1280 × 800. Die Startbedingungen werden gezielt vorbereitet. Der Spielstart läuft über die vorhandene Fortschrittsaktion. Die Tests prüfen, dass Konferenzpaarungen aus der jeweiligen Wettbewerbs-ID stammen, die passende Livetabelle sichtbar ist und Öffnen und Schließen der Abschnitte die gespeicherten Spielresultate und offiziellen Tabellen nicht verändert.

| Wettbewerb | Livetabelle | Zusätzliche Konferenzspiele |
| --- | --- | --- |
| Erste deutsche Liga | Ja | 8 |
| Zweite deutsche Liga | Ja | 8 |
| Englische Liga | Ja | 9 |
| Nachholspiel | Ja | 0 |
| Nationaler Vereinspokal | Nein | 31 |
| Europäische Ligaphase | Ja | 17 |
| Europäische K.-o.-Runde | Nein | 8 |
| Vereinsfreundschaftsspiel | Nein | 0 |
| Nationalteam-Qualifikation | Ja | 0 |
| Nationalteam-Freundschaftsspiel | Nein | 0 |
| Nationalteam-Turniergruppe | Ja | 11 |
| Nationalteam-K.-o.-Runde | Nein | 7 |

Null zusätzliche Spiele sind in diesen vorhandenen Einzelspielpfaden erwartungsgemäß. Bei der Qualifikation sind die übrigen Paarungen im Spielablauf bereits simuliert. Die Fälle für Europa-K.-o. und Nationalteam-K.-o. verwenden vorbereitete Rundenstände. Sie sind keine vollständigen bis dorthin durchgespielten Karrieren. Auf- und Abstieg mit Saisonabschluss wurden ergänzend im wiederverwendeten Browserfall `stability.cjs season-boundary` in beiden Browsern bestätigt. Die persönliche iPhone-Prüfung steht aus.
