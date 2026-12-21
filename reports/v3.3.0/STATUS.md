# Fortschritt 3.3.0

- Ausgangscommits auf GitHub geprüft. Separater Kandidat und Namensraum 3300.
- Kernpfade für Wochen- und Saisonablauf, Ligaspiel, Pokal, Freundschaft und Nationalteam per Deklarationsgraph übernommen. DOM-Einstiege durch Ereignisse ersetzt. Der Trainerwechsel bei Entlassung ist noch eine ausdrückliche Haltestelle.
- Spielvorbereitung, Interview, Live-Ereignisse, Taktik, Wechsel, Ansprachen, klassische Auswertung, Wettbewerb und Kalender angeschlossen. Syntax geprüft. Laufzeittests und Simulationsvergleich stehen an.
- Risiken sind die Reihenfolge der Live-Autosaves, notwendige Pflichtentscheidungen und Gleichheit der Zustände nach der Spielbuchung. Nächster Schritt ist der Browserlauf gegen 2.3.3, danach eine Saison mit demselben Kern.

- Aus Text-Erweiterungen werden neben den Deklarationen auch die ursprünglichen Initialisierungen ausgewertet. Das behebt die im ersten Vergleich gemessene Abweichung bei Tickertexten und Eckballzahl.
- Trainerbörse als Pflichtentscheidung über den bestehenden Vertragspfad ergänzt. Laufende Partien sind vom Schreibpfad ausgenommen. Entlassung, Nationalteam und Live-Ausnahmefälle getrennt bewerten.
- Browser- und Saisonlauf sowie Tests von Sound 242 und Halbzeit-Audiopause laufen auf dem neuen Auszug. Fortschritt und Datendateien stehen im Testverzeichnis.
- Saisonlauf abgeschlossen. 34 Ligaspiele plus 22 Cup-Partien und Wechsel zu 2027/28. Kontrollierter Pokaltest mit Verlängerung und Elfmetern archiviert. Chromiums Vergleichslauf und Basisregression bestanden. Im nächsten Schritt die restlichen Browserläufe und das ZIP prüfen.
- Browservergleich, Audio, Pokal, Speicherkopien und Saisonprotokoll ausgewertet. ZIP und Offline-Kaltstart aus separatem Verzeichnis geprüft. Implementierungsstand 1c77d32. Detaillierte Restliste im Abschlussbericht, bis zur Abnahme nur dieser Teststand.
