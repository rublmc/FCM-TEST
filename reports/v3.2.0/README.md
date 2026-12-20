# FC MANAGER 27 · 3.2.0 TEST

[Changelog](../../candidates/v3.2.0/README.md) · [Integrationscheckliste](../../candidates/v3.2.0/ZUORDNUNG.md) · [Fortschritt](STATUS.md) · [Browserbilder](screens/) · [ZIP](../../backups/FC_Manager_27_v3.2.0.zip)

Der Kandidat führt die Integration aus 3.1.0 fort. Die Ausgangscommits 16fa1007294ad797d5c1eb03c2d691ed96bc1a7f, d5ef12eb974cfb33a15cffadcf38ff695b04af48 und 91237f87bc78733d275a53869bd4da5b0b0f0a34 wurden gegen die angegebenen GitHub-Branches geprüft. Die Designdateien und früheren Kandidaten und ZIPs liegen weiter in der Historie und im Branch. Sichtbare Ergänzungen betreffen Beschriftungen, Mannschaftsaktionen sowie Anordnung und Umbruch variabler Inhalte. Schrift, Akzentfarben, Navigation, Kopfzeile und Managerzentrale B stammen aus dem freigegebenen Design.

## Darstellungsfehler

**002 · Vereinswappen.** Die Baseline berechnete für das Vereinsbild in der Kopfzeile 35 × 40 CSS-Pixel mit dem Standardwert object-fit fill. Damit wurden Bilder mit anderen Proportionen verzerrt. 3.2.0 verwendet einen nicht schrumpfenden Wappenrahmen, ein zentriertes Bild mit object-fit contain und ein SVG-Ersatzwappen. Bilddateien einschließlich transparenter Ränder bleiben vollständig erhalten. Die Komponente deckt Wappen im Startbereich, bei der Vereinswahl, in der Zentrale, Tabelle, im Profil und in den Musteransichten ab. Testbilder umfassten quadratische, runde, breite, schmale, hochformatige und transparente Motive. Ein fehlendes Bild löste die Ersatzanzeige aus. Ein importiertes Wappen aus dem neutralen Paket wurde über seine unveränderte Blob-Ressource dekodiert. [Messwerte der Baseline](baseline.json) · [Darstellung 320 px](screens/crest-aspects-320.png) · [Import](screens/crest-imported.png)

**003 · Nachrichten.** Synthetische Langtexte reproduzierten in 3.1.0 einen horizontalen Überlauf des Dialogs von 34 CSS-Pixeln und schoben seinen Schließknopf bei 320 × 568 auf y = 931 px. Die Dokumentbreite selbst blieb in diesem Referenzfall bei 320 px. Der ursprünglich gemeldete Überlauf der gesamten Seite ließ sich mit diesen Daten nicht nachstellen. Nachrichten verwenden jetzt begrenzte Spalten mit Umbrüchen. Der scrollbare Titelbereich lässt den Schließknopf oben sichtbar. Die Nachricht wird im Dialog vollständig angezeigt, der Vorschautext in der Zentrale bleibt begrenzt. Ein Ereignis aus dem Kern aktualisiert Zähler und Inhaltsbereich bei neuen Nachrichten. Einzel- und Mehrfachereignisse mit 2.000+ durchgehenden Zeichen, Dialog und Lesestatus wurden bei 320 px geprüft. [Langtext](screens/message-long-320.png)

## Mannschaftsmanagement

Der Export team in kernel.js nutzt den vorhandenen GameState. Die lesenden Projektionen liefern Werte statt veränderbarer Spielobjekte. Die bestehende Potenzialfunktion speichert intern einen Wert im übergebenen Objekt, daher wird ihr für die Anzeige eine flache Spielerkopie übergeben. Schützen werden ohne Initialisierung eines fehlenden Standards-Objekts angezeigt. Mannschaftsgespräche, Rollen, Taktikvorlagen, automatische Aufstellung, Ausfallregeln und Training verwenden die alten Funktionen. Für den Aufstellungswechsel wurde der Zweig für Live-Auswechslungen aus dem Auszug genommen. Die vor dem Spiel gültigen Wechselregeln bleiben in diesem Kandidaten erhalten. Tagesausführung des Trainings dient nur dem kontrollierten Kernvergleich und ist über die Oberfläche nicht aufrufbar.

Spielerauswahl ist durch Tippen oder Mausziehen möglich. Der Formationseditor kennt die bestehenden Positionsgrenzen und den festen Torwart. Die Einstellung zur Delegation ist wie bei 2.3.3 eine lokale Einstellung. Taktiken, Rollen, Aufstellung und Trainingsplan sind im Spielstand gespeichert. Individuelle Modulanordnungen liegen getrennt im Testprofil und können auf Standard zurückgesetzt werden. Vertragsinformationen stehen im Kader. Verhandlungen, Transferaktionen und Live-Wechsel bleiben der späteren Integration vorbehalten. Die Trainingslogik der Ausgangsversion bietet Mannschaftsplanung und individuelle Trainingswerte. Eine zusätzliche Planung je Spieler wurde nicht eingeführt.

## Abnahme und Nachweise

| Bereich | Ergebnis |
|---|---|
| Prototyp, Baseline, frühere Kandidaten | GitHub-Commits geprüft. Inhaltsvergleich gegen 16fa100 ergab keine Änderungen an den früheren Kandidaten, Berichten und dem Prototyp. |
| Wappen und Nachrichten | Wappenformen, Transparenz, importiertes Wappen, Ersatzanzeige, dynamische Nachrichten, Langtext, Knopfposition und Dokumentbreite geprüft. Zählerzustände 0, 1, 3, 9, 10, 99 und 100 wie zuvor geprüft. |
| Kader und Profile | Anzahl, Suche, Positionsfilter, Sortierung, Öffnen und Schließen und Ausfallstatus in beiden Browsern geprüft. Jede seltene Profilvariante und jedes Gesprächsergebnis wurden nicht einzeln durchgespielt. |
| Kaderaufstellung und Taktik | 11 + 10, Tausch, Tribüne, Abbruch, verschobene Formation, Autoaufstellung, doppelte Belegungen, Verbot der Nominierung bei Ausfall, Expertenfelder, Rolle, Taktikvorlage, Kapitän und Elfmeterschütze geprüft. Reale Gerätegesten sowie jede Kombination von Rolle, Standards und Gegnerwahl bleiben ungeprüft. |
| Training | Co-Trainer-Vorschlag, Standardplan, manuelle Einheiten, Erhalt nach Neustart sowie sechs Trainingstage mit identischem Zustand und Zufallsstart geprüft. Spieler, Training, Chemie und Taktik stimmen mit 2.3.3 überein. |
| Spielstand und Speicherung | Initiale Karriere mit gleichem Seed stimmt bis auf coreVersion mit 2.3.3 überein. JSON aus 2.3.3 und 3.1.0 getrennt importiert. Spieler, Vereine, Tabellenbasis, Zeitplan, Aufstellung, Taktik und Training nach Laden verglichen. Geänderte Mannschaftsdaten und Layout nach Neustart geprüft. Fehlerhaftes JSON abgewiesen. |
| Versionstrennung | IndexedDB fcm27-test-3200 und fcm27-test-3200-packages. Fallback fcm-test-3200:. Alte Spielstände nur als ausgewählte Kopien. Vorhandener 2.3.3-Testslot wurde bytegleich verglichen. |
| Visualisierung | Chromium und WebKit, 320, 375, 390, 430, 480, 1280 × 720, 1440 × 900 und 1920 × 1080. Start, Zentrale, Büro, Kader, Taktik, Training, Stadion, Einstellungen und Live-Vorschau ohne Seitenüberlauf oder erfasste JS-Ausnahme. Repräsentative Browserbilder visuell mit 3.0.0 und 3.1.0 verglichen. Unterschiedliche Vereins- und Spielerdaten wurden berücksichtigt. |
| Offline und ZIP | 27 Dateien, 1.173.106 Bytes. CRC, Dateiliste, Bytes und SHA-256 geprüft. Entpackte Version separat über HTTP gestartet. Offline-Protokoll verlinkt. |
| Physisches iPhone | Ausstehend. Die WebKit-Prüfung erfolgte auf Linux. |

[Chromium Regression](chromium.json) · [WebKit Regression](webkit.json) · [Mannschaft Chromium](team-chromium.json) · [Mannschaft WebKit](team-webkit.json) · [Offline-Protokoll](offline.txt)

## Offene Integration

Spielzeitfortschritt, Spielvorbereitung, Live-Spiel und Halbzeit-Audiopause, Auswertung, Transfermarkt, Verhandlungen, Wettbewerbsverwaltung, Finanzen, Sponsoren, Stadionausbau, Jugend, Scouting, Kalender sowie weitere Büro- und Einstellungsfunktionen bleiben für spätere Aufträge offen. Die Vorschauaktionen bearbeiten nur den Vorführzustand. Für die spätere Spieltagsintegration empfiehlt sich ein schrittweiser Vergleich zwischen den echten Aufstellungen, den Spielerwechseln während des Spiels und den Daten im Spielbericht. Gesten, große Wappenpakete und die Nachrichtendarstellung können bei der persönlichen iPhone-Abnahme mit ausgewählten Kopien nochmals geprüft werden.

## Reproduktion

Die Testdateien verwenden die vorhandene Playwright-Installation. Chromium wird unter /usr/bin/chromium erwartet. BASE verweist auf den Testserver mit test-v2303/, test-v3100/ und test-v3200/. Der Serverstopp-Test verwendet CANDIDATE mit dem vollständig entpackten ZIP. Das Script team-check.cjs ergänzt Spielzustands-Hooks ausschließlich in seinem eigenen isolierten Browserkontext. Die Hooks befinden sich nicht im Paket.

    node reports/v3.2.0/check.cjs chromium
    node reports/v3.2.0/team-check.cjs chromium
    node reports/v3.2.0/crests.cjs chromium
    node reports/v3.2.0/legacy-copy.cjs chromium
    node reports/v3.2.0/baseline-check.cjs
    node reports/v3.2.0/disconnect.cjs

Für den zweiten Durchlauf chromium durch webkit ersetzen, außer bei baseline-check.cjs und disconnect.cjs. Der Auszug ist via reports/v3.2.0/extract.cjs mit den Audit-Modulen acorn und eslint-scope reproduzierbar. cache.py aktualisiert die Dateiprüfsummen des Service Workers. Der isolierte Offlinecache prüft 24 Ressourcen.
