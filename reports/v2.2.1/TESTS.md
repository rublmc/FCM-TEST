# Testbericht v2.2.1

Ausgangsbasis war der veröffentlichte Commit `bcb91c1b6458f36b26a062bd01991607b69441a2`. Build und Archiv wurden am Entwicklungscommit `859de344d051d9d35808da706829f99cf75af9f6` abgeglichen. Die Browserläufe verwendeten getrennte, fiktive oder eigens für Tests erzeugte Daten.

| Prüfung | Beobachtung |
| --- | --- |
| JavaScript, Bestand und ZIP | JavaScript-Syntax geprüft. 75 Dateien im ZIP, davon 74 mit einzeln geprüften Service-Worker-Hashes. ZIP lässt sich vollständig und fehlerfrei entpacken. Download von GitHub stimmt Byte für Byte überein. |
| Responsive Oberflächen | 188 geprüfte Kombinationen aus Navigation, Breite und Farbmodus pro Browser. Getestet bei 320, 375, 390, 402, 430, 768, 1024 und 1440 CSS-Pixeln. Kein globaler horizontaler Überlauf bei den aufgezeichneten Ansichten. |
| Vorher-Nachher | 56 echte Chromium-Aufnahmen. Sieben Ansichten, beide Versionsstände und Farbmodi, 390 und 402 CSS-Pixel. |
| Kader und Taktik | Namens- und Positionsfilter, Spielerprofil, Touch- und Mauswechsel, zehn Plätze auf der Bank, verschiebbarer Aufstellungsblock, Nummern, Torwartfarbe und langer Name geprüft. |
| Spiel und Halbzeit | Halbzeit über laufende Simulation erreicht. Eine Startschaltfläche, gesperrt bis zur Auswahl. Zweite Halbzeit ohne Zusatzwartezeit bei ausgeschaltetem Ton. Klassische Statistik und Aufstellungsreiter geprüft. Mit der fiktiven Welt aus 37 Ligen wurde ein kompletter Ligaspieltag ausgeführt. |
| Grafikpakete | Altpaket, gemeinsames Stadionmotiv, PNG/JPEG/WebP, Vereinsfarbe, abgelehnte beschädigte Datei, abgelehnte ungültige Farbe, Wappenerhalt, neutrale Ersatzgrafik und erneuter Import geprüft. |
| Audio | Mit neutralen Signalen geprüft. Bevorzugte Zuordnung für Sound 242, Auswahlwechsel, Vereins- und Seitenrouting, Audioende, Überspringen, ausgeschalteter oder blockierter Ton und nicht blockierende Stadionatmosphäre. |
| Spielstände und PWA | In Chromium wurde der Updatepfad 2.2.0 → 2.2.1 mit aktiver und inaktiver Karriere, kompakter Darstellung und drei Pakettypen geprüft. Die inaktive Karriere blieb bytegleich, die aktive Karriere und Aufstellung blieben inhaltlich erhalten. JSON-Export lieferte eine Datei. Die Wiederherstellung erzeugte eine unabhängige Kopie. |
| Offlinebetrieb | In Chromium und WebKit wurde der lokale HTTP-Server nach dem Precache beendet. Die Anwendung lud erneut, erkannte drei installierte Pakete und spielte die lokalen MP3- und WAV-Testdateien ab. WebKits simulierte Offline-Umschaltung lieferte einen internen Browserfehler. Der getrennte Test mit abgeschaltetem Server war erfolgreich. |

Die aufgezeichneten Viewports sind Browseremulationen. Ein physisches iPhone, die installierte iOS-PWA mit App-Wechsel und Hintergrund-Audio sowie die Originalaufnahme 242 wurden nicht getestet. Der Bildvergleich beurteilt die Struktur der sieben genannten Ansichten. Eine separate visuelle Abnahme aller Unterdialoge und Randfälle steht noch aus.

Die Referenz zeigt eine Fotovorlage, Porträts und Beispielwerte. Die Testversion verwendet eine neutrale Illustration, keine Porträts und die vorhandene Stärke-Skala. Eine automatisierte WCAG-Kontrastprüfung sämtlicher dynamischer Ansichten wurde nicht durchgeführt. Es gab keine neue Langzeitsimulation.

## Einzelergebnisse

GitHub Actions hat den Kandidaten in Chromium und WebKit erfolgreich geprüft. [CI-Lauf 50472712888](https://github.com/rublmc/FCM-TEST/actions/runs/50472712888)

- [Chromium-Oberflächen](surfaces-chromium.json), [WebKit-Oberflächen](surfaces-webkit.json)
- [Redesign-Funktionen Chromium](redesign-chromium.json), [Redesign-Funktionen WebKit](redesign-webkit.json)
- [Grafik- und Paketimport Chromium](packages-chromium.json), [Grafik- und Paketimport WebKit](packages-webkit.json)
- [Audioregression Chromium](audio-chromium.json), [Audioregression WebKit](audio-webkit.json)
- [Offline Chromium](offline-chromium.json), [Offline WebKit](offline-webkit.json)
- [Migration](migration.json), [Kompletter Ligaspieltag](fictional-match.json)
- [ZIP-Integrität und Dateiliste](package.json)
