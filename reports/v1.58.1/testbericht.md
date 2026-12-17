# FC MANAGER 27 v1.58.1 · Klassischer Spielbericht

Der Kandidat basiert auf dem veröffentlichten Stand 1.58.0, Commit [`ebd5ae27`](https://github.com/rublmc/FCM/commit/ebd5ae27d3230109790b95732305c527e08b4cf2). Das Overlay liegt in `candidates/v1.58.1-release/` auf `dev/v1.58.1` in FCM-TEST. [Persönliche Test-App](https://691630ca90d88191b94f261cf5bad4db--3000--preview.chatgpt.site/test-v1581/start.html).

Torschützen stehen unter dem Ergebnis in Heim- und Gastspalte. Der Bericht übernimmt Namen, Minuten und bekannte Strafstoß- und Eigentorvermerke aus den Torereignissen und Tickerzeilen. Das Elfmeterschießen steht getrennt vom Spielstand. Die klassische Tabelle zeigt die erfassten Werte. Fehlende Werte erscheinen mit einem Strich. Für Fouls speichert der bisherige Spielablauf keine vollständigen Zähler. Bei alten Berichten kann die Torliste lückenhaft sein.

Die sichtbaren xG-Daten, die Chancenmodell-Tabelle, Phasenauswertung und Rollenstatistik entfallen. Die klassische Spielanalyse und die Taktikbilanz mit Ergebnissen und Ballbesitz bleiben verfügbar. Interne Berechnung, gespeicherte Chancenwerte und Spielstandformat bleiben erhalten.

| Prüfung | Bestätigtes Ergebnis |
| --- | --- |
| Klassischer Bericht | Chromium und WebKit, je 16 Kombinationen aus 320, 390, 768 und 1440 CSS-Pixeln, beiden Designs und Größen. Keine gemessenen horizontalen Überstände. Geringster gemessener Kontrast der neuen Statistik und Minutenzeilen 7,83:1. [Chromium](berichte-chromium.json), [WebKit](berichte-webkit.json) |
| Tore und Archiv | 0:0, Doppeltorschützen, Heim- und Gastzuordnung, Strafstoß, Eigentor, 45+3 und 90+4, Treffer in Minute 112, fehlende historische Namen und Minuten sowie gespeicherte Berichte nach Neuladen. [Berichtstest](berichte-chromium.json) |
| Liveticker und Layout | Echtes Auswärtsspiel über 90 Minuten und gesteuertes Pokalspiel über 120 Minuten mit getrenntem Elfmeterschießen. Die 1.58.0-Layout-Regression bestätigte 336 Ansichtsprüfungen einschließlich Taktik und Schnellnavigation. [Live](live-chromium.json), [Layout](layout-chromium.json) |
| PWA, Offline und Datensicherheit | Chromium aktualisierte mit vorhandenem Spielstand von 1.58.0 auf 1.58.1. Aktiver Spielstand, ältere Berichtsdaten, Modellwerte und Layout-Vorgaben wurden übernommen. Ein weiterer Spielstand blieb bytegleich. Offline-Start, Fortschritt, erneutes Laden und getrennte Testdatenbank bestätigt. [PWA](pwa-chromium.json) |
| Spiel-ZIP | JavaScript-Syntax, 98 Cache-Prüfsummen, 99 ZIP-Einträge und deren Dateiinhalte geprüft. Produktionsmanifest und Installationsidentität sind bytegleich. [Prüfsummen](package.json) |

Beide Jobs des [GitHub-Actions-Laufs](https://github.com/rublmc/FCM-TEST/actions/runs/50131491199) für Kandidat `584b72a` waren erfolgreich.

Die Tests liefen in Browsern. Eine physische iPhone-Installation wurde für diese Version nicht geprüft. Die vier [Screenshots](screenshots/) zeigen den Browser mit einem gezielt angelegten Testbericht.

[FC_Manager_27_v1.58.1.zip](../../backups/FC_Manager_27_v1.58.1.zip) enthält ausschließlich Spieldateien. SHA-256 `56deb74c967f8ae82a8f3385f9e8d6c5fbb8796084cecd81ecd3f694effc18e3`.
