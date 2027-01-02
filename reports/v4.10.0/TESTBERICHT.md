# Gezielte Abnahme · 4.10.0 TEST

Basis 4.9.3, keine Komplettwiederholung. Testdaten aus fixtures/v2.3.0, kein Nutzerstand. Lokaler Server auf 127.0.0.1:4811 mit test-v41000 und test-v4903. run.sh kombiniert base und den Testnamen, z. B. bash reports/v4.10.0/run.sh catalog chromium. Bildnachweise liegen unter screens. Die neuen Seiten sind in [Trikots](screens/atelier.jpg), [Spielwahl](screens/wahl.jpg) und [Finanzen](screens/umsatz.jpg) zu sehen.

|Prüfung|Befund|
|---|---|
|catalog.js, Chromium|37 von 37 einzeln unter geeigneten Bedingungen gebucht und mit vorgegebenem Tagesplan verarbeitet, einschließlich Stab, persönlichem Sponsor und Saisonfeiern. Bei erneutem Aufruf blieben Budget, Nachrichtenanzahl, geprüfte Effekte und Privatkonto unverändert. Medizin und Vertrag für denselben Spieler kollidieren. Ganztägig verschoben, kostenfrei abgesagt.|
|events.js, Chromium und WebKit|Training, Fanprogramm und Scout parallel. Kondition mit Vertretung neben Sponsoren und Physio. Zweiter Spieler verfügbar, derselbe Spieler blockiert. Öffentliches Training bei Taktik abgelehnt. Führung für 150 € trotz wiederholter Ausführung nur einmal belastet.|
|calendar.js, beide|320, 375, 390, 430 und 1280 CSS-Pixel. Tagesdialog, Woche, Monat, Liste, Terminsuche, Umbuchung, Absage, zweiter unabhängiger Abendtermin, Erinnerung, erneutes Öffnen und Export/Import mit am, pm, ev, ev.|
|shop.js, beide|Alle genannten Breiten. Aktueller und künftiger Sponsor, Änderung Muster, Wochenansicht der Finanzen und dritte Variante vor Anpfiff bis ins Feld. Keine gemessene horizontale Überbreite der getesteten Container.|
|continuity.js, Chromium|Vier Farben, Kragen und drei Muster über alle Sätze, Nationalmodus ohne Sponsor, eingefrorene Wahl, historischer Bericht, Wiederholung ohne zweiten Impuls, save/open einschließlich choice. Der Vergleich erfolgt feldweise, da die Bereinigung die Schlüsselreihenfolge vereinheitlicht.|
|kitbackup.js, Chromium|JSON-Download und Wiederimport mit Trikotdaten und Spielauswahl. Deutschland gegen Frankreich im Nationaltrainerkontext, beide ohne Trikotsponsor. Wahl im Nationalteam und Rückkehr zum unveränderten Verein.|
|switch.js, Chromium|Wechsel innerhalb der neutralen Bundesliga. Eigene Entwürfe und Hauptpartner des ersten Vereins bleiben dort, Zielverein verwendet seine Farben. Privatkonto und Zustand nach Wiederöffnung geprüft.|
|lineup.js aus 4.9.2, beide|Startelf, Positions- und Fitnessdaten, Bank, Tribüne, laufende Partie, Einwechslung und Halbzeit über fünf Breiten.|
|legacy.cjs aus 4.9.3, beide|Aktive und abgeschlossene JSON-Karriere aus 4903 in 41000 importiert. Alte Vormittags- und Nachmittagstermine und Ruhestand erhalten.|
|update.cjs DIRECT=1 mit neutralen Paketen, beide|Cache-Reparatur, beschädigter Download, Speicherfehler, Mehrfenstersperre, kontrollierter Test-Revisionswechsel, Bestände der vier Pakete, Offline-Neustart und 29 Handbuchkapitel. Frühere Erwartung 26 auf 29 angepasst.|
|math.cjs|1.000 fast-check-Fälle mit Seed 41000, 0–46 Spieler, unterschiedliche Zeiträume, Einnahmen und Paarungen. Namensanteile, Wochensummen, Kosten, vom Spieler gewählte Variante und Idempotenz bestanden.|
|balance.js und end.js|Siehe [Balance](BALANCE.md). Zusätzlich USA über Abschluss mit Vertragsablauf, Ligabestand, Wiederöffnung und Schutz gegen doppelten Abschluss.|
|Sicherheit|ESLint für geänderte Module, lokale redigierte Gitleaks-Prüfung. Ein Syntaxfehler im Zwischenstand der Farbwarnung wurde vor Auslieferung korrigiert.|

## Grenzen
Die Gesamtprüfung kombiniert gezielte Nachweise mehrerer Zwischenstände. Keine vollständige Saison mit manueller Durchführung jeder der 37 Arten, keine Vollmatrix aller Abstellungen, Wetterverlegungen, Stadionausbauten und Auslandswechsel. Die Nationalprüfung reicht bis zur Aufstellungswahl. Kein komplett ausgespieltes Nationalturnier. KI ohne eigenen Hauptvertrag bleibt ohne Aufdruck und führt keine individuellen Spieler-Verkaufsbücher. Der Trikotbereich ist bei Sponsoren erreichbar, die Verkaufsansicht bei Finanzen. Das Archiv ist im Designer. Keine zusätzliche Kachel. Kein physisches iPhone, keine privaten Pakete und keine 20-Jahres-Simulation.

Keine belastbare dauerhafte Datenquelle für Assists, explizit öffentliche Wechselstreitigkeiten oder einzelne entscheidende Aktionen gefunden. Diese erhalten keinen separaten Zuschlag. Lokale Spielerbekanntheit wird durch Leistungen, Einsätze im Nationalteam und tatsächliche Veranstaltungen angenähert. Die vorhandene Ligaformel gibt das Geld vor. Kurzfristige Impulse verändern Absatz und Mix bei gegebenem Netto. Wochen ohne neu gebuchte Erlöse können daher bei null liegen. Das Modell stellt keine zusätzliche Umsatzquelle dar. Brutto und Stückkosten sind eine Aufschlüsselung, keine eigenen Kontobewegungen.

## Werkzeuge und Leistung
Node 24.22.3, Playwright 1.57.0, Chromium 156.0.8078.79, WebKit Playwright-Build 2227, ESLint 9.39.5, fast-check 4.5.3, Gitleaks 8.30.1. Die vorhandenen kompakten Projektregeln gelten ohne Hooks. Keine Fremdskills, daher kein SkillSpector. Keine Cloud-Telemetrie oder externen Leistungsmessungen. Lokale Geometrie, Laufzeit und Datenumfang direkt gemessen. Keine separate Lighthouse- oder DevTools-Installation. Keine neue Laufzeitabhängigkeit.

100 Projektionen der Vereinsansicht mit neutralem Kader dauerten in einem Chromium-Lauf 38 ms, ohne DOM und ohne Laden. 1.000 zufällige Rechenprüfungen einschließlich Testlogik dauerten etwa 1,05 s. Zusätzlicher lokaler Kandidatenumfang gegenüber 4.9.3 rund 36 kB. Fünfsaisonlauf rund 9,8 k Zeichen Vereinsdaten nach dem letzten Übergang. Keine allgemeine Aussage über die Gerätegeschwindigkeit.

## Persönliche Prüfung
1. Auf dem iPhone den separaten TEST öffnen, nur eine JSON-Kopie importieren und Einstellungen prüfen.
2. Fan-Tag mit regulärem Training kombinieren, parallel einen Scout einplanen, einen Spieler doppelt buchen versuchen.
3. Unter Sponsoren die drei Sätze ändern, das Ausweichtrikot vor Anpfiff wählen, live und in der Pause prüfen.
4. Nach einem Ligaabschluss und einer abgerechneten Woche die Varianten und Spielernamen unter Finanzen vergleichen.
5. Speichern und nach vollständiger Installation offline neu öffnen.
