# FC MANAGER 27 · 3.4.0 TEST

Basis ist der bestätigte Stand `dcd4a769e4a619f19e8402a47b74a7431856add7` auf `dev/v3.3.0`. Der Kandidat in `candidates/v3.4.0` nutzt ausschließlich den Speichernamensraum `fcm27-test-3400`. Die frühere Testversion, der Prototyp und der ursprüngliche Spielkern bleiben als Referenz erhalten.

## Zwischenprüfung A

- `extract.cjs` übernimmt den ursprünglichen Spielkern und dokumentiert die Änderungen der Audiorouten. Das Paket wird weder umgeschrieben noch mit dem Spiel ausgeliefert.
- `design.css`, `ui.js` und `app.js` kapseln Tabellen horizontal und formatieren ISO-Daten erst im sichtbaren Text. Sortierwerte, Datumseingaben und JSON behalten ihre Rohdaten.
- `team.js`, `match.js` und `match-bridge.js` teilen das Spielfeld zwischen Aufstellung und Live-Taktik. Die Partie pausiert beim Öffnen, der Wechsel nutzt die Regeln von 2.3.3. Spielnoten werden nur angezeigt, wenn der Kern sie ohne weiteren Zufallsaufruf liefern kann.
- Nationale Gruppen, Ergebnisse, Turniere, Historie und Rangliste zeigen vorhandene Kerndaten. Der Kalender verwendet die ursprünglichen Planungsfunktionen und führt Termine, Trainingsvorschau, Tagesablauf und Pausenplanung zusammen.
- Der erste Simulationsvergleich fand eine Abweichung durch die Vorberechnung der Live-Noten. Seit der Korrektur vergleichen Chromium und WebKit beide Halbzeiten, das Ergebnis und die Verbuchung erfolgreich mit 2.3.3. Die Browserläufe verwenden jeweils identische Eingaben für alt und neu.
- Die technischen Nachweise stehen in den JSON-Ausgaben der Browserläufe. Der Saisontest erreichte 2027/28 und stellte den Spielstand nach dem Neustart wieder her.
- Offen bleiben der Nachweis weiterer Originalsoundvarianten und die persönliche Abnahme auf dem iPhone. Die Anhänge enthalten keines der aufgeführten Tor-, Chancen- oder Eckballereignisse und keinen Sound 242.

## Nächster Arbeitsschritt

Die Vereinsmodule über einen separaten Adapter desselben Spielzustands integrieren. Bestehende Transfer- und Vertragsdialoge enthalten Geschäftslogik direkt in Ereignisbindungen. Diese Zweige müssen separat gegen 2.3.3 geprüft werden, bevor die jeweilige Schreibaktion freigegeben wird.

Git-Zwischenstand und Dateien sind mit `git log -1 --stat -- candidates/v3.4.0 reports/v3.4.0` nachvollziehbar.

## Vereinsmanagement und Abschluss

- Die fünf Vereinsansichten stehen auf echten Kerndaten. Personal ist über den Transfermarkt erreichbar. Club- und Kaderänderungen wirken in derselben Karriere.
- `club-callbacks.cjs` extrahiert die Originalzweige für Verhandlungen und ersetzt DOM-Auslese durch validierte Felder. `club-bridge.js` kapselt den Zugriff auf den tatsächlichen Spielzustand.
- Ein vollständiger Saisonlauf mit Stadionausbau, Sponsorenabschluss, Vertragsangebot und Scoutingauftrag endete nach 53 Begegnungen in 2027/28. Getrennte Tests prüften Verkauf, Buchungen und erneutes Laden.
- Der Testkandidat enthält exakt den separaten Versionsordner. Die private Audioquelle und abgeleitete Test-ZIPs bleiben außerhalb der Git-Historie und des Backups.
- Offene Spezialdialoge und Abnahmeszenarien stehen in `README.md` und in der Integrationsliste. Nächster Schritt ist die persönliche iPhone- und Originalsoundprüfung des 3.4.0-Kandidaten.
