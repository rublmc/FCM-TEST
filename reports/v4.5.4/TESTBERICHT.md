# Gezielte Abnahme 4.5.4 · 4504
Linux, lokale leere Browserkontexte. Keine physischen iPhone-Messungen. Testbefehle ab Projektstamm mit Playwright 1.57.0, verfügbarem WebKit und /usr/bin/chromium. Lokaler Server auf 127.0.0.1:4504 mit den beiden separaten TEST-Verzeichnissen (test-v4530 → candidates/v4.5.3 und test-v4504 → candidates/v4.5.4). Keine privaten Daten im Serververzeichnis.

```sh
R=reports/v4.5.4
export BASE=http://127.0.0.1:4504/test-v4504/ Q=$(mktemp -d)
export FCM_CANDIDATE_ROOT=candidates/v4.5.4 FCM_CANDIDATE=candidates/v4.5.4 FCM_BUILD=4504 FCM_RELEASE=4.5.4
for test in nav ticker positions roll; do node "$R/$test.cjs"; done
sed 's@candidates/v4.5.3@candidates/v4.5.4@g' reports/v4.5.3/focus.cjs > "$Q/focus.cjs"
for e in chromium webkit; do node "$Q/focus.cjs" "$e" manual friendly auto; done
# Nur mit lokal autorisierten Pfaden FCM_DATABASE, FCM_GRAPHICS und STADIUM
bash "$R/regression.sh"
```

Der Runner übernimmt ausschließlich OK-Zeilen aus Q/status. Für einen anderen Kandidaten ein frisches Q verwenden. Private ZIPs außerhalb des Projekts belassen, keine Logs oder Karriereauszüge hochladen.

## Nachweise
- nav.cjs in beiden Browsern. Sechs Plätze, geändertes erstes Ziel nach Reload, Wechsel Kader → Verträge → Markt und zurück mit Y=350, Browser-Zurück, Menü schließen, Marktsuche mit Text, Sortierung und geöffnetem Filter. Modulstichprobe bei 320 px ohne Dokumentüberbreite und ohne pageerror. Keine Vollprüfung aller Unterdialoge.
- ticker.cjs in beiden Browsern. Zwei unmittelbar aufeinander folgende Signale, kein Replay nach Ablauf, Konferenzposition innerhalb 2 px, Einzelspiel ohne Zusatz, Rückspiel mit umgekehrtem Heimrecht, Gesamt 3:3 und 5:4 im Elfmeterschießen. Neutrale Projektion, keine neu simulierte Pokalsaison.
- positions.cjs vergleicht per flüchtiger Instrumentierung alle elf Rohwerte, IDs und Platzrollen der Aufstellung und des Live-Stärkeaufrufs. IV → RV → ST → TW → IV ergab main, second, foreign, keeper, main. Auch eigene Koordinaten, laufendes Spiel und Halbzeit geprüft. Keine Veränderung der Grundstärke.
- Fokustest bei 77a7eae. In beiden Browsern nach Neuladen 11/11, dieselben Spieler im Simulations- und Minutenbestand, zehn Bankplätze, manuelle Zuordnung und relative Positionen in Pflichtspiel und Freundschaftsspiel identisch, Automatik reagiert bewusst anders. Keine Wiederholung der historischen Finanzmatrix.
- roll.cjs. Gezielter neutraler Saisonabschluss über finishSeasonAndAdvance mit Nachholen der offenen Begegnungen. Beide Browser von 2026/27 nach 2027/28, nach Speichern und Wiederöffnen weiter 2027/28. Keine Langzeitprognose.
- Regression aus 4.5.3 übernommen. Neutrale Karriere aus 4530 per JSON in 4504, persistente Felder inklusive Stimmungen, Taktik und Finanzdaten verglichen. Getrennte Speicher, Offline-Neustart und Export erneut geprüft. Konkurrenztest lehnt veraltetes Schreiben ab und erlaubt neuen Versuch nach Reload. Beide Browser bestanden.
- Ticker mit neutralem Bestand sowie privater Datenbank 2.0.3 und Grafik 1.4.0. In beiden Browsern fünf Breiten, zehn Bankplätze, Namen und Positionen, zwei Wechsel, Wiederholungsschutz, Limit, Bewegung der Live-Tabelle ohne dauerhafte Tabellenbuchung, unabhängige Klappen samt Speicherung bestanden. WebKit mit Paketen lief beim ersten abschließenden Neuladen in 30 s Timeout während der Umstellung auf core.header. Keine gesicherte Einzelursache. Wiederholt mit einheitlichem Kandidaten und 90 s Timeout erfolgreich.
- Update in Chromium und WebKit mit echter 2.0.3, Grafik 1.4.0, Stadionpaket 2.0.0 (jeweils Manifest lokal geprüft) und neutralem Sound. Prüfung des aktuellen Standes, Offline-Reparatur einer fehlenden Datei, Ablehnung beschädigter Downloads, Speicherfehler und offenem zweiten Fenster, Aktivierung nach Speicherung, vier Pakete erhalten, Offline-Neustart. Der lokale Test simuliert eine Folgerevision im TEST-Scope. Keine Aktualisierung eines persönlichen Geräts.
- ESLint-Konfiguration auf tatsächliche Globals eingeschränkt, danach sieben Module ohne no-undef oder no-unreachable. Lokale Gitleaks-Verzeichnisscans mit 100 % Redigierung ohne Treffer. Originale, Paketlogs und persönliche Spielstände bleiben außerhalb des Projekts.
- Nach dem Nachtrag zum internen Chancenhinweis wurde ticker.cjs erneut mit beiden Browsern ausgeführt. Als Großchance markierter Kommentar bleibt sichtbar und der Wetterkommentar im ausführlichen Verlauf erhalten. Dieser Zusatz berührt keine Simulationsberechnung. Die älteren Teiltests gelten für die jeweils geprüften Funktionen. Keine Behauptung einer Komplettwiederholung auf dem letzten Commit.
- Offene Grenzen sind physische iPhone-PWA und VoiceOver, alle denkbaren Dialogkombinationen, der historische WAV-Sonderfall, privater Originalsound, persönliche Karriere und eine echte durchgespielte K.-o.-Entscheidung einschließlich Verlängerung. Keine erneute Langzeitsimulation.
- Zusätzliche gezielte Prüfung mit node reports/v4.3.0/competition-browser.cjs chromium pokalko europe euro-ko und ebenso WebKit. Beide bestanden. 31, 17 und 8 Konferenzspiele im jeweiligen Testfall, Livetabelle nur in der europäischen Ligaphase.
- Die Vorher-/Nachher-Bilder im Ordner screenshots stammen aus dem neutralen bench.cjs, Chromium mit 320, 375, 390, 430 und 1280 CSS-Pixeln. Ausgeblendete feste Navigation nur für die Aufnahme. Vergleichsmessungen in PERFORMANCE.md.
