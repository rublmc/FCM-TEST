# FC MANAGER 27 v2.2.1

Entwicklungszweig `dev/v2.2.1` in `rublmc/FCM-TEST`. Live-Ausgangscommit `bcb91c1b6458f36b26a062bd01991607b69441a2`. Das Git-Archiv des Live-Commits ist bytegleich mit den Dateien in `candidates/v2.2.0-release/`. Die Testvorschau unter `/test-v2210/` verwendet eine eigene IndexedDB und eigene Einstellungsschlüssel.

## Änderungen

- Zentrale aus Vereinsprofil, Stadionmotiv, Kennzahlen, Begegnungsvorschau, einer sichtbaren kontextabhängigen Hauptaktion und einem verschiebbaren Informationsbereich aufgebaut.
- Den Kader als kompakte Tabelle mit Suche, Positionsfilter, Teamwert, Fitness, Form und Status gestaltet. Gehalt und Einsätze erscheinen auf breiteren Bildschirmen. Spielerprofile sind direkt über die Zeilen erreichbar.
- Das Taktikfeld zeigt generische SVG-Trikots, Positionskennzeichen und die vorhandene Stärke-Skala. Reale Nummernfelder aus dem Spielstand haben Vorrang. Für Spieler ohne Nummer verwendet die Ansicht eindeutig vergebene Kadernummern, die aus der bestehenden Kaderreihenfolge berechnet werden. Diese Anzeigenummern können sich nach Zu- und Abgängen ändern. Spielfeld, Ersatzbank und Tribüne bleiben ein Block.
- Die Live-Ansicht gruppiert Spielstand, Spielstatus und Torschützen in einer Spielkarte. Sie besitzt Reiter für Überblick, Statistik, Ticker, Aufstellungen und Taktik. Konferenz und Live-Tabelle stehen unter „Weitere Spiele“. Für Aufstellungen werden tatsächliche Aufstellungsdaten verwendet. Fehlende Gegnerdaten werden gekennzeichnet.
- Die Halbzeit verwendet großflächige Auswahlkarten in der Reihenfolge Aufrütteln, Loben, Taktisch einstellen, Ruhe bewahren und Keine Ansprache. Die angezeigten Wirkungen stammen aus den vorhandenen Spielregeln. Die Audiofreigabe und der einmalige Anpfiff werden durch die vorhandenen Handler gesteuert.
- Startansicht, Transfers und Einstellungen neu gegliedert. In Kalender, Training, Verein, Wettbewerben, Statistik und Karriere wird ein gemeinsamer Seitenkopf verwendet. Detailansichten verwenden weiterhin ihre vorhandenen fachlichen Komponenten, soweit sie hier nicht einzeln neu aufgebaut wurden.
- Grafikpakete unterstützen lokale Stadionbilder, gemeinsame Bilddateien sowie Vereinsfarben. Bestehende Wappen bleiben beim Aktualisieren des Pakets erhalten. [Grafikpaketformat](GRAPHICS.md)
- Version 2.2.1, Asset-Version 65.1 und Service-Worker-Prüfwerte aktualisiert.

## Nachweise

- [Bildvergleich](comparison/) für Zentrale, Kader, Taktik, Live-Spiel, Halbzeit, Transfermarkt und Einstellungen in Hell und Dunkel bei 390 und 402 CSS-Pixeln.
- [Testbericht](TESTS.md) mit Umfang, Ergebnissen und offenen Prüfungen.
- [ZIP-Dateiliste und Prüfsumme](package.json).
- [Vollständiges Backup](../../backups/FC_Manager_27_v2.2.1.zip).

## Visuelle Abweichungen zur Vorlage

Vereinswappen, Spielernamen, Stärkewerte, Termine und Kabinenwirkungen erscheinen aus dem jeweiligen Spielstand. Die Vergleichsbilder verwenden fiktive Daten. Die Standardinstallation zeigt eine neutrale Stadionillustration. Der Testhinweis und die Layout-Schaltfläche sind Bestandteil der tatsächlichen Anwendung. Anstoßzeiten erscheinen nur, wenn der Termin eine gültige Uhrzeit enthält. Der Umfang der vollständigen Neugestaltung ist auf die oben beschriebenen Ansichten begrenzt.
