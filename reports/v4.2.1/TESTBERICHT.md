# Prüfbericht · 4.2.1 TEST · Build 4201

Kandidat `9e4116016829c5c02141de53e19fc809920f3750` aus `dev/v4.2.1`, basierend auf 4.2.0 TEST.

## Ursache und Korrektur

Die globale Regel `.list-row span { flex: 1 }` erfasste auch den verschachtelten Wappenrahmen. Die automatische Grid-Spur im Wappenrahmen konnte zusätzlich von der intrinsischen Bildgröße bestimmt werden. Bei 390 CSS-Pixeln ragten in Chromium und WebKit mit dem Original-Grafikpaket alle 54 Wappen der drei deutschen Ligen aus ihren Zeilen. Die größte gemessene Bildkante lag bei 237,4 CSS-Pixeln. Das separate Schild erschien zusätzlich zum Wappen.

Die Vereinszeile verwendet feste Spalten für Wappen und Pfeil und eine flexible Textspalte. Die begrenzten Grid-Spuren im gemeinsamen Wappenbaustein halten Bild und Ersatzsymbol innerhalb ihres Rahmens. Die Vereinsauswahl misst 38 × 38 CSS-Pixel. Die anderen Ansichten behalten ihre bisherigen Wappengrößen.

## Ergebnisse

| Prüfung | Beobachtung |
| --- | --- |
| Alle spielbaren Ligen | In Chromium und WebKit je 647 auswählbare Vereine aus 37 Ligen bei 320, 375, 390, 430 und 1440 CSS-Pixeln geprüft. Die 23 Reservevereine des Datenpakets sind weiterhin nicht auswählbar. |
| Original-Grafikpaket 1.4 und Ersatzsymbole | Mit dem nachgereichten Paket 647 Vereinswappen geprüft. Ohne Grafikpaket je 647 gleich große Ersatzsymbole. Keine überstehenden Wappen, Überlagerungen oder horizontalen Überläufe in den Auswahlzeilen und Dialoggrenzen. |
| Formate und lange Namen | Neutrale PNG-, JPEG- und WebP-Bilder mit 1600 × 240, 220 × 1800 und 1200 × 1100 Pixeln sowie ein Ersatzsymbol in beiden Browsern geprüft. Der lange Testname bricht um. Wappenrahmen, Kennzahlen und Pfeil bleiben in der Zeile. |
| Andere Ansichten | Gemeinsame Wappenbausteine in Managerzentrale, Liga, Spielvorbereitung, Transfers, Statistik, Büro und Stadion bei 320, 390 und 1440 Pixeln geprüft. Die Liveticker-Anzeige separat mit neutralen Wappen gerendert. Vereinsprofile verwenden denselben zentral korrigierten Wappenbaustein. Die Trainerangebote enthalten im Angebot selbst keine Wappen. |
| Karriere | Eine auf 4.2.0 erzeugte Spielstandkopie geöffnet. Danach in beiden Browsern eine weitere Karriere über die normale Vereinsauswahl gestartet. |
| Stadionpaket 2.0 | Das private Original mit 194 Vereinszuordnungen und 188 eindeutigen WebP-Dateien unverändert importiert. Das Bayern-Bild in der Stadionansicht der geöffneten Karriere und beim Start der neuen Karriere dekodiert. Ein neutrales Paket mit 194 Zuordnungen ebenfalls geprüft. Das Manifest mit Ziel 4.2.0 bleibt in 4.2.1 gültig. Stadionnamens- und 3D-Logik blieben im Vergleich zum geprüften 4.2.0 unverändert. |
| Daten und Pakettrennung | Original-Datenbank 2.0.3 und Original-Grafikpaket getrennt importiert. Der Soundimport wurde für diesen Layoutfix nicht erneut ausgeführt. An Audiologik, Paketformat und Spielstandschema gab es keine Änderung. |
| Backup | Archiv entpackt und mit dem Kandidaten verglichen. Alle fünf vorhandenen öffentlichen Bildassets stimmen bytegenau mit 4.2.0 überein. Das Spiel-ZIP enthält keine privaten Datenpakete, Bilder oder Sounds. Der öffentliche ZIP-Download wurde bytegenau geprüft. |

Ein physischer iPhone-Test in 4.2.1 bleibt offen.

## Reproduktion

`crest-layout.cjs` benötigt Playwright, einen lokalen HTTP-Server, `FCM_DATABASE`, `FCM_GRAPHICS` und `FCM_STADIUMS_20`. Für das Original `FCM_STADIUMS_ORIGINAL=1` setzen. `crest-formats.cjs` erwartet unter `CREST_FIXTURES` die neutralen Dateien `wide.png`, `tall.jpg` und `regular.webp` mit obigen Maßen. Die Pakete und temporären Testdaten bleiben außerhalb von Git.

[TEST-Workflow](https://github.com/rublmc/FCM-TEST/actions/runs/52280572581)
