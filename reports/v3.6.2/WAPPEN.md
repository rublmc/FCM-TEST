# Vereinswappen und Flaggen in 3.6.2

In 3.6.1 lief die Vorschau über GameState.clubs. Die Spielprojektion prüfte dort beide IDs, bevor sie überhaupt im Grafikpaket suchte. Europapokalgegner können in cups.extClubs stehen, Freundschaftsspielgegner in friendlyExt. Eine weitere spielbare Liga ist für die Zuordnung unnötig.

clubCrestById löst die bestehende stabile ID in der bisherigen Paketverwaltung auf. Alte lokale Wappen bleiben ebenfalls zugänglich. Ein Eintrag unter der exakten ID funktioniert auch für historische Begegnungen, deren Gegnerobjekt nicht mehr vorliegt. Die dokumentierten Celtic-Varianten werden nur bei eindeutiger Identität aufgelöst. Die Auflösung bricht bei konkurrierenden Vereinsobjekten oder verschiedenen Grafiktreffern ab. Fehlende Wappen nutzen das neutrale Schild der Oberfläche. Dateizugriffe laufen über das lokal installierte Paket.

Die mitgelieferte fiktive Datenbank und das neutrale Referenzpaket enthalten kein Originalwappen für Celtic Glasgow oder Bodø Glimt. Die Browserfixture legt diese beiden Gegner mit künstlicher Zuordnung zum neutralen Testbild an. Sie belegt die Zuordnung, einschließlich genau eines Treffers für die Varianten Celtic Glasgow, Celtic FC und Celtic, sowie den Fallback bei Doppelgänger, abweichendem Verband und fehlender Grafik. Das eigentliche Nutzerpaket wurde nicht bereitgestellt. Mit demselben lokalen Paketformat lassen sich vorhandene rechtmäßig nutzbare Vereinsgrafiken unter der stabilen Vereins-ID zuordnen.

EN, SC, WA und NI liefern vier verschiedene Flaggen. Nicht auflösbare Codes verwenden ein neutrales Symbol. Vorhandene Nationalitäten und Codes bleiben in den Spielständen erhalten. P27 fügt keine Ligadaten und keine Originalwappen hinzu.
