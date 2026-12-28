# Prüfbericht · FC MANAGER 27 4.2.3 TEST · Build 4203

Ausgangspunkt war der bestehende Entwicklungscommit `ccd00b493faf036e6e5727671fc9331eed248b42`. Spielbasis war der geprüfte TEST-Kandidat 4.2.2. Die letzten Korrekturen betreffen Winterpausenbuchungen, die Erreichbarkeit aktiver Erinnerungen im Posteingang und den Direktlink aus einer Erinnerungsnachricht.

| Prüfung | Befund |
| --- | --- |
| Logik (`reminders.cjs`) | Bestanden: Spieldatum, sieben Erinnerungsarten, Vertragsgrenzen und Gruppen, Initialisierung, deaktivieren/aktivieren, Anzeigeoptionen, Verschieben, Vertragsverlängerung, Vereinswechsel, stabile Referenzen. |
| Oberfläche (`browser.cjs`) | Bestanden in Chromium und WebKit: keine periodische Nachricht beim Einstieg, Fan-Termine planen, absagen und durchführen, geplante Winterpausenaktivität, Trainingsplan nach 14 Tagen bestätigen, ohne ihn zu ändern, Einstellungen und Direktnavigation. Kein individuelles Training hinzugefügt. |
| Karrierekompatibilität (`browser.cjs`) | Bestanden in beiden Engines: frische Testkarriere, unabhängige neutrale Karrieren aus 4.2.0 und 4.2.2, Kernfeld- und Nachrichtenabgleich, unabhängige Einstellungen, JSON-Export/-Import und bestätigte Rücksetzung der Fünf-Spiele-Regel. Zwei Fenster erzeugten dieselben gespeicherten Referenzen ohne Doppelnachricht. Reale Wartezeit löste keine zusätzliche Nachricht aus. |
| Responsive Prüfung (`browser.cjs`) | Bei 320, 390, 430, 768, 1280 und 1440 CSS-Pixeln wurden Aufgaben, Posteingang, Einstellungen, Training, Jugend, Scouting, Aufstellung, Transfers, Finanzen und Stadion geöffnet. Keine Überbreite der Seite festgestellt. |
| Update und Paketdaten (`update.cjs`) | Bestanden in beiden Engines: manuelle Suche, Offline-Reparatur, beschädigter Download, ausgelöster Schreibfehler, weiteres Fenster, Bestätigung und Neustart, unveränderte gespeicherte Paketdaten und Offline-Wiederaufnahme. Verwendet wurden das lokal vorhandene DB-Paket 2.0.3 mit ROW-Flaggen, Grafik 1.4, Stadion 2.0 und neutrales Soundpaket. |
| Physisches iPhone und persönliche Daten | Offen. Geprüft wurde in Desktop-Browsern. Die Referenzdatei aus 4.2.0 am 23. Spieltag und das private Soundpack 2 waren für diesen Lauf nicht verfügbar. |

Die Laufzeittests verwenden kontrollierte Spielzustände für einzelne Fristen, die reguläre Karriereerstellung, das reguläre Speichern und Laden und isolierte Browserprofile. Das Updateprotokoll wurde zusätzlich mit einer vorbereiteten Folgeversion desselben TEST-Pfads geprüft. Archivierte private Daten sind kein Bestandteil der Testscripte oder des Spiel-ZIPs.

## Mehrsaisonlauf

Der bestehende Saisonrunner verwendet neutrale ROW-Daten und die reguläre Spielfortschrittslogik. Drei vollständige Spielzeiten pro Browser. Messpunkte, Ergebnisse und Öffnen nach jedem Saisonwechsel werden aus dem finalen Lauf ergänzt.

## Auslieferung

Fertig abgenommener HTTPS-Stand und Download werden nach erfolgreichem Pages-Lauf dokumentiert.
