# Laufzeitvergleich

Chromium im iPhone-Viewport, drei frische Kontexte je Stand, 15.410 Spieler, Median in Millisekunden. Abschlussmessung nach den übrigen Tests. Frühere Messreihe unter Parallelbelastung in performance-parallel.json. Modulmessungen schließen die synchrone DOM-Erzeugung ein, aber keinen vollständigen Seitenaufbau bis zur Bildausgabe. Die Streuung ist hoch. Diese Werte zeigen keine belastbare allgemeine Beschleunigung oder Verlangsamung. Einzelwerte stehen in performance.json.

| Messung | 2.3.2 | 2.3.3 |
|---|---:|---:|
| startMs | 298 | 256 |
| careerMs | 1047 | 980 |
| reloadMs | 887 | 922 |
| office | 6.3 | 5 |
| tactics | 17.1 | 10 |
| squad | 16.9 | 7.5 |
| market | 34.2 | 25.5 |
| stadium | 2.9 | 3.5 |
| finance | 6.5 | 7.2 |
| statistics | 2.4 | 2.6 |
| settings | 6.5 | 6.5 |
| normalizedSearchMs | 3.8 | 4.5 |
