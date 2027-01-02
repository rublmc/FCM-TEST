# Gezielte Abnahme 4903
Grundlage 7517438, ausführbarer Stand a10fbce. Neutrale Daten, getrennte lokale Pfade test-v4902 und test-v4903 auf 127.0.0.1 Port 4811. Playwright 1.57, Chromium 156.0.8078.79, WebKit 2227, Node 24.22.3. Kein physisches iPhone. Gültige Nachweise aus [4902](../v4.9.2/TESTBERICHT.md) für unveränderte Komponenten übernommen.

## Ergebnisse
- Chromium und WebKit, 320, 375, 390, 430 und 1280 Pixel. Woche, Terminliste, Monat und Buchungsdialog ohne gemessenen horizontalen Überlauf. 390er Screenshots visuell geprüft. Drei Cheftrainertermine am selben Tag, parallele Sichtung, unzulässige zweite Abendverpflichtung, Alternative, Verschiebung, Absage, Zentrale, Erinnerung, Speicherung, unabhängiger JSON-Import und Wiederöffnung bestanden. WebKit erreichte zuerst beim Absageklick das Testlimit 7,5 s. Wiederholung mit 45 s bestanden. Keine Latenzgarantie.
- Kontrollierte Liga-Anstöße ohne Zeit sowie 10.30, 15.30, 17, 18 und 20.30 Uhr. Nach Verschiebung auf 17.30 entfiel der Nachmittagstermin kostenfrei. Jahreswechsel mit zweimaligem Aufruf und genau einmal 15.000 € Kosten. Training ohne Vertretung blockiert, Co-Trainer, Abwesenheit und Fitnesstrainer geprüft. Drei Lagertage mit allen Fenstern, Scout parallel, genau einmal 2.500 € Vereinskosten. Sprach- und Trainerkurs über UI, Abend in Vorschau und nach Laden. Bei nachträglichem Nationalspiel Pflichttermin ohne neue Kosten verschoben. Freundschaftsspiel und Doppelbuchung in Chromium geprüft. Kein separater End-to-End-Lauf für jede Pokalrunde oder private Sponsorart.
- Fünf kontrollierte Vereinswechsel mit Saisonabschluss und erneutem Laden in Chromium über bridge.js bestanden. DE–BR, BR–DE, EN–US, US–EN, DE–NO. Gemeinsame Kalendergrenzen siehe KALENDER.md.
- Übernahme von unabhängigen 4902-JSON-Kopien mit am und pm in aktiver und abgeschlossener Karriere. Agenda, Spieler, Klubs, Spielplan, Finanzen, Taktik, Personal, Karriere und Sponsoren nach Reexport verglichen. Handbuch mit 26 Kapiteln und vier neutralen Pakettypen bestanden. Keine privaten Originalpakete.
- In beiden Browsern 11 Startspieler, 10 Bankplätze, 0/1/7/14 Tribünenspieler, Live-Fitness vor und nach Wechsel und in der Pause. Kein Eingriff in team.js, Positionsfarben, Stärke, Regeneration oder Saisonmodell.
- Lokaler simulierter Folgebuild 4903a, Postfach, Verschieben, Neustart, Direktinstallation, beschädigter Download, Cache-Reparatur, verweigerte Speicherung, zweite Registerkarte und Paketbestand. Beide Engines bestanden. Separater öffentlicher Pfad mit eigenem Speicher. Kein automatischer Umzug zwischen TEST-Pfaden.
- ESLint 9.39.5 für geänderte JS-Module auf undefinierte Namen, unerreichbaren Code, doppelte Schlüssel und Parameter. Vorhandenes globales pako aus index.html explizit berücksichtigt, danach ohne Befund. fast-check 4.5.3 (MIT, npm, pure-rand 7.0.1) mit Seed 4903 je 500 Fälle für Intervallzuordnung, Speicherreihenfolge und Vertretung bestanden. Ohne Installationsskripte im isolierten Prüfverzeichnis, keine neue Spielabhängigkeit. Ponytail laut AGENTS, keine Hooks. Gitleaks 8.30.1 redigiert. Keine Fremdskills, keine zusätzliche DevTools-Installation. Kein konkreter Engpass für einen neuen Lighthouse-Lauf. Keine Verbrauchsdaten oder 20-Jahres-Simulation.
- Monatsprojektion Juli 2026 in Chromium, zwei Termine, ein Warmup-Block, fünf Blöcke à zehn Aufrufe ohne DOM-Aufbau. 4902 mit gleicher measure.js und alter base 0,40 / 0,43 / 0,45 / 0,48 / 0,22 ms, Median 0,43. 4903 0,71 / 0,72 / 0,40 / 0,32 / 0,27 ms, Median 0,40. Keine belastbare Beschleunigung ableitbar.

## Reproduktion
Ab Repository-Stamm. PW, NODE_PATH und WK auf bestehendes Playwright und pw_run.sh setzen, Chromium unter /usr/bin/chromium. TMPDIR im nicht versionierten Prüfverzeichnis direkt unter dem Stamm. Nur in Testkopie ausführen, da Screenshots neu entstehen.

    D=reports/v4.9.3
    F=reports/v4.9.2
    for b in chromium webkit; do
      for t in calendar course conflicts staff lineup reserves; do bash $D/run.sh "$t" "$b"; done
      node $D/legacy.cjs "$b" 4903 4902
      # help.cjs mit __dirname unter reports/v4.9.3 nutzt ../v4.9.1/muster
      cp $F/help.cjs "$D/help.cjs"
      SITE=http://127.0.0.1:4811/test-v4903/ node "$D/help.cjs" "$b"
    done
    for t in friendly bridge measure; do bash $D/run.sh "$t" chromium; done
    python3 reports/v4.8.0/stadium.py "$TMPDIR/st48.zip"
    node $D/update.cjs chromium "$TMPDIR/st48.zip"
    DIRECT=1 node $D/update.cjs webkit "$TMPDIR/st48.zip"
    npm install --prefix "$TMPDIR/qa" --ignore-scripts --no-audit --no-fund --save-exact fast-check@4.5.3 pure-rand@7.0.1
    NODE_PATH="$TMPDIR/qa/node_modules" node $D/rules.cjs
    NODE_PATH="$ESLINT_MODULES" node $D/lint.cjs candidates/v4.9.3/{kernel,development,personal-view,club,match,manual,release,app,career,app-update,sw}.js
