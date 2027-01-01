# Vergleich lokaler Prüfstand
size.py 4.9.0 ergibt 184 Dateien 5.794.740 B. 30 JS 29.977 Zeilen 1.801.085 B, 1 CSS 577 Zeilen 39.506 B, 2 HTML 42 Zeilen 1.702 B. ZIP 4.614.211 B inkl. Übergabe.
bench.cjs 4900 ENGINE, ein neuer Kontext, SW aus, 390 px, neutral DE, Seed 4901. Start bis sichtbare Karriereaktion inkl. Playwright, sieben Routenwechsel mit zwei Animationsframes (kein Nachweis vollständiger Darstellung), 50 simulierte Begegnungen ohne Ligabuchung. Einzelwerte ms. Kein verlässlicher vergleichbarer RAM-Zugriff.
Chromium Start 3527, Navigation 247/326/72/105/114/230/71, Simulation 45,7, Spielstand 2907934 B. WebKit 1524, 3123/882/819/621/1647/493/1149, 590, 2907528 B. Parallel laufende Werkzeuganalyse, keine kontrollierte Geschwindigkeitsgarantie.

## Finale Messung
186 Dateien mit 5.811.736 B. 32 JS 30.137 Zeilen 1.817.943 B, 1 CSS 578 Zeilen 39.644 B, 2 HTML 42 Zeilen 1.702 B. Insgesamt +16.996 B und +161 Zeilen. Zwei zusätzliche Skripte manual.js 15.537 B und release.js 1.116 B. app-update.js 4.634 → 6.793 B, sw.js 22.285 → 24.476 B. Die ZIP-Muster, Screenshots und Prüfwerkzeuge gehören nicht zur App. Der Service Worker hält das Handbuch offline bereit, erst das Öffnen lädt das Modul in die aktuelle Seite.

Zur Kontrolle der Last nacheinander neue Kontexte für beide Stände. Einzelwerte in ms einschließlich Teststeuerung, CDP usedSize nach HeapProfiler.collectGarbage nur JS-Heap, kein Prozess-RAM. Vor der Erweiterung des Benchmarks um weitere Durchläufe und Ergebnis-Hashes.

|Engine und Build|Start|Navigation Median|50 Spiele kalt|Spielstand B|JS-Heap B|
|---|---:|---:|---:|---:|---:|
|Chromium 4900|2764|162|26,2|2907922|15502652|
|Chromium 4901|2926|145|46,6|2907933|15508688|
|WebKit 4900|2245|427|15|2907530|–|
|WebKit 4901|1794|516|41|2907525|–|

Lighthouse 13.9.1, Zentrale → Kalender 356,3 ms blockierende Zeit gegenüber historischem Einzelwert 244,6 ms. Barrierefreiheit Zentrale und Kalender 100, Trainerlehrgänge 96. Keine gesicherte Beschleunigung. Die Kerndaten enthalten dynamische IDs und Zeitangaben. Größenunterschiede im ein- bis zweistelligen Bytebereich sind kein Beleg für eine Änderung des Speicherformats.

Kontrollmessung mit bench.cjs in umgekehrter Reihenfolge 4901 vor 4900, je ein Kaltstart und neun weitere Serien à 50 Spiele. Je Engine identische 500 Ergebnisse und gleicher Zufalls-Endzustand zwischen den Versionen. SHA-256 der JSON-Torpaare in Chromium 5c8a0c517ea5eaab78973cee83c522d393d9a8edf773704d034bc8cf9d313b06 und WebKit a812e4c25e34befde8767a27233751dfb15d0741be0630d851c706a9879a7558. Die Engines dürfen unterschiedliche Folgen liefern. Warmer Median 4900 → 4901 in ms Chromium 1,6 → 1,5, WebKit 5 → 4. Kalt 11,3 → 29,3 und 27 → 14. Hohe Schwankung, kein Beleg für eine systematische Beschleunigung oder Verlangsamung. Kein iPhone-Benchmark.
