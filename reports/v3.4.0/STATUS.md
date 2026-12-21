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
