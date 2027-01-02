# Vereinsalltag und Trikots · Build 41000

## Terminregeln
Die 19 bisherigen Definitionen stehen in kernel.js unter AGENDA_TYPES. Die 18 neuen Einträge in club-life.js nennen pro Zeile ID, Bezeichnung, Ressourcen, Euro je Person, Tagesabstand, Text und Wirkung. catalog.js prüft alle 37 über den Buchungsweg. Die drei bestehenden Zeitfenster und die alten IDs bleiben erhalten. Ganztägig prüft dieselben Ressourcen dreimal. Das mehrtägige Lager bleibt beim bestehenden Planer.

Die Buchung speichert Spieler-ID, Slot, Verein, Saison, individuellen Terminpreis und eine eindeutige ID. Verschieben prüft ohne die eigene ID. Storno ist bis zur Durchführung kostenfrei. Offene Beträge mindern den verfügbaren Buchungsspielraum. Beim Durchlauf markiert processAgenda fällige Einträge, prüft aktuelle Konflikte und Budget erneut und bucht einmalig in Jugend oder Betrieb. Alte Termine ohne Preis verwenden den vorherigen Katalog. Verlegte Spiele haben Vorrang. Alternativen sind über die Terminsuche erreichbar. Ungelöste Konflikte führen bei Fälligkeit zur Absage ohne Belastung.

Cheftrainer, Mannschaft, individuelle Spieler, Fachpersonal, Medien, Veranstaltungsort und Nachwuchs haben eigene Belegungen. Ein verfügbarer Co-Trainer kann vertreten, bei Kondition, Frische oder Spritzigkeit auch der Fitnesstrainer und bei Torwarttraining der Torwarttrainer. Scout und Physio können parallel arbeiten. Einzeltermine nehmen den Spieler nur in der betroffenen Einheit heraus. Öffentliche Einheiten setzen geeignetes Training voraus. Vertrauliche Taktik, Standards, Pressing, Spielverhalten und Regeneration sind ausgeschlossen. Die Prüfung kontrolliert vorhandene Spiele, Abstellungen, Jugendtermine, Lager und Präsenztermine. Für Reisen ohne eigene Kalenderdaten entstehen keine erfundenen Uhrzeiten.

Neue Kosten ergeben sich aus Satz × Umfang × Größenfaktor, auf 10 € gerundet. Der Faktor ist die Wurzel aus Stadionkapazität geteilt durch 15.000, begrenzt auf 0,6 bis 3. Team und integrierte Termine zählen Kadergröße plus eins. Sonst zählen Rollen plus ausgewähltem Spieler. Es gelten zusätzlich sieben Tage zwischen verwandten Aktionen der Gruppen in club-life.js. Eröffnung bis sieben Tage, Präsentation bis 21 Tage nach dem ersten Ligatermin. Je ein Saisonfoto, eine Eröffnung und Präsentation pro Saison. Die bestehenden Weihnachts- und Abschlussregeln sowie die Sperren zwischen saisonalen und regulären Fanaktionen bleiben aktiv.

|Neue Aktion|Satz €|Abstand Tage|Wirkung|
|---|---:|---:|---|
|Einzelgespräch|0|7|Motivation +2|
|Grillen|70|21|Motivation +1|
|Ausflug|340|42|Motivation +3|
|Videoanalyse|22|14|Taktik +1, maximal 100|
|Gemeinsames Jugendtraining|25|21|Motivation U21 inkl. 21 +1|
|Eröffnung|750|42|Fans +3, Nachfrage|
|Führung|45|21|Fans +1|
|Schulklasse|180|21|Fans +1, Teilnehmerbeliebtheit|
|Pressekonferenz|200|14|Presse +2|
|Spielerinterview|180|14|Presse +1, Teilnehmerbeliebtheit|
|Sponsor-Fotoshooting|400|28|14 Tage +0,01 Verhandlungsbewertung|
|Mannschaftsfoto|35|42|Presse +1|
|Präsentation|600|42|Fans +2, Nachfrage|
|Jugendbeobachtung|80|14|Bericht über bis zu drei Talente|
|Mitglieder|950|42|Präsidium +1|
|Krankenhaus|210|28|Fans +1, Teilnehmerbeliebtheit|
|Soziale Einrichtung|230|28|Presse +1, Teilnehmerbeliebtheit|
|Wohltätigkeit|310|42|Fans +2, Teilnehmerbeliebtheit, keine Privatspende|

## Farben, Sponsoren und Spieltag
Unter Sponsoren → Trikots und Finanzen → Merchandising liegen zwei registrierte Unterseiten. Die sechs persönlichen Schnellaktionen bleiben unangetastet. kit-view.js zeichnet die Kleidung mit CSS und dem Wappenbaustein. clubs[id].outfits speichert vier geprüfte Hexfarben, Muster und Kragen je Variante, gegebenenfalls den vorgemerkten Satz, die Spielauswahl und Saisonwerte. Fehlende Daten ergeben Vereinsfarben ohne Gutschrift. Die nächste Saison aktiviert die Vormerkung oder übernimmt das bestehende Design. KI-Vereine verwenden dieselben Vereinsfarben. Das bestehende Hauptsponsorfeld liefert Namen, keine separate Sponsorenlogodatei. Vertragsbeginn und Ende begrenzen den Aufdruck. Eine zukünftige renewal ersetzt den aktuellen Vertrag erst über die vorhandene Aktivierung. Ohne Vertrag oder bei Nationalteams bleibt die Brust frei.

Die Paarwahl prüft neun Kombinationen. RGB-Abstand des Oberteils mindestens 145, der Hosen und Stutzen jeweils mindestens 70. Bei zwei Mustern dürfen die Farben nicht annähernd vertauscht sein (beide Abstände unter 85). Bei geeigneten Paaren wird Heim gegen Auswärts bevorzugt, dann der Abstand des Oberteils plus ein Viertel des kleineren Beinabstands. Ohne passende Variante erscheint ein Hinweis. Die Wahl ist an Teams und Datum gebunden. Der Spielplan speichert beide Indizes als 3 × Heimindex + Gastindex. Der Vereinsbericht hält zusätzlich Design und Sponsor fest. Vorschau und Umgestaltung erzeugen keinen Einsatz. Nationalspiele nutzen den separaten temporären Spielkontext.

## Verkauf
Das Spiel bucht weiterhin den bestehenden Nettoanteil am Ligaspieltag. Grundlage sind 12 Mio., 2,5 Mio. oder 800 Tsd. € je nach Liga, multipliziert mit (Kaderschnitt / 7) hoch sechs, Fan- und Pressefaktor, bestehendem Ausrüsteranteil von 0 bis 30 % und Vereinskalibrierung, geteilt durch die Anzahl der Spieltage. Der Finanzschlüssel schützt vor Doppelzahlung. Andere Einnahmen aus Fanveranstaltungen bleiben separat. Die KI behält ihre aggregierte Einnahmenrechnung. Es gibt keine zweite Finanzbuchung.

kits.settle verteilt den seit der letzten Erfassung verfügbaren Nettobetrag auf vollständige Siebentagesblöcke, am Abschluss auch auf die Resttage. Der Wochenabschluss bestimmt den Monat. Ohne realisierten Erlös keine Stücke. Die Stückzahl ist der abgerundete Betrag × Nachfrage / 48, mindestens eins bei positivem Betrag. 23 € kalkulatorische Herstellung je Stück. Der modellierte Bruttoumsatz ist Netto plus Herstellung. Das ergibt variable Durchschnittspreise. Es gibt keinen zusätzlichen Aufwandsposten im Vereinsbuch. Noch offene Beträge erscheinen gesondert. Frühere Spielstände starten ohne erfundene Verkaufszahlen.

Nachfrage beginnt bei 1. Neue Nationalspieler ab 10 Einsätzen bringen jeweils 0,01 bis zusammen 0,04. Form zwischen −4 und +4 wirkt mit 0,012 je Punkt. Erste sechs Wochen +0,06, Dezember +0,09, mittlere Beliebtheit × 0,001 bis 0,08. Präsentation 0,10, Fanaktionen und Eröffnung 0,06, Pokal 0,035. Nur der höchste laufende Impuls gilt, wöchentlich halbiert. Form klingt je Woche um 10 % ab. Das Designgewicht verwendet einen deterministischen Hash von Verein, Saison, Typ und Gestaltung sowie einen Vierwochenwert. Grundgewicht 0,6 + 0,9 × Hashwert + 0,35 × Periodenwert. Tatsächlicher Einsatz erhöht das Gewicht um 5 % je Einsatz bis 18 %, der Zähler sinkt wöchentlich auf 60 %. Kumulativ gerundete Grenzen sichern exakte Summen.

Beliebtheit 0–100 aus Basis 30, je Vereinsjahr 3 bis 15, Kapitän 7, Jugendprodukt 6, Länderspiele geteilt durch drei bis 12, Tore mal zwei plus Zu-null-Spiele bis 12, temporärer Form −25 bis +35. Bei Einsatz verändert (3,5 − Note) × 0,8 die Form um maximal +2 oder −1,5, passende persönliche Auftritte um +1. Wöchentlich verbleiben 94 %. Namenloser Anteil mindestens 20 %, sonst 52 % minus 0,4 Prozentpunkte je Beliebtheitspunkt des Teams. Die übrigen Stücke verteilen sich nach 1 + Beliebtheit² × deterministischem Faktor von 0,75 bis 1,25. Spielerabgänge bleiben im Archiv. Saisonwerte behalten bis zu 20 Abschlüsse, Wochen nur in der aktuellen Saison. Aus den gespeicherten Werten entstehen keine Stärke- oder Ergebnisboni.
