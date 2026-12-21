# Performance 3.5.0

Die Vertragsansicht berechnete vor der Optimierung die gesamte Transfermarktliste und deren Filtermetadaten, obwohl sie ausschließlich den eigenen Kader zeigt. Die Projektion berechnet die Marktsuche jetzt nur im Suchreiter und erhält die ursprüngliche Sortier-, Filter- und Bewertungsfunktion. Beobachtung, Verträge, Verhandlungen, Leihen und Personal behalten ihren Zugriff auf benötigte Daten.

`perf.cjs` misst den Median der letzten 10 von 12 Abfragen pro Ansicht nach einer reproduzierbaren Karriereerstellung. Einzellauf auf der Entwicklungsmaschine, ohne repräsentative Gerätemessung. Die gemessene Vertragsprojektion sank von 4,9 ms auf 0,8 ms. Die beiden Läufe fanden bei unterschiedlich hoher paralleler Browserlast statt; die Werte für Marktsuche und Karriereerstellung sind daher kein belastbarer allgemeiner Vorher-Nachher-Vergleich.

Weitere Maßnahmen: Die Stadionansicht berechnet das Modell einmal pro Dachzustand, zeichnet nur bei Benutzung, begrenzt die automatische Drehung auf etwa 22 Bilder/s und stoppt sie beim Schließen. Die Sound-Schleife hält höchstens zwei Medieninstanzen. Ein Langzeitspeicherprofil auf einem iPhone wurde nicht erhoben.
