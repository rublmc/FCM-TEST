# Testbericht – FC MANAGER 27 2.0.2

Der Kandidat [da9f395](https://github.com/rublmc/FCM-TEST/commit/da9f3956b1632e7fa64ec047f50e4f206d32e1d5) hat den [GitHub-Testlauf 50264964405](https://github.com/rublmc/FCM-TEST/actions/runs/50264964405) in Chromium und WebKit bestanden. Das ZIP wurde zusätzlich über seinen direkten GitHub-Link geladen und bytegenau mit dem geprüften Archiv verglichen.

| Prüfung | Ergebnis |
| --- | --- |
| JavaScript-Syntax, Service-Worker-Manifest und Asset-Versionen | Bestanden |
| Aufstellung und Kader | 11 Starter, 10 Ersatzspieler, 21 eindeutige Nominierungen. Elfter Bankplatz und gesperrter Spieler abgewiesen. Freie Plätze bleiben möglich |
| Manuell, Automatik und Co-Trainer | Bestanden. Bewegungen zwischen Spielfeld, Bank und Tribüne geprüft |
| Einwechslungen | Manueller Wechsel, automatischer Verletzungswechsel und KI-Wechsel über Bankplatz zehn bestätigt. Der Test mit dem Live-Button ließ anschließend Platz zehn frei erscheinen |
| Spielarten | Liga, Nachholspiel, nationaler Pokal, Champions League, Europa League, Conference League, Nationalmannschaft und Freundschaftsspiel im Liveticker geprüft. Jugend-Kaderauswahl, Konferenzanzeige und Nationalmannschafts-Schnellauswahl separat geprüft |
| Wechselgrenzen | 5 je Mannschaft im Pflichtspiel, 6 in der getesteten Pokalverlängerung. Im Freundschaftsspiel weiterhin 11 für den Spieler und 7 für die KI |
| Raster und Modulanordnung | Chromium und WebKit bei 320, 390, 560, 768 und 1440 CSS-Pixeln. Dunkel, hell, normal und kompakt geprüft. Bank, Spielfeld und Tribüne bleiben gemeinsam verschiebbar. Mit Touch und Maus am zehnten Platz geprüft |
| Update von 2.0.0 und 2.0.1 | Zwei getrennte Chromium-Updates mit je 37 geladenen Ligen. Die sieben bzw. neun vorhandenen Nominierungen und die Startelf bleiben erhalten. Nur freie Plätze ergänzt. Inaktive Spielstände blieben bytegleich |
| PWA, Offline und Layout | Separater Test-Scope und leere Testspielstandliste auf demselben Ursprung bestätigt. Offline-Start, Fortschritt, Speichern und Laden sowie gespeicherte Layouts geprüft |
| ZIP | 101 Spieldateien und 100 Prüfsummen im Service-Worker-Manifest. CRC, Dateiliste, Dateiinhalte und Versionen geprüft |

Die Prüfung erfolgte gezielt mit Browseremulation und automatisierten Spielabläufen. Ein physisches iPhone und Langzeitsimulationen waren nicht Teil der Prüfung.

- [Chromium-Ersatzbank](bench-chromium.json) und [WebKit-Ersatzbank](bench-webkit.json)
- [Live-Spiel und Wettbewerbsarten](live-chromium.json)
- [PWA von 2.0.0](pwa-from-2.0.0-chromium.json) und [PWA von 2.0.1](pwa-from-2.0.1-chromium.json)
- [Screenshots](screenshots/) und [ZIP-Prüfung](package.json)
- [Direkter ZIP-Download](https://raw.githubusercontent.com/rublmc/FCM-TEST/dev/v2.0.2/backups/FC_Manager_27_v2.0.2.zip), SHA-256 `dca4876c2e6bb047860e8de79b5e72b08ae0db00671fc42b12b07e04e4bf4654`
