# Technische Prüfung 4.9.2

Basis 3db43fc, Spielcode 7a548fc4ba0ed7dbc6c1e53caf63bf7509d328dc. Lokaler Server 127.0.0.1 auf Port 4811 mit test-v4901 und test-v4902 aus den jeweiligen Kandidaten sowie muster-v4901. Neutrale Karrieren. Node 24.22.3, Playwright 1.57, Chromium 156.0.8078.79 und WebKit-Build 2227. Skripte im Berichtsordner. Beispielaufrufe vom Repository-Stamm mit PW, WK und CHROMIUM_PATH für die installierten Werkzeuge.

    D=reports/v4.9.2
    node $D/season.mjs
    bash $D/run.sh world chromium
    bash $D/run.sh season chromium EN2
    for t in switch transfer end bench; do bash $D/run.sh "$t" chromium; done
    for b in chromium webkit; do
      for t in lineup layout; do bash $D/run.sh "$t" "$b"; done
      node $D/rotation.cjs "$b"
      node $D/migration.cjs "$b" 4902 4901
      node $D/help.cjs "$b"
    done
    python3 reports/v4.8.0/stadium.py tmp/st48.zip
    node $D/update.cjs chromium tmp/st48.zip
    DIRECT=1 node $D/update.cjs webkit tmp/st48.zip

## Bestanden

* Beide Browser bei 320, 375, 390, 430 und 1280 Pixeln. 11 Startspieler, 10 Bankplätze, 2 Tribünenspieler, Verletzung, Sperre, Kapitän, Nebenpositionen, Musterhausen-Schwarz. 13 Formationen mit und ohne Live-Note bei schmalem Feld. Keine gemessenen Kartenkollisionen oder horizontalen Überläufe in den Prüffällen. Manueller Tausch Tribüne gegen Bank und 21 eindeutige Spieler nach Laden. Co-Trainer-Auswahl, Konflikt nach manueller Änderung, zwei und alle Vorschläge. Tatsächlicher Live-Tick, Fitnessabnahme, Einwechslung mit 100 %, Halbzeit im Lauf bei 92 bzw. 93 %. [Bilder](AUFSTELLUNG.md).
* 21 Profildefinitionen mit 42 wiederkehrenden Fenstern und acht zusätzlichen US-Grenzprüfungen. [20 spielbare Länder](SAISONPROFILE.md), vollständige Paarungen, Termine und Rückspiele. Gezielter Saisonabschluss über finishSeasonAndAdvance mit Restspielen für DE, EN, AT, CH, BR, US und NO. EN2 und ES2 nach Korrektur zusätzlich mit Tabellen- und Pokalprüfung. Keine vollständige Tages- oder Langzeitsimulation. US-Ablauf, 15 Tabellenplätze in eigener Conference, 108 verschiedene Europapokalteilnehmer ohne US-Klub. KI-Fensterwechsel, internationale Zusage und Alttermin nach Laden. Kontrollierte Angebote DE–BR, BR–DE, EN–US, US–EN, DE–NO. day.cjs in Chromium mit Vertragslücke, Rückkehr, Nationaltrainerrolle und Laden.
* Aktive und abgeschlossene JSON-Karrieren von 4901, Handbuch mit 26 Kapiteln und vier neutralen Pakettypen. Ursprüngliche Ablehnung der 4901-Muster nach Korrektur in beiden Browsern behoben. Update im lokalen Testkanal mit simuliertem Nachfolger, Verschieben, Postfach, Fehler beim Download, Speicherverweigerung, konkurrierendem Fenster, Cache-Reparatur, Paketbestand und Offline-Neustart. Getrennter Pfad erfordert eigenen Import. Kein produktives Update von 4901 ausgelöst.
* Bestehende Ponytail-Regeln, keine Hooks oder Spielabhängigkeiten. Lokaler Gitleaks 8.30.1 mit --redact. SkillSpector entfällt ohne Fremdskills. Öffentliche Ergebnisse in [Veröffentlichung](VEROEFFENTLICHUNG.md).

## Messung und Grenzen

Chromium 390 × 844, gleiche neutrale Daten nach Aufwärmen. bench.js mit jeweils 40 Feldaufbauten inklusive DOM-Ersatz und Layout, fünf Blockmittel in ms. 4901 mit umgestelltem Basispfad 4,305 / 4,333 / 4,690 / 6,485 / 5,395, Median 4,69. 4902 mit 3,380 / 3,550 / 4,790 / 4,965 / 3,175, Median 3,55. Streuung und Cloud-Last erlauben keine allgemeine Beschleunigungsaussage. Lighthouse 13.9.1 lokal, Barrierefreiheits-Snapshot Aufstellung 100, Navigation Performance 79 bei 470 ms Total Blocking Time unter paralleler Testlast. DevTools für Installierbarkeit. Keine Verbrauchsdaten.

Keine physische iPhone-Prüfung, keine direkte Messung aller Scrollpositionen, Sondernamen, automatischen Rotationskonstellationen oder aller Transfer- und Finanzfälle. Keine privaten Pakete. Keine 20-Jahres-Simulation. Kalendergrenzen und offene fachliche Entscheidungen siehe Saisonbericht.

## Übergangsprüfung nach zusätzlichem Befund

Mit Seed 4701, fixtures/v2.3.0/neutral-database.zip und bash reports/v4.9.2/run.sh bridge chromium Wechsel, Laden, vollständige Restspielverarbeitung, Vergleich mit Abschlussdatum und Privatkalender, Prüfung aller neuen Ligatermine und erneutes Laden. DE→BR ab 03.01.2028, EN→US ab 17.01.2028, DE→NO ab 31.01.2028. BR→DE und US→EN nach 31.12.2027 jetzt beide ab 10.07.2028. Vorher zweimal Rücksprung auf Juli 2027. EN2 und US unverändert bestanden, Handbuch und Pakete erneut in beiden Browsern bestanden. Die neue Regel betrifft kommende Abschlüsse und repariert keine schon zurückgesprungenen Spielstände.

Ergänzung zum Tabellenlayout mit bash reports/v4.9.2/run.sh reserves chromium sowie webkit. In beiden Engines 320 Pixel, 0, 1, 7 und 14 Tribünenspieler, identische berechnete Spaltenbreiten, zehn Bankplätze, Fitnessstufen an 49/50, 74/75, 89/90 und kein horizontaler Seitenüberlauf. Nur temporär veränderte neutrale Kader.
