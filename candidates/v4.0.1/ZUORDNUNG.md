# Integration 3.4.0

Aktiv sind die Bereiche der Versionen 3.1.0 und 3.2.0 sowie der in Phase 3 angebundene Spielbetrieb.

| Nr. | Entwurf | Zuordnung in 2.3.3 |
|---|---|---|
| 01b | Managerzentrale B | today, central, Übersicht, Aufgaben, Schnellzugriffe und Layout |
| 02 | Kader | Aktiv · Kader, Profile und persönliche Gespräche. Transferaktionen und Vertragsverhandlungen später. |
| 03 | Taktik | Aktiv · Formation, Standards, Kapitän, Bank, Tribüne, Rollen und Vorlagen. Live-Varianten später. |
| 04 | Training | Aktiv · Wochenplan, Einheiten, Werte, gespeicherter Bericht. Ausführung im regulären Spielablauf später. |
| 05 | Transfermarkt | market, contracts, loans, deals, planning |
| 06 | Spielvorbereitung | Spielvorbereitung und Wochenplanung, Gegnerdaten, Rotation und Vorbereitungseinstellungen |
| 07 | Live-Spiel | Originalticker, Konferenz, klassische Statistikbalken, Spieltempo, Live-Änderungen und Ansprache |
| 08 | Spielauswertung | Archivierte Spiele, Torschützen, Ereignisse und Noten |
| 09 | Wettbewerbe | Ligatabelle, Torschützen, Spieltage sowie nationale und internationale Clubwettbewerbe |
| 10 | Büro | inbox, office, tasks, Presse |
| 11 | Finanzen | finance, Rückblick und Berichte |
| 12 | Sponsoren | sponsors, Angebote und Verträge |
| 13 | Stadion | stadium, 3D-Vorschau, Ausbaustufen |
| 14 | Jugend und Scouting | youth, scout |
| 15 | Kalender | Kalender mit Spiel-, Ergebnis-, Trainings- und Agenda-Terminen |
| 16 | Einstellungen | settings, App und Offline, Audio, Darstellung, Layout, Import/Export |
| 17 | Start | start, Karriereanlage, Länderauswahl, Verein, Spielstandverwaltung |
| 18 | PC | Gleiche Ziele mit eigener Sidebar und mehreren Spalten |

Weitere Routen aus 2.3.3 zur Integration vorgemerkt: search, clubhub, staff, chronicle, life, profile, jobs, titles, natlive, admin. Die [Funktionsinventur von 2.3.3](../../reports/v2.3.3/AUDIT.md) und deren [75 Bildzustände](../../reports/v2.3.3/BILDER.md) bleiben Referenz für Detail- und Sonderzustände. Diese Karte beschreibt die Zuordnung für die spätere Integration, einschließlich der Funktionen, die Phase 1 nur als Zugang oder Beispielzustand zeigt.

Geprüft wurden alle 17 separat beigefügten Dateien. Ein ZIP, Variante 01a und ein verbindlicher Desktop-Entwurf lagen nicht unter den Anhängen. Variante B ist die einzige Zentrale. Die sechs Direktziele folgen der einheitlichen Vorgabe. Das Büro bleibt am Nachrichtenknopf erreichbar.

## 3.4.0

- Live-Taktik nutzt die Aufstellungskomponente und die ursprünglichen Wechselbefehle.
- Nationalteams zeigen Ergebnisse, Tabellen, Turnierbaum, Rangliste und Historie. Nicht geprüfte Spezialabläufe sind im technischen Bericht aufgeführt.
- Der Kalender nutzt Kerndaten für Monats- und Wochensicht, Terminplanung und Pausenbuchungen.
- Vereinsmodule verwenden `clubOps` für Abfragen und Änderungen. `club-callbacks.cjs` übernimmt ursprünglich DOM-gebundene Verhandlungsentscheidungen aus 2.3.3 und ersetzt Formulareingaben durch geprüfte Werte.
- Vereins- und Datenverwaltung teilen das versionierte TEST-Profil. Der Spielkern nutzt vor und nach einem Spiel die bisherige sichere Speichergrenze.

### Restumfang nach diesem Kandidaten

- Nationalteam-Unterbereiche wie verwalteter Nationalkader, manuelle Nominierung, Vertrags- und Karrieredetails sowie seltener Turnier- und Pflichtdialoge müssen noch vollständig geprüft beziehungsweise angebunden werden.
- Seltene Vereins-/Bürodialoge mit eigenständiger Nutzerführung, insbesondere persönliche Karriereberichte und Sonderereignisse, bleiben noch nicht vollständig integriert.
- Weitere Einstellungs-, Design- und Paketverwaltungsoptionen der Referenzversion sind teils weiterhin nur im Bestand 2.3.3 vorhanden.
- Eine persönliche iPhone-Prüfung mit vollständigem Originalsoundpaket steht aus.

## 3.5.0

- Taktik: separater Formationseditor mit Positionszonen aus dem ursprünglichen Kern und einem gespeicherten eigenen Formationsplatz.
- Stadion: drehbare Gesamtansicht auf Grundlage des ursprünglichen Stadionmodells.
- Mannschaft und Vereinsverwaltung: Nationalität aus dem gespeicherten Länderfeld. Responsive Datensätze in schmalen Kacheln.
- Nationalmannschaft: Trainerangebote, Nominierung, Startelf, Taktik und Rücktritt.
- Büro: Trainervertragsgespräch, Kabinen- und Vorstandsentscheidungen. Weitere Spezialdialoge stehen in der Funktionsmatrix.
- Spielstand: bestehende JSON-Kopien über den Import in den isolierten Test-Speicher übernehmen.
