# Kalender 4903

[Woche](screens/woche.png) · [Abendbuchung](screens/abend.png)

Die bisherige Agenda bleibt die einzige Quelle. development.js definiert am 08–12, pm 12–18 und ev 18–22 Uhr. Der rechte Rand gehört zum Folgezeitraum. Vorhandene am/pm-Einträge bleiben unverändert. Ohne Zeitfenster bleibt eine Buchung bei der Belegungsprüfung ganztägig. Keine fiktiven Anstoßzeiten. Infoeinträge belegen keinen Termin.

kernel.js übernimmt kickoffTime aus Liga, Nachholspiel und Pokal sowie gegebenenfalls aus dem Testspiel. gameTime rechnet mit einem Planungsblock von 120 Minuten, im Pokal 150 Minuten einschließlich Reserve. Das ist eine Belegungsannahme ohne Auswirkung auf Spielminuten. 16 Uhr Liga endet genau um 18 Uhr, 17 Uhr belegt Nachmittag und Abend. Überschneidungen werden auf die drei angebotenen Fenster beschränkt. Neu angelegte Berichte übernehmen vorhandene Zeiten. Historische Berichte bleiben unverändert.

Der neutrale Spielplan enthält vielfach keine Uhrzeit. Dann bleiben Cheftrainer und Profis vorsorglich am Spieltag gebunden. Nationaltrainerpflichten ohne Uhrzeit sowie ganztägige Pausenveranstaltungen und Trainingslager bleiben entsprechend gesperrt. Heim- und Auswärtsspiele nutzen dieselbe Zeitregel, es gibt keine zusätzlichen modellierten Reisestunden. Der Kalender erzeugt keine neuen Abendspiele.

match.js verwendet dieselbe Liste für Woche, Tagesdialog und Verschiebung. Belegt bedeutet prüfen, da etwa ein Scout unabhängig arbeiten kann. Vorschläge suchen das gewünschte Fenster zuerst und danach Alternativen. Auch die automatische Fanplanung kann abends buchen. Training behält zwei Einheiten, keinen dritten Trainingsreiz. Beim Training prüft slotCheck Vertretung durch Co- oder Fitnesstrainer. Dieselbe Pflichtperson darf nicht doppelt gebucht sein. Bei Ausführung erneut prüfen. Konflikt führt bei der Agenda zur kostenfreien Absage, bei Kurspräsenz zur Verschiebung ohne erneute Gebühr. Selbststudium bleibt flexibel. Keine Änderungen an der KI-Simulation oder den Geldregeln.

## Internationale Grenzen

[4.9.2 Saisonprofile](../v4.9.2/SAISONPROFILE.md) weiterhin gültig. Keine eigenen Kalender pro KI-Klub. Unabhängige Länderabschlüsse, das längere Übergangshalbjahr und Folgen für Verträge und Finanzbuchungen bleiben fachlich zu entscheiden. Keine Änderungen an Saisonprofilen, Transfers, bereits festgelegten Ergebnissen oder Wettbewerbsformaten.
