# Bestandsaufnahme und Funktionszuordnung

Grundlage ist der veröffentlichte 1.59.0-Stand `e0a7c3eca70075fa4171c3551c7c5b741c45d72c`. Die Bestandsaufnahme führt sichtbare Bereiche und erweiterte Funktionen zur vorhandenen Implementierung zurück. Datei `oberflaechen.tsv` erfasst zusätzlich die technischen Einstiegspunkte, sichtbaren Reiter, Dialogelemente und Zuordnungen aus 1.59.0.

| Primärer Platz | Bestehende Funktionen, Unteransichten und Dialoge |
| --- | --- |
| Zentrale → Übersicht | Nächstes Spiel, Fortsetzen, Fitness und Motivation, Tabellenplatz, Kontostand, Schnellzugriffe, Ergebnisform |
| Zentrale → Kalender | Saison- und Wochenkalender, Vorbereitungs- und Winterwochen, Testspiele, Trainingslager, Vereins- und Medientermine, Terminbuchung und Kalenderberichte |
| Zentrale → Aufgaben | Bestehende priorisierte Aufgabenliste mit direkten Aktionen, Saisonabschluss, Vertragsfristen und Erinnerungen |
| Team → Kader | Startelf, Bank, Tribüne, Positionen, Sortierung, Spielerdetails, Verfügbarkeit, Spieleraktionen einschließlich Gesprächen und Transferlisten |
| Team → Aufstellung und Taktik | Aufstellung, Drag & Drop, Formation, eigener Formationsplan, Mentalität, Einsatz, Pressing, Philosophie, Vorlagen, Expertenanweisungen und Rollen |
| Team → Training | Wochenplan, Trainingseinheiten, Spielerkondition und Trainingswerte, Co-Trainer-Modus |
| Team → Standards / Mannschaftsführung | Standardschützen und Kapitän als Direktzugriffe auf dieselbe Taktikansicht. Teamchemie, Einzelgespräche, Mannschaftsansprachen und Kabinenereignisse bleiben kontextbezogen |
| Transfers → Transfermarkt / Spielersuche | Gleiche Transferansicht mit direktem Suchfeld-Einstieg, Filtern, Spielerprofil, Vereinsansicht, Gebot und Transferfenster |
| Transfers → Scouting | Beobachtungen, Aufträge, Scoutingberichte und Transferprofil |
| Transfers → Verhandlungen / Leihen | Gleiche Vorgangsansicht mit Angeboten, Gesprächen, vereinbarten Transfers, Transferliste und Leihblock |
| Transfers → Verträge | Spielerverträge und Verlängerungen |
| Wettbewerb → Spieltag / Spielplan / Tabellen | Spielvorbereitung und Liveticker, Gegneranalyse, Spieltags-Konferenz, Spielplan, Torjäger sowie nationale und internationale Ligatabellen |
| Wettbewerb → National / International | Pokalauswahl, Wettbewerbsphasen, Turnierbaum, Europapokale, Nationalmannschaft, Kader, Rangliste und Turniere |
| Wettbewerb → Statistiken / Spielberichte | Statistikzentrum einschließlich Vergleich, Saisonarchiv und klassischer Ergebnisdaten. Berichte nutzen die bestehende Live-, Kalender- und Archivanzeige |
| Verein → Finanzen | Kontostand, Buchungen, Prognosen, Kredit, Etatführung und Präsidium |
| Verein → Stadion | Stadionansicht, Kapazität, Eintrittspreise, erwartete Auslastung und Ausbau |
| Verein → Sponsoren | Sponsorenangebote, Verträge und Verhandlungen |
| Verein → Personal | Trainerstab, Personalverträge, Co-Trainer, Trainerprofil, Vertragsmarkt, Karriere und Erfolge |
| Verein → Jugendakademie | Sichtung, Akademieentwicklung, U19-Kader, Förderaktionen, Jugendverträge und Jugendliga |
| Verein → Vereinschronik / Vereinsleben | Historie, Erfolge und Rekorde sowie Fans, Events und Vereinsinformationen im bestehenden Vereinsdetail |
| Kopfbereich → Postfach | Nachrichtenfilter, offene Aktionen, Zeitungsartikel, Nationalmannschaftsangebote und Verkaufsverhandlungen |
| Kopfbereich → Funktionssuche | Dieselben primären Ziele und Direktzugriffe |
| Kopfbereich → Einstellungen | Darstellung und Dichte, Layout-Reset, Schnellzugriffe, Spieloptionen, Sound, Spielstände, Import / Export, Daten und PWA |
| Start | Neuer Spielstand, Weltwahl, Land und Verein, Fortsetzen, Spielstandverwaltung und App / Offline |

Bestehende Bestätigungen für destruktive Aktionen, Match-Unterbrechungen, Interviews, Transferdialoge und PWA-Update bleiben funktional erhalten. Direkteinstiege innerhalb einer Ansicht verwenden dieselben Renderer und Zustände.
