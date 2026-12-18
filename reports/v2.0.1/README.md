# Testbericht – FC MANAGER 27 2.0.1

Der Release-Kandidat inklusive Spiel-ZIP ist im Commit [d4f214d](https://github.com/rublmc/FCM-TEST/commit/d4f214d6b199b65b0723d5e4f870f93642de2132) gesichert. Die Testseiten verwenden IndexedDB `fcm27-test-2010`. Die PWA-Aktualisierung wurde auf einem isolierten lokalen Ursprung simuliert. Der [GitHub-Testlauf 50246113671](https://github.com/rublmc/FCM-TEST/actions/runs/50246113671) endete für Chromium und WebKit erfolgreich.

| Prüfung | Ergebnis |
| --- | --- |
| JavaScript-Syntax, Service-Worker-Prüfsummen, Cache-Version und Asset-URLs | Bestanden |
| Manuelle Aufstellung und Aufstellungsautomatik einschließlich Co-Trainer | 11 Starter und 9 Ersatzspieler, 20 eindeutige Nominierungen. Zehnter Bankplatz und gesperrter Spieler abgewiesen |
| Verschieben zwischen Tribüne, Ersatzbank und Startelf | Bestanden. Eine teilweise belegte Bank bleibt zulässig |
| Bundesliga, 2. Bundesliga, 3. Liga, DFB-Pokal und Nachholspiel | 9 Bankplätze gemäß implementierter Regel |
| Abweichende Wettbewerbe | 7 Bankplätze bei der geprüften Gegenprobe. Die beiden nicht spielberechtigten Bankpositionen bleiben gespeichert |
| Live-Spiel mit Bankplatz 9 | Manueller Wechsel, automatischer Verletzungswechsel und KI-Einwechslung getestet |
| Vollständiges Auswärtsspiel und K.-o.-Spiel | Auswärtsspiel über 90 Minuten mit 5 KI-Wechseln, Pokalspiel über 120 Minuten mit 6 KI-Wechseln und Elfmeterschießen |
| Aufstellungsblock und Darstellung | Spielfeld, Bank und Tribüne im selben Layoutblock. Raster und Kachelüberläufe bei 320, 390, 768 und 1440 CSS-Pixeln geprüft. Hell, dunkel, normal und kompakt abgedeckt |
| PWA-Update 2.0.0 → 2.0.1 | Im Chromium-Browser mit 37 geladenen Ligen erfolgreich. Sieben belegte Plätze bleiben erhalten, zwei zusätzliche Plätze sind zunächst frei. Inaktiver Spielstand bytegleich. Layout, alte Spielberichte, Offline-Start, Fortschritt, Speichern und Laden bestätigt |
| ZIP | 101 Dateien, 3 676 967 Bytes. CRC-Prüfung, Dateiliste und byteweiser Abgleich mit den geprüften Spieldateien erfolgreich. Aus einem frischen GitHub-Checkout erneut bytegleich verifiziert |

Das Archiv enthält ausschließlich Spieldateien. Seine SHA-256-Prüfsumme lautet `4f405111304a791177a8da88150b056468f6e434632a397577359b95c8389808`. Die Prüfsummen von 41 geschützten Assets und Modulen einschließlich Länderpaketen, Audio, Spielstandverwaltung und Finanz-/Transferlogik entsprechen der Ausgangsversion.

[Chromium-Ersatzbank](bench-chromium.json) · [WebKit-Ersatzbank](bench-webkit.json) · [Live-Spiel](live-chromium.json) · [PWA](pwa-chromium.json) · [ZIP-Prüfung](package.json) · [Screenshots](screenshots/)

Ein physisches iPhone stand für Installation und Touchprüfung nicht zur Verfügung. WebKit lief auf Linux. Ausführliche reguläre Pokal- und Länderspielregressionen sowie Langzeitsimulationen waren nicht Teil dieser gezielten Prüfung. Ausländische Wettbewerbsregeln sind in der [Entwicklungsnotiz](../../roadmaps/v2.0.1.md) als offen dokumentiert.
