# Lokale Messung · 30.12.2026
Linux-Cloud mit zwei CPU-Kernen, Node 24.22.3, Chromium 156, Playwright 1.57, 390 × 844. Neutraler DE-Start, Seed 4504, SW blockiert. [bench.cjs](bench.cjs) verwendet dieselbe Vorbereitung aus 4.3.2 für beide Versionen. Aus TESTBERICHT die Umgebung übernehmen, dann node reports/v4.5.4/bench.cjs 4.5.3 und analog 4.5.4. Zwei Aufwärmungen, fünf Messwerte, Median in ms mit erzwungenem Layout. Erster Lauf vor Entwicklung und nach D, Kontrolldurchgang direkt nacheinander wegen hoher Streuung. Kein Benchmark einer persönlichen Vollkarriere.

|Vorgang|4530|4504|4530 Kontrolle|4504 Kontrolle|
|---|---:|---:|---:|---:|
|Kader|23|33,6|28,7|41,4|
|Transfermarkt öffnen|50,4|42|32,7|57|
|Markt neu aufbauen mit wechselnder Suche|71,6|69,1|52,7|154,9|
|Zentrale und Kader|70,6|51,3|79,3|49,3|
|Aufstellung|15,4|18,1|15,8|16,7|
|Koordinate und Aufbau|27,7|19,6|52,7|20,8|
|Tick|23|3,6|29,6|5,1|
|Spielstand mit Konferenz und Livetabelle|26,9|5|40|4,7|
|Aufstellungsaktualisierung im Spiel|49,9|9,4|44,5|7,9|

[Vorher](before.json) · [Nachher](after.json) · [Kontrolle A](recheck-before.json) · [Kontrolle B](recheck-after.json) · [Bildpaare](screenshots). Die Bewegungsmessung ruft die Koordinatenfunktion direkt auf. Ticks sind synchrone UI-Aktualisierungen, keine Laufzeit eines vollständigen Spiels. Ausgelassene Statistikprojektion und Erhalt unveränderter DOM-Teilbäume helfen im Ticker. Modulaufbau fordert außerhalb von Büro und Zentrale nur noch Kopfwerte an. Kader und Aufstellungsöffnung bleiben langsamer. Keine allgemeine Beschleunigung behauptet.

Die Vollaufbauten beim Markt schwankten stark. Zusatzprobe node reports/v4.5.4/search.cjs sendet echte input-Ereignisse an zwei unabhängige Seiten im gleichen Browser mit abwechselnder Reihenfolge. Zwei Aufwärmungen, acht Werte einschließlich 180 ms Verzögerung, gleiche Anzahl Spielerzeilen. [Min/Median/Max](search.json) 238/286,5/411 gegenüber 251/264,5/299 ms. Die Unterschiede können Lastschwankungen enthalten.

CDP Heap nach Garbage Collection vor und nach den Modulwechseln in MB dezimal 15,11 → 17,01 bzw. 15,12 → 16,98. Kontrolllauf 15,11 → 27,44 bzw. 15,12 → 16,98. Keine Langzeit- oder Akkuaussage. Lighthouse über Kopie von lighthouse.mjs im bestehenden isolierten Werkzeugordner mit BASE und node lighthouse.mjs. Zentrale und Taktik bei 390 px je 100/100 für Barrierefreiheit und Best Practices im Snapshot. Wechsel unter Cloudlast Performance 71/100, 637 ms blockierte Zeit, keine belastbare Vergleichsbasis für diesen Einzelwert.
