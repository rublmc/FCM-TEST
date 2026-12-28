# Liveticker · Zwischenprüfung 4.3.0

- `conference.cjs` prüft die Wettbewerbsprojektion über deutsche Ligaebenen, eine ausländische Liga, nationalen und internationalen Pokal, Nationalteams und Testspiele. Andere Begegnungslisten bleiben unverändert.
- `live-table.cjs` nutzt die vorhandenen Sortierfunktionen für Ligatabelle, europäische Ligaphase, Nationalteamgruppe und Qualifikation. Die Tests bestätigen Positionswechsel, Ausblendung bei K.-o. und Testspiel, unveränderte Ergebniseingaben und das Auslassen eines bereits verbuchten Ligaspiels.
- `live-browser.cjs` bestand in Chromium und WebKit. Geprüft sind Führung, Gleichstand und Rückstand, unveränderte offizielle Tabelle, getrennte Klappzustände bei Live-Aktualisierung, 320 bis 430 CSS-Pixel sowie 1280 CSS-Pixel, die Anzeige einer gespeicherten Nebenposition, Auswahlabbruch, direkter Wechsel im Spiel und in der Halbzeit sowie das unmittelbare Entfernen des verwendeten Bankplatzes und der entsprechende Tickereintrag.
- Offen bleiben vollständige Browserfälle für sämtliche genannten Wettbewerbe und Auf-/Abstieg, der physische iPhone-Lauf und die gemeinsame Release-Regression nach den Finanzänderungen.

Zusatzlauf in Chromium und WebKit: ausgeschöpftes Wechsellimit sperrt die Bank, schnelles doppeltes Antippen verbucht einen Wechsel, beide Klappzustände bleiben nach Neuladen gesetzt.
