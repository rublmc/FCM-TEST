# Performance · Linux-Cloud
compare.cjs, Chromium 156, Playwright 1.57, 390 × 844, localhost ohne Worker, Standarddaten und Seed 4600, je eigene Karriere. Drei Öffnungen je Build. Navigation bis zwei Frames nach hashchange, ein Aufwärmdurchgang und drei Messungen. Millisekunden, Median.

|Bereich|4600|4700|
|---|---:|---:|
|Karriere öffnen|268|237|
|Finanzen|216|77|
|Kader|96|104|
|Privatübersicht|65|95|
|Immobilien|47|53|
|Schnellaktion Kader|113|72|
|Aktienmarkt|–|117|
|Depot|–|94|

Starke Streuung, unterschiedliche Reihenfolge und zwei zusätzliche Ziele in 4700. Kein kausaler Nachweis einer allgemeinen Beschleunigung. JavaScript-Heap nach je vier Runden 69/64/62/64 bzw. 63/68/70/72 MiB ohne erzwungene GC. Nicht ausreichend für eine Langzeitaussage. Doppelte synchrone Aufrufe von header, profile und wealth.summary im gleichen Renderpfad eingespart. Keine Ansicht kopiert den Spielstand.

Lokaler Lighthouse-Flow über CDP 13.9.1, Chromium 390 px, nur Loopback. Zentrale und Aktienmarkt in den Snapshot-Kategorien Barrierefreiheit und Best Practices je 1,00. Performance nur für den Wechsel auswertbar, Score 0,97 und Total Blocking Time 142,84 ms. Die 2.023 ms aus 4600 galten einem anderen Ziel unter anderer Last. Keine direkte Vergleichbarkeit. Keine iPhone-Messung.

calendar.mjs, Node 24, 100 neutrale Wallet-Läufe nach Warmup, Median 4600 / 4700. Erster Monat 0,006 / 0,069 ms, folgende elf Monate einschließlich privatem Saisonwechsel 0,128 / 1,315 ms. Serialisierte Wallet nach einem Jahr ohne Käufe 1.438 / 8.695 Bytes. Mit Anlagen nach zehn Jahren 45.629 bis 46.730 Bytes, siehe finanzen.txt. Ohne Spielsimulation, keine Aussage zum Gesamt-RAM. Rohmessungen ohne private Daten

```
4600 {"times":[268,198,473],"nav":{"finance/Übersicht":[623,216,66],"squad/Kader":[455,96,48],"wealth/Übersicht":[168,53,65],"wealth/Immobilien":[164,47,28],"shortcut":[113,33,125]},"heap":[69,64,62,64]}
4700 {"times":[251,230,237],"nav":{"finance/Übersicht":[469,77,49],"squad/Kader":[362,54,104],"wealth/Übersicht":[253,95,75],"wealth/Immobilien":[306,47,53],"wealth/Aktienmarkt":[169,117,34],"wealth/Mein Depot":[132,57,94],"shortcut":[72,95,68]},"heap":[63,68,70,72]}
13.9.1 {"performance":0,"accessibility":1,"best-practices":1,"seo":0.75,"agentic-browsing":1} undefined
13.9.1 {"performance":0.97,"best-practices":1} 142.84200000000004
13.9.1 {"performance":0,"accessibility":1,"best-practices":1,"seo":0.75,"agentic-browsing":1} undefined
```
