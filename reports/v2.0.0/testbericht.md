# Prüfbericht · FC MANAGER 27 v2.0.0 Fresh Edition

Ausgangsbasis ist der veröffentlichte 1.59.0-Stand `e0a7c3eca70075fa4171c3551c7c5b741c45d72c`. Der Teststand dient der Freigabe und liegt ausschließlich auf `dev/v2.0.0` in FCM-TEST. [Test-App mit separatem Speicher](https://691630ca90d88191b94f261cf5bad4db--3000--preview.chatgpt.site/test-v2000/start.html).

## Lokal bestätigte Ergebnisse

| Prüfung | Umfang und Ergebnis |
| --- | --- |
| Navigation und Responsive Design | Je 1.092 Darstellungsprüfungen in Chromium und WebKit, über 39 Einstiege, beide Farbmodi und Dichten, 320, 390, 430, 768, 1024, 1440 CSS-Pixel sowie 844 × 390 im Querformat. Keine gemeldeten horizontalen Überstände des Viewports und keine JavaScript-Ausnahmen im Browserlauf. [Chromium](fresh-chromium.json) · [WebKit](fresh-webkit.json) |
| Module und Unteransichten | Zusätzlich je 30 Unterreiter aufgerufen. Namens- und Positionsfilter, Spielerprofil, individuelle Trainingsplanung, Transferprofil, Verhandlungsfenster für einen verfügbaren vereinslosen Spieler und PWA-Dialog bedient. [Positionsfilter und Spielvorbereitung](zusatzpruefung.json) |
| Layout und Aufstellung | Blöcke verschoben, gespeichert, abgebrochen, zurückgesetzt und erneut geladen. Spielfeld, Bank und Tribüne blieben ein Block. Bestehender Spielertausch getestet. Pointer-Drag in beiden Browsern, Touch-Drag per Chromium-Eingabeemulation. [Chromium](layout-chromium.json) · [WebKit](layout-webkit.json) |
| Lesbarkeit | Gemessene Kontraste für Standardtext, Sekundärtext und aktiven Navigationseintrag in beiden Modi lagen zwischen 6,97:1 und 15,07:1. Die Such-Schaltfläche maß 44 × 44 CSS-Pixel. [Messwerte](oberflaechen-chromium.json) |
| Live-Spiel | Gespielte Partie über 90 Minuten und gesteuertes Pokalspiel über 120 Minuten mit Elfmeterschießen. Torschützen, klassischer Bericht und getrenntes Elfmeterschießen geprüft. Die fixierte Anzeige wurde während einer laufenden Partie geprüft. [Live](live-chromium.json) |
| Spielstände, PWA und Offline | Bestehende installierbare 1.59.0-Shell in Chromium auf 2.0.0 aktualisiert. Aktiver Spielstand, Berichte und persönliche Layouts übernommen. Inaktiver Spielstand bytegleich. Offline gestartet, eine Vorbereitungswoche gespielt, gespeichert und neu geladen. [PWA](pwa-chromium.json) |
| Release-Archiv | 101 Dateien im ZIP, 100 SHA-256-Einträge des Service Workers, JavaScript-Syntax und Bytevergleich bestätigt. 44 geschützte Dateien einschließlich Länderpaketen, Audiodateien, Matchengine, Speicherung und Manifest sind bytegleich. [Paketprüfung](package.json) |

Chromium und WebKit haben auch im [GitHub-Actions-Lauf](https://github.com/rublmc/FCM-TEST/actions/runs/50164858472) für `3e0a107` erfolgreich abgeschlossen.

## Grenzen der Prüfung

Chromium und Playwright-WebKit liefen auf Linux. Installation, Safe Area, Bedienung und Ton auf einem physischen iPhone wurden nicht geprüft. Die Kontrastmessung erfasste repräsentative Grundtexte und Navigationselemente. Die Browserläufe decken die genannten Unterreiter und Interaktionen ab. Seltene Karriere-, Turnier- und Transfervarianten wurden nicht alle bis zum Abschluss durchgespielt.

Alte Ansichts- und Schnellzugriffsdaten bleiben gespeichert. Die individuelle Anordnung des früheren Sammelmenüs hat in der festen Fünf-Bereiche-Navigation kein direktes Gegenstück. Die Layouts innerhalb der weiterhin vorhandenen Module verwenden ihre bisherigen Kennungen.

## Dateien

- [Changelog](changelog.md) · [Neue Modulstruktur](modulstruktur.md) · [Bestandsliste](oberflaechen.tsv)
- [FC_Manager_27_v2.0.0.zip](../../backups/FC_Manager_27_v2.0.0.zip), 3.675.797 Bytes. SHA-256 `44dcd0672ba71523da6a7f3362f9d3cbac7a47a8e35361b66e2f67d0abc40526`
- [166 Browser-Screenshots](FC_Manager_27_v2.0.0_Screenshots.zip) · [Zentrale mobil](today-light-390.png) · [Zentrale Desktop](today-light-1440.png) · [Taktik dunkel](tactics-dark-390.png) · [Spielbericht Desktop](liveticker-light-1440.png) · [Laufende Partie](live-in-partie-dark-390.png) · [Spielvorbereitung](matchprep-light-390.png)
