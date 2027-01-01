# Technik 4701
## Kalender
match.js verwendet matchOps.calendar und die vorhandene Wochen-, Pausen-, Spiel- und Terminverwaltung. Monat, Woche und Liste, sechs Filtergruppen, Heute, bis 42 Tage buchbar. Die Übersicht zeigt konkrete Spieltermine, Training im Vorschauhorizont, Camps, Ereignisse, Abschlüsse, ausgewählte Finanz- und Vertragsfristen. Unbekannte Uhrzeit bei Altterminen belegt beide Fenster. Kosten der Agenda erst bei Ausführung, davor kostenfreie Absage. Bestehende Camps haben eigene Kostenregeln. Der Buchungsdialog löst das gewählte Angebot jetzt innerhalb seiner Kategorie auf.
 
peopleFor und slotCheck prüfen benötigte Rollen, Profis, Spiele und Camps. Der Cheftrainer wird bei Training zuerst durch den Co-, dann den Konditionstrainer vertreten. Der Trainingsplan bleibt erhalten. Bei Ausführung erneut prüfen, bei Spielkonflikt Termin mit Nachricht ohne Kosten absagen. Mitarbeiter-Sichtung mit Scout kann parallel stattfinden. Co-Ausfall aus Verein, Mitarbeiter und Datum, Schwelle 10/1000, Speicherung der letzten 16 Meldungen, 40 Texte ohne unmittelbare Wiederholung. Keine Mindestanzahl. Keine neuen Zufallsziehungen in der Spielberechnung.
 
## Bildung
development.js wertet abgeschlossene Belege aus personal.js aus. Altindizes 0/4 Training, 1/2/7 Taktik, 3/6 Führung, 5/8 Management. Je Fach höchstens ein Grundkurs aus Altbelegen. Start, Kosten und Fälligkeiten behalten. Stufen 30/60/90 Tage für 2.500/7.500/20.000 €, 30.000 € pro Pfad. Sprachen 42/84/126 Tage zu 450/900/1.650 €. Privatkonto über wealth. Ein Kurs je Art im Selbststudium, keine tägliche Anwesenheitspflicht. Lizenzen aus Stationsspielen und belegten Stufen nach Abschnitt 10, bei Prüfung einmalige Nachricht und Datum.
 
Trainingseinheiten, Teamtraining, Erholung, Nachwuchs, positive Gespräche und Ansprachen, Interview, Vertrags- und Angebotsscores in kernel.js. Fachwirkung 2/4/6 %, gilt für den Zuwachs, Basis unverändert. Training mit Mitarbeiter bis 10 %. Höchste passende Sprache 1/3/5 %, positive Kommunikation zusammen höchstens 10 %. Individuelle Angaben zuerst, sonst Fußballnation als Näherung, keine Namensableitung. Vereins- und Nationalangebote bis 10 %, Trainer- und private Sponsorenverhandlung bis 6 %. Keine direkten Spielboni.
 
Mitarbeiterkurse über staffEnroll und educationClock am Mitarbeiter mit ID. Vereinsbuchung staff, bis zwei parallel. Co für Teamtraining, Kondition für Erholung, Torwarttrainer für Torhüter, Physio für Reha, Jugend für Nachwuchs, Scout für Dauer, Psychologie für Gespräche, Fanbeauftragter für Fanarbeit. Abgang ohne Rückzahlung, kein Übertrag an Nachfolger. Keine künstliche KI-Kursvergabe. Keine Personalpfade ohne konkreten Effekt.
 
## Bilder und Bedienung
18 Bögen, davon 16 mit 4×3, zwei mit 5×3 Zellen. Auswahl nach Sichtprüfung mit ImageMagick ausgeschnitten und WebP Q83 ohne Hochskalieren. Immobilien nach Typ, weitere Gruppen nach Objektart und fortlaufendem Angebotsmonat. wealth.artwork leitet den Schlüssel reproduzierbar aus dem bestehenden Angebot ab. Nachtrag bei accrue, Fallback in club.js, keine Bilddaten im JSON. Vorschaubilder und Dialoge asynchron, lokale Integritätsliste im Worker. bilder.tsv liefert Auflösung, Größe, Hash. Sichtprüfung ist keine markenrechtliche Garantie. Keine privaten Originalbögen im Repository.
 
Einstellungen nutzen mehrere details-Abschnitte, bestehende Schalter und Profil. routes.js für Schnellaktionen beibehalten. Rotation per Vorschlagsliste, Indexauswahl und Vergleich von Spielstand, Verein, Datum, Formation, Positionen, Bank und aktueller Verfügbarkeit. dev.rotate prüft gemeinsame Belegung und liefert erst dann den neuen Zustand. manualRotation schützt den Spielschlüssel vor delegierter Wochenplanung und Startautomatik. Der bisherige Vorschlagsgenerator erzeugt Entlastungen durch frische Spieler, keine neuen Wechselstrategien.


[Fortsetzung 4701f · separater TEST-Kandidat](final/TECHNIK.md)


[4701g · Nachtrag nach Motivfreigabe, 140 Privatleben-Bilder](bilder/README.md)
