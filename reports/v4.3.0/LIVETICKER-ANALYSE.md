# Liveticker · Bestandsaufnahme M1–M8

Version 4.2.3 legt Live-Begegnungen nach Wettbewerb in `liveMatchState.leaguesMatches` ab. Der Projektor `currentLive` verwirft diese Zuordnung durch `Object.values(...).flat()` und begrenzt das Ergebnis auf 40 Begegnungen. Die Simulation selbst verarbeitet alle benötigten Gruppen. M1 ist darum auf Ebene der Anzeige zu behandeln. Pokalrunde, Nachholspiel und Nationalteam besitzen bereits getrennte Kontexte. Die Nationalspielgruppe enthält je nach Termin weitere Paarungen und braucht zusätzlich die passende Wettbewerbszuordnung aus dem Termin.

Für M6 existieren mit `computeLeagueStandings(leagueId, extraMatches)` und `computeEuroTable(comp, liveMatches)` bereits ergänzbare Tabellenberechnungen. Im Nationalteam verwendet `natGroupTable(teams, matches, rule)` die bestehende Regel für direkte Vergleiche. Vor dem Anpfiff erfasste Platzierungen sind die Referenz. Laufende Ergebnisse müssen als Kopien einfließen. Bereits verbuchte Partien dürfen im Live-Zuschlag nicht erneut auftauchen. `getConfScore` und `getConfCurrentMinute` liefern die vorhandene zeitabhängige Sicht auf sofort simulierte Begegnungen.

M2/M3 verwenden die gemeinsame Spielfeldkomponente `pitch` aus `team.js`. Die normale Aufstellung speichert eine Auswahl als Paar aus Bereich und Slot. In der Live-Ansicht wird die Auswahl bisher auf zwei Variablen sowie Dropdowns verteilt. Bei zwei zueinander passenden Slots kann die vorhandene Wechselaktion `liveSub` übernommen werden. Spieler-IDs und aktuelle Slotbelegung müssen beim Ausführen noch zur Auswahl passen. Ein bereits ausgewechselter Spieler bleibt gesperrt. Formation, Positionsdaten und die ursprüngliche Simulation sind davon getrennt.

M7 kann die vorhandenen lokalen Einstellungen nutzen. Der Renderpfad muss den Klappzustand bei Live-Aktualisierungen erhalten. Für M8 sind getrennte Testfälle für Liga, Europaliga, Nationalteamgruppe, K.-o., Nachholspiel und Freundschaftsspiel nötig. Für die Livetabelle muss das unveränderte offizielle Ergebnis vor, während und nach der reinen Anzeige belegt werden.

Stand: Quellprüfung. Umsetzung und Browserabnahme stehen aus.
