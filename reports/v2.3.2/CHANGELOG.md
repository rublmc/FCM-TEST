# Änderungen gegenüber 2.3.1

- Aufbau von Start, Kopfbereich, Zentrale, Navigation, Mannschaft, Suche, Verhandlungen, Trainingsplan und Einstellungen erneuert. Gemeinsame Komponenten für Tabellen, Karten, Meldungen, leere Listen und Dialoge eingesetzt.
- Steuerung direkt unter dem Spielstand. Separate Druckanzeige und Torschützen. Mehr Raum für den Ticker. Neue Live-Aufstellung und kompakte Bank mit Platz, Nummer, Name, Position, Stärke und Fitness. Bestehende Handlungen und Grenzen gelten weiter.
- Beide Farbmodi und Kompaktansicht bleiben erreichbar. Die nummerierten Trikots verwenden die vorhandene Farb- und Nummernlogik. Keine Porträts und keine Anzeige des Chancenmodells.
- Drei CSS-Dateien in `classic.css` zusammengeführt. Lokaler SVG-Satz. Gestrichene Vorlagen und ungenutzte Hilfen sind im Bereinigungsbericht erfasst.
- Automatische Aktualisierung erst bei vorhandenem aktivem Worker. Version 2.3.2 mit Asset-Version 66.4, neu berechnetem Integritätsverzeichnis und Cache-Namen. Getrennte Testumgebung. Pakete mit Kompatibilität für 2.3.1 werden weiterhin erkannt.
- Keine Änderung am Speicherformat oder an Match-, Transfer-, Trainings-, Finanz- und Wettbewerbsregeln. Der UI-Umbau in fachlichen Modulen betrifft Darstellung und Bindungen.
