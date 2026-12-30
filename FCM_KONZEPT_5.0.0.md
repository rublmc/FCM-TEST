# Optionale Mehrspielerpartie · Untersuchung für 5.0.0

## Bestand und Grenze
Die Ansichten in team.js, match.js, club.js und office.js verwenden u. a. core, team, matchOps und clubOps aus kernel.js. GameState ist für eine lokale Karriere zuständig. Der Kernel mischt Zustandsänderungen, Anzeigeereignisse, Zeitgeber, Dialoge und Zufall. Eine reine Weiterleitung der UI-Ereignisse an alle Teilnehmer wäre fehleranfällig. Insbesondere activeClubId, Nationaltrainerkontext, offene Angebote und Ansprachezustände sind heute auf einen lokalen Manager ausgerichtet.

## Geteilte Welt
Für eine spätere Online-Partie einen autoritativen Prozess je Welt mit transaktionalem Speicher vorsehen. Vereine, Spieler, Spielplan, Tabellen, Transfers, Verträge und Buchungen sind gemeinsame Daten. Aufstellung und Aufträge nach Manager und Verein berechtigen. Private Post, Sichtungswissen, Einstellungen und noch verdeckte Angebote getrennt projizieren. IDs innerhalb der Welt stabil halten und beim Import auf Eindeutigkeit einschließlich ROW, Nachwuchs und Vereinswechsel prüfen. Medien und lokale Zugangsdaten nie in die gemeinsame Welt aufnehmen.

Jeder Befehl enthält Welt-ID, Aktions-ID, erwarteten Stand und betroffene Objekt-IDs. Anmeldung, Rollenprüfung und serverseitige Validierung vor Ausführung. Verarbeitete Aktions-IDs mit Ergebnis sichern. Bei Wiederverbindung ab bestätigter Revision Änderungen nachladen oder letzten geprüften Snapshot plus Folgeereignisse übernehmen. Keine lokalen JSON-Dateien per Zeitstempel zusammenführen. Spielversion und Datenbank-Prüfsumme je Welt fixieren.

## Konflikte und Zeit
Zwei Angebote für denselben Spieler dürfen konkurrieren. Vor endgültigem Abschluss Spielervertrag, Eigentümer, Budget und Gehaltsreserve atomar erneut prüfen. Nur der erste gültige Abschluss darf Spieler und Gegenbuchungen ändern. Weitere Anfragen erhalten den aktualisierten Stand. Bei Abbruch keine Teilbuchungen.

Zeitfortschritt erst nach Bereitschaft aller Manager oder vorher vereinbarter Frist. Aufstellungen sperren, Spieltag mit reproduzierbarer Zufallsfolge einmal berechnen, Live-Eingriffe an definierte Spielabschnitte binden. Abschluss einschließlich Prämien, Tabellen und Folgeplan als gemeinsame Revision sichern. Bei Ausfall vom letzten konsistenten Zwischenstand fortsetzen. Fristen, Vertretung und Umgang mit Abbrüchen vor Umsetzung mit Michi klären.

## Einzelspieler und Nachweis
Lokaler Modus bleibt ohne Login, Netz oder Server lauffähig. Online-Welten separat speichern. Keine automatische Übertragung bestehender Karrieren. Vor einer Umsetzung zwei konkurrierende Transfers, Doppelklick, Abbruch beim Saisonwechsel, Neustart, verspätete Eingaben und unzulässigen Fremdzugriff als Tests spezifizieren. Keine Dienste eingerichtet und keine Multiplayer-Logik implementiert.
