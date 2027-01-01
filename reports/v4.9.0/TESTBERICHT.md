# TEST 4.9.0 · Build 4900 · 01.01.2027
Code d41f878f8abe652eb98f3bad6002270bd6205669. Übergabe 972851b berücksichtigt. Vorgänger [4.8.0](../v4.8.0/TESTBERICHT.md) mit [Saisonvergleich](../v4.8.0/VERGLEICH.md). Freigabe für getrennten TEST. [Öffentliche Nachprüfung](VEROEFFENTLICHUNG.md) separat. Keine LIVE-Freigabe.

## Soll und Ist
- Alltag und Prioritäten umgesetzt. Spieltag, drei dringende Aufgaben und vollständige Liste. Wichtige ungelesene Post mit ursprünglicher Zuordnung. Informationsziele und sechs geprüfte Schnellziele. Bestehende Presse-, Fan- und Präsidiumsreaktionen bleiben maßgeblich. Sichtbare protokollierte Stimmungsgründe und Angebotsgründe, keine erfundenen Ereignisse.
- Freiwillige Delegation über vorhandene Co-Einstellungen. Verfügbarkeit für Aufstellung und Rollen berücksichtigt, bestehende Vertretung und manuelle Formationswahl bleiben. Kalender mit Präsenzterminen. Keine neue Pflicht oder parallele Personalverwaltung.
- Stationen mit protokollierten Saisonergebnissen, Auf-/Abstieg und Pokalwegen. Kontrollierter Test für Entlassung, neue Anstellung, abgewiesene Doppelannahme, Rückkehr und Nationalteam samt Rückkehr zum Verein, drei Stationen nach Laden. Saison und Einladung für die Rückkehr gezielt gesetzt. Keine natürliche mehrjährige Arbeitslosigkeit simuliert. Der separate Dreijahreslauf blieb beim Startverein.
- Bestehende Fortbildung unverändert. Personal 2.500/7.500/20.000 Euro aus dem Vereinsbudget, höchster Preis rund 0,20 % des mittleren positiven Guthabens (Median 10.176.000 Euro, neutrale Ligaebenen ab 3). Kein Beleg für Erschwinglichkeit bei jedem Club oder für das private Managerbudget. Keine Preisänderung.
- Unveränderte Stärkeberechnung und Spielsimulation. Keine neuen Privatpflichten. Kein Multiplayer.

## Prüfumfang
Lokaler Webserver 127.0.0.1:4811 mit /test-v4701g/, /test-v4800/ und /test-v4900/ auf jeweiliger Kandidatenwurzel. Node 24, Playwright. Befehle ab Projektwurzel mit node reports/v4.9.0/ vor dem Skriptnamen. ENGINE jeweils chromium und webkit.

- day.cjs ENGINE erfolgreich. Co fehlt, Abwesenheit und Lehrgang, Priorisierung und Direktnavigation, doppelte Ziele abgewiesen, gültige gespeichert und benutzt. Sieben Meldungen mit einem Anzeigeereignis. Seitenbreite geprüft für Zentrale, Aufgaben, Post, Berichte, Presse, Termine, Trainerprofil und Einstellungen auf 320/375/390/430/1280 px. Kein horizontaler Seitenüberlauf dort. Keine Pixelprüfung aller Dialoge. rotation.cjs ENGINE erfolgreich mit eigener Formation, elf Spielern, zehn Bankplätzen, gleicher Startaufstellung im Liveticker.
- ../v4.8.0/migration.cjs ENGINE 4900 QUELLE mit 4701g und 4800. Zusätzlich chain.cjs ENGINE mit denselben Karrieren von 4701g über 4800 weiter nach 4900. Aktiv und abgeschlossen jeweils exportiert, importiert, geöffnet, erneut exportiert. Spieler, Clubs, Spielplan, Finanzen, Taktik, Vereinsbezug, Personal, Karriere und Sponsoren nach jedem Schritt gleich. Beide Browser erfolgreich. Keine automatische Übernahme zwischen TEST-Speichern.
- update.cjs ENGINE /tmp/st48.zip mit CHROMIUM_PATH=/usr/bin/chromium und neutralem Stadion aus ../v4.8.0/stadium.py. Beide erfolgreich für vier neutrale Pakete (Datenbank, Grafik, Ton, Stadion), manuelle Updatesuche, Offline-Reparatur, beschädigten Download, simulierten Speicherfehler, zweites Fenster, Update innerhalb 4900 und Offline-Neustart. Keine privaten Originale.
- BASE=http://127.0.0.1:4811/ und audio.cjs ENGINE. Neutraler WAV 242, 0,7 s mit 70 ms Überblendung, 77 bzw. 51 Messungen über rund 2,41 s ohne gemessene Lücke. Pause, Wiederaufnahme, Ereigniszuordnung, Startvariation und Abbruch der Halbzeitansprache geprüft. Bei künstlich verweigertem decodeAudioData Chromium erfolgreich, WebKit Zeitüberschreitung nach 60 s bei 0 s Medienzeit. Auch bei deaktivierter Mixeranbindung in der Testkopie (QA_BYPASS_MIXER=1). Ursache offen, Standardpfad unverändert. Keine Freigabe für beliebige WAV-Formate. Kein Originalsound-Hörtest und kein physisches iPhone.
- lint.cjs mit ESLint 10.17.0 und globals 17.0.0 für actions, app, career, kernel, match, office, sw. pako nach Prüfung beider HTML-Einstiege als schreibgeschütztes globales Objekt deklariert. no-undef, no-unreachable, no-dupe-keys ohne Treffer. invariants.cjs mit fast-check 5.0.1, Seed 4900, 500 Fälle für sechs eindeutige sichere Ziele, Co-Verfügbarkeit und KI-Kaderplanung inklusive Reihenfolge, Nachfolge und Sparpriorität. Wiederholung mit REPLAY auf Fehlerpfad. Werkzeuge separat ohne Installationsskripte. Lokaler redigierter Gitleaks-Scan 8.30.1 Kandidat ohne Treffer.

## Leistung und Speicher
perf.cjs ENGINE, 390 px, Seed 4900. Median aus fünf Proben nach Aufwärmen. Zeiten in ms, jeweils 4800 → 4900.

| Browser | Zehn Nachrichten | Abfrage Trainerangebote |
|---|---:|---:|
| Chromium | 134,9 → 22,7 | 8,5 → 5,1 |
| WebKit | 54 → 94 | 3 → 6 |
| WebKit, REVERSE=1 | 59 → 31 | 5 → 2 |

Zehn Nachrichten bleiben zehn, Anzeigeereignisse von zehn auf eins. Rangliste einmal je betroffener Liga und Abfrage. WebKit stark streuend, kein durchgehender Geschwindigkeitsgewinn belegt. Lighthouse 13.9.1 Zentrale → Kalender 244,6 ms blockierende Zeit gegenüber 312,2 ms im früheren Einzellauf 4800. Barrierefreiheit Zentrale und Kalender 100, Trainerlehrgänge 96. Keine iPhone-Messwerte.

career.cjs 4900 4801 DE 0 3 mit Kernel SHA-256 1fc8ff9bb02855223c49ad15b98efaeae36324551fb07921293b53d89f4c1033. 669 KI-Vereine, Speichern und Laden bei jedem Saisonwechsel. Neutrale Daten. Math.random gesetzt, nicht jede ID und jeder Zufallspfad deterministisch.

| Abschlüsse | Bytes | Nachrichten | Spieler | U22 | Stärke | Negative KI-Konten |
|---:|---:|---:|---:|---:|---:|---:|
|0|2907909|5|15387|3621|6,603|0|
|1|4808239|150|15558|3825|6,559|16|
|2|5496165|150|15626|4160|6,545|12|
|3|6014579|150|15535|4592|6,566|17|

744,6 s mit parallelen Tests. Alle vier Positionsgruppen an jedem Messpunkt abgedeckt. 2.840 Transfers, 524 Trainerwechsel kumuliert. 4800 nach drei Saisons 6.015.463 Bytes und 17 negative Konten. Keine belastbare langfristige Einsparung oder Balancegarantie. Historien bleiben erhalten.

## Persönliche Abnahme
Beide TESTs separat installieren. Nur JSON-Kopie importieren und vier eigene Pakete separat prüfen. Aufstellung und Bank vor und nach Anpfiff, Co-Abwesenheit, Schnellaktionen, Aufgaben, Karrierehistorie, Ton 242 nach App-Wechsel, Offline-Neustart und Updatesuche prüfen. Keine alten Speicher löschen.
