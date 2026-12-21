# Fünf Spielzeiten im ursprünglichen Spielkern

`season.cjs` führte in Chromium eine Karriere mit Seed 3302 durch fünf aufeinanderfolgende Spielzeiten bis zum Start 2031/32. Der Test verwendet Tagesfortschritt, Matchschritte und Entscheidungen der regulären Schnittstelle. An jedem Saisonübergang wurde die Karriere gespeichert und nach einem Seitenneustart wieder geladen. Die Zuordnung von Begegnungen, Tabellen und Finanzdaten wurde an den Kontrollpunkten geprüft. Das Rohprotokoll steht in [season.json](season.json).

| Saison | Gewertete Ligaspiele | Platz | Exportgröße am Saisonende | Folgesaison |
| --- | ---: | ---: | ---: | --- |
| 2026/27 | 306 | 2 | 6.119.047 Byte | 2027/28 |
| 2027/28 | 306 | 4 | 6.817.342 Byte | 2028/29 |
| 2028/29 | 306 | 5 | 7.387.622 Byte | 2029/30 |
| 2029/30 | 306 | 12 | 7.814.892 Byte | 2030/31 |
| 2030/31 | 306 | 11 | 8.300.401 Byte | 2031/32 |

236 eigene Spiele, keine Browserausnahme im Lauf. Vertragsverlängerung (2027 auf 2031), Sponsorenabschluss, Stadionauftrag und Scoutingauftrag wurden ausgeführt. Die Kapazität wuchs von 40.500 auf 43.500 und ein Scoutingbericht wurde erzeugt. Am Start 2031/32 waren 670 Vereine und 17.550 Spieler vorhanden. Die Exportgrößen messen den serialisierten Spielstand. Ein durchgängiges Heap-Profil und ein paralleler Fünfjahresvergleich mit 2.3.3 wurden nicht erhoben.

Der Lauf begann mit dem 3.5.0-Kern vor der abschließenden Korrektur der Nationaltrainer-Vakanz beim Laden. Diese Korrektur wurde separat mit Versionskopien geprüft. Nationaltrainerangebot, Nominierung und Taktik wurden in einem separaten kontrollierten Szenario geprüft. Eine vollständige aktiv gespielte Nationaltrainerkarriere und alle seltenen Turnierkonstellationen sind offen.
