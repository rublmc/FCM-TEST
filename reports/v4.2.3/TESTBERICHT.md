# Prüfbericht · FC MANAGER 27 4.2.3 TEST · Build 4203

Ausgangspunkt war der bestehende Entwicklungscommit `ccd00b493faf036e6e5727671fc9331eed248b42`. Spielbasis war der geprüfte TEST-Kandidat 4.2.2. Die letzten Korrekturen betreffen Winterpausenbuchungen, die Erreichbarkeit aktiver Erinnerungen im Posteingang und den Direktlink aus einer Erinnerungsnachricht.

| Prüfung | Befund |
| --- | --- |
| Logik (`reminders.cjs`) | Bestanden: Spieldatum, sieben Erinnerungsarten, Vertragsgrenzen und Gruppen, Initialisierung, deaktivieren/aktivieren, Anzeigeoptionen, Verschieben, Vertragsverlängerung, Vereinswechsel, stabile Referenzen. |
| Oberfläche (`browser.cjs`) | Bestanden in Chromium und WebKit: keine periodische Nachricht beim Einstieg, Fan-Termine planen, absagen und durchführen, geplante Winterpausenaktivität, Trainingsplan nach 14 Tagen bestätigen, ohne ihn zu ändern, Einstellungen und Direktnavigation. Kein individuelles Training hinzugefügt. |
| Karrierekompatibilität (`browser.cjs`) | Bestanden in beiden Engines: frische Testkarriere, unabhängige neutrale Karrieren aus 4.2.0 und 4.2.2, Kernfeld- und Nachrichtenabgleich, unabhängige Einstellungen, JSON-Export/-Import und bestätigte Rücksetzung der Fünf-Spiele-Regel. Zwei Fenster erzeugten dieselben gespeicherten Referenzen ohne Doppelnachricht. Nach der regulären Annahme eines Trainerangebots bezogen sich die Aufgaben auf den neuen Verein. Reale Wartezeit löste keine zusätzliche Nachricht aus. |
| Responsive Prüfung (`browser.cjs`) | Bei 320, 390, 430, 768, 1280 und 1440 CSS-Pixeln wurden Aufgaben, Posteingang, Einstellungen, Training, Jugend, Scouting, Aufstellung, Transfers, Finanzen und Stadion geöffnet. Keine Überbreite der Seite festgestellt. |
| Update und Paketdaten (`update.cjs`) | Bestanden in beiden Engines: manuelle Suche, Offline-Reparatur, beschädigter Download, ausgelöster Schreibfehler, weiteres Fenster, Bestätigung und Neustart, unveränderte gespeicherte Paketdaten und Offline-Wiederaufnahme. Verwendet wurden das lokal vorhandene DB-Paket 2.0.3 mit ROW-Flaggen, Grafik 1.4, Stadion 2.0 und neutrales Soundpaket. |
| Physisches iPhone und persönliche Daten | Offen. Geprüft wurde in Desktop-Browsern. Die Referenzdatei aus 4.2.0 am 23. Spieltag und das private Soundpack 2 waren für diesen Lauf nicht verfügbar. |

Die Laufzeittests verwenden kontrollierte Spielzustände für einzelne Fristen, die reguläre Karriereerstellung, das reguläre Speichern und Laden und isolierte Browserprofile. Das Updateprotokoll wurde zusätzlich mit einer vorbereiteten Folgeversion desselben TEST-Pfads geprüft. Archivierte private Daten sind kein Bestandteil der Testscripte oder des Spiel-ZIPs.

## Mehrsaisonlauf

Der bestehende Saisonrunner verwendet neutrale ROW-Daten, eine deutsche Testkarriere, Seed 4004 und die reguläre Spielfortschrittslogik (einschließlich vollständig abgewickelter eigener Begegnungen). Gemessen wurde die Länge der serialisierten JSON-Zeichenfolge.

| Abgeschlossene Spielzeit | Spielstandlänge nach Speichern und erneutem Öffnen (Chromium / WebKit) |
| --- | ---: |
| 2026/27 | 2.144.560 / 2.141.207 |
| 2027/28 | 2.279.454 / 2.269.450 |
| 2028/29 | 2.404.030 / 2.397.241 |

138 eigene Begegnungen in Chromium, 136 in WebKit. Keine ungefangenen JavaScript-Fehler, keine doppelten Erinnerungsreferenzen. An den gespeicherten Messpunkten jeweils maximal fünf offene Erinnerungen und fünf gespeicherte Erinnerungsnachrichten. Das Postfach blieb am Saisonende innerhalb des bestehenden Limits von 150 Nachrichten. Der Runner prüfte Speichern und Wiederaufnahme nach jedem Saisonwechsel, reguläre Kaderzuordnungen, Tabellen und Wettbewerbe. Die Erinnerungsauswertung läuft bei Spielstands- oder Datumsänderungen und ist im unveränderten Zustand zwischengespeichert. Ein getrenntes Browser-Heap- oder iPhone-Performanceprofil wurde nicht erhoben.

## Auslieferung

Kandidatencommit `219814cd0dc12617dd8dcc7c9b802f617ea51753`, TEST-Pages-Commit `e84cbdd79cf2c8ee168c608fadc6888755cd0af5`. Der direkte ZIP-Download stimmt bytegenau mit dem Archiv überein. Das ZIP enthält 37 Kandidatendateien ohne private Datenpakete, Spielstände oder Testerweiterungen. CRC, SHA-256, Dateivergleich und tatsächlicher Browserstart aus der entpackten Kopie bestätigt. Die Startseite antwortete über HTTPS mit HTTP 200. Alle 37 veröffentlichten Dateien stimmen bytegenau mit dem Kandidaten überein. Chromium und WebKit bestätigten die 4.2.3-TEST-Anzeige, Aufgaben, Posteingang, Erinnerungseinstellungen, manuelle Updatesuche, getrennte Speichernamen und Worker-Scope sowie Karriereerstellung und Offline-Wiederaufnahme. Chromium meldete im persistenten Browserprofil keine Installierbarkeitsfehler. [TEST-PWA](https://rublmc.github.io/FCM-TEST/test-v4203/) · [Pages-Lauf](https://github.com/rublmc/FCM-TEST/actions/runs/52317656590)

## Liveticker-Nachbesserung für 4.2.3 TEST

Ausgangspunkt ist der veröffentlichte 4203-Kandidat `219814cd`; Entwicklungsbasis ist `79d246a`. Die vier Darstellungskorrekturen aus 4300 werden rückportiert. Spielername und Positionsliste greifen auf die normale Aufstellung zu. Konferenz und Livetabelle verwenden die getrennten Klappzustände sowie ausschließlich Daten des laufenden Wettbewerbs. Für die Livetabelle dienen die bestehenden Tabellenberechnungen als Grundlage. Der bestehende Wechselablauf von 4.2.3 mit Bestätigung bleibt bedienbar. Version, Build und TEST-Speicherkennungen bleiben 4203. Die Prüfungen laufen.
