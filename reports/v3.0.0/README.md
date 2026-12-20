# FC Manager 27 · Designprototyp 3.0.0

Phase 1 im Branch dev/v3.0.0-prototype. Projektverzeichnis [prototypes/v3.0.0](../../prototypes/v3.0.0). Das Verzeichnis und ZIP für Version 2.3.3 sind gegenüber 91237f8 identisch. Die persönliche Vorschau läuft mit dem eigenen Pfad test-v3000 und fiktiven Daten.

- [Ansichtenmatrix und Integrationsbezug](../../prototypes/v3.0.0/ZUORDNUNG.md)
- [Vergleich mit den Designvorlagen](ABWEICHUNGEN.md)
- [Prototyp-ZIP](../../backups/FC_Manager_27_v3.0.0_Designprototyp.zip)
- [SHA-256](../../backups/FC_Manager_27_v3.0.0_Designprototyp.zip.sha256)

## Tests

Chromium und WebKit prüften jeweils 136 Kombinationen aus 17 Hauptansichten und acht Viewports. Darunter 320, 375, 390, 430 und 480 CSS-Pixel im Hochformat und 1280 × 720, 1440 × 900 und 1920 × 1080 am PC. Geprüft wurden Seitenaufbau, fehlende Ressourcen, Navigation, JavaScript-Ausnahmen und die Breite des Dokuments. Dazu kamen 51 Unteransichten pro Engine. Touchprüfungen umfassten Menü, Profile, Suche, Beobachtungsliste, Positionswechsel, zehn Bankplätze, fünf Stadiumbeispiele mit identischer Kapazität in beiden Ansichten, Start des Beispielspiels, pausierte Halbzeit, Auswahl der Ansprache, Soundoption, kompaktes Layout, Umsortieren und lokalen JSON-Download. Das ZIP wurde bytegleich gegen die Quelldateien geprüft.

Die Referenzbilder wurden vor der Umsetzung angesehen und mit 390-Pixel-Browseraufnahmen verglichen. Desktop-Aufnahmen wurden separat gesichtet. Aufgefallen waren umgebrochene Tabellenzahlen und eine Schnellaktion in einer zweiten Reihe. Nach Korrektur folgten erneute Screenshots und Browserläufe. Bei der letzten Sichtung bekam der mobile Live-Ticker mehr Breite und seine vier Aktionen ein zweizeiliges Raster. Der visuelle Abgleich bezieht sich auf den tatsächlich gezeigten Beispielzustand, nicht auf jedes Dialog- oder Datenszenario.

Die Messdaten stehen in [chromium.json](chromium.json) und [webkit.json](webkit.json). Zur Wiederholung mit vorhandenem Playwright und laufendem Testserver `node reports/v3.0.0/check.mjs` bzw. `ENGINE=webkit node reports/v3.0.0/check.mjs` ausführen. Die Variable FCM_PREVIEW kann auf einen anderen Testpfad gesetzt werden. Chromium verwendet in dieser Umgebung /usr/bin/chromium. Ein physisches iPhone wurde nicht getestet.

## Browseraufnahmen

Die Smartphone-Bilder zeigen die ganze Seite. Die fixierte Navigationsleiste befindet sich im tatsächlich sichtbaren oberen Bildschirmabschnitt der Aufnahme. Das Paket enthält 17 Smartphone-Bilder und 18 PC-Bilder. Die Screenshots werden getrennt vom Prototyp-Paket ausgeliefert.

| Entwurf | 390 px | PC |
|---|---|---|
| Managerzentrale B | [Bild](screenshots/home-390.png) | [1280 px](screenshots/home-1280.png) · [1440 px](screenshots/home-1440.png) · [1920 px](screenshots/home-1920.png) |
| Kader | [Bild](screenshots/squad-390.png) | – |
| Taktik | [Bild](screenshots/tactics-390.png) | [1280 px](screenshots/tactics-1280.png) · [1440 px](screenshots/tactics-1440.png) · [1920 px](screenshots/tactics-1920.png) |
| Training | [Bild](screenshots/training-390.png) | – |
| Transfers | [Bild](screenshots/market-390.png) | [1280 px](screenshots/market-1280.png) · [1440 px](screenshots/market-1440.png) · [1920 px](screenshots/market-1920.png) |
| Spielvorbereitung | [Bild](screenshots/prep-390.png) | – |
| Live-Spiel | [Bild](screenshots/live-390.png) | [1280 px](screenshots/live-1280.png) · [1440 px](screenshots/live-1440.png) · [1920 px](screenshots/live-1920.png) |
| Spielauswertung | [Bild](screenshots/report-390.png) | – |
| Wettbewerbe | [Bild](screenshots/league-390.png) | – |
| Büro | [Bild](screenshots/office-390.png) | – |
| Finanzen | [Bild](screenshots/finance-390.png) | [1280 px](screenshots/finance-1280.png) · [1440 px](screenshots/finance-1440.png) · [1920 px](screenshots/finance-1920.png) |
| Sponsoren | [Bild](screenshots/sponsor-390.png) | – |
| Stadion | [Bild](screenshots/stadium-390.png) | [1280 px](screenshots/stadium-1280.png) · [1440 px](screenshots/stadium-1440.png) · [1920 px](screenshots/stadium-1920.png) |
| Jugend und Scouting | [Bild](screenshots/academy-390.png) | – |
| Kalender | [Bild](screenshots/calendar-390.png) | – |
| Einstellungen | [Bild](screenshots/settings-390.png) | – |
| Start | [Bild](screenshots/start-390.png) | – |
