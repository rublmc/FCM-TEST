# Technische Abnahme · 4.0.2 TEST

Der Auftrag wurde auf Basis des GitHub-Commits 51be165c5f1d658418c524240e8b8bd210449c5d begonnen. Kandidat 4.0.1 b3a16a74a2a55173bb41325e45f20637664a45ab, unabhängige Ausgangsprüfung [QA401](../v4.0.1/NACHPRUEFUNG-4-PUNKTE.md). Backup des Ausgangsquellstands als lokales Git-Archiv erstellt. Das veröffentlichte 4.0.1-ZIP bestand SHA-256 und ZIP-Integritätsprüfung. Persönliche Spielstände wurden nicht angefasst.

## Zwischenstand

- Backup-Erinnerung zählt eigene abgeschlossene Begegnungen. Abbruch und Fehler belassen Datum und Zähler. Native Speicherung wird nach erfolgreichem Schließen der Datei gewertet. Download und Teilen benötigen eine ausdrückliche Bestätigung.
- „Humor“ verwendet seine eigene Ereigniskategorie im Soundpaket. Bestehende Ersatzansprache und Soundregeln bleiben verfügbar.
- Nationaltrainerangebote verwenden Saisonfenster, freie Stellen und Trainererfolg. Kalibrierung und reale Saisonläufe laufen.
- Generierte Gegner behalten ihre eigenen Ersatzwappen. Die Prüfung mit der privaten Originaldatenbank und dem privaten Paket setzt deren lokale Verfügbarkeit voraus.

## Backup · P1

Ausgangsfehler in Chromium und WebKit mit fünf eigenen Spielen und echtem Browser-Download reproduziert. In 4002 blieben vier Vorbereitungsfortschritte ohne Zähleranstieg. Die erste Erinnerung erschien nach Spiel fünf. Getestet wurden echter Download mit Abbruch und ausdrücklicher Bestätigung, emulierter Dateidialog, simulierter Teilen-Abbruch, Auflösung des Teilen-Dialogs ohne Bestätigung, Datei- und Datenbankschreibfehler, paralleles Autosave und Doppelaufruf. Der Reset und das Backup-Datum waren slotbezogen und nach Reload vorhanden. Die wiederhergestellte Sicherung begann bei null und die nächste Warnung erschien wieder nach fünf Begegnungen. Auch die Migration eines tatsächlichen 4.0.1-Exports ließ den Zähler korrekt bei fünf und die geprüften Kader- und Kalenderdaten unverändert.

Liga, Pokal, simuliertes und live gespieltes Vereinstestspiel sowie ein gespieltes und ein ausdrücklich simuliertes Länderspiel wurden im Browser geprüft. Der Wochenabschluss nach dem Live-Testspiel erhöhte den Zähler kein zweites Mal. Hintergrundspiele, Trainingswochen und normales Speichern lösen keinen zusätzlichen Zählschritt aus. Die native iPhone-Bedienung bleibt separat offen. [Chromium](tests/chromium-backup-final.log) · [WebKit](tests/webkit-backup-final.log) · [Spieltypen Chromium](tests/chromium-shares.log) · [Spieltypen WebKit](tests/webkit-shares.log) · [Länderspiel Chromium](tests/chromium-national.log) · [Länderspiel WebKit](tests/webkit-national.log)

## Nationaltrainerangebote · C

Vakanzen werden im Sommer, im Winter und bei sportlich begründeten Verbandswechseln berücksichtigt. Der Nationaltrainermarkt verwendet einen vom Match-Zufall getrennten, gespeicherten Zustand. Die Rangfolge orientiert sich am Leistungsprofil, den Titeln, der Nationalkarriere und dem Abschneiden relativ zur Saisonerwartung, soweit diese vorliegt. Historische Spielstände können ohne nachträglich erfundene Erwartungswerte geladen werden. Die Sperrregeln und der Vereinsmarkt bleiben erhalten. Die angebotenen Teams, ihre Spieler und ihre Match-Werte werden durch die Vergabe nicht verändert.

240 Seeds je Profil über je drei Saisonübergänge in beiden Browsern. Die synthetische Probe bestand für Frist von einschließlich 24 Simulations-Kalendertagen, Verfall am Folgetag, Dublettenfreiheit, zulässige Teams und Begrenzung auf drei gleichzeitige Angebote. Die Teamstärke in der Tabelle ist der bestehende Nationalteam-Basiswert.

| Profil | Ruf | Angebote pro Saison | Ø Teamstärke | Teamstärke p90 | Anteil hoher Teams |
| --- | ---: | ---: | ---: | ---: | ---: |
| Kurze, schwache Karriere | 8 | 0,07 | 5,74 | 5,8 | 0 % |
| Etablierte Karriere | 18 | 1,00 | 6,19 | 6,3 | 0 % |
| Erfolgreiche Karriere | 75 | 2,76 | 7,60 | 8,4 | 14,5 % |

Die mittlere Wartezeit bis zum Erstangebot unter Seeds mit mindestens einem Treffer lag bei 421,2, 164,3 beziehungsweise 0,7 Simulationstagen. Innerhalb des Beobachtungszeitraums blieben 193, 3 beziehungsweise 0 der jeweils 240 Seeds ohne Angebot. Die real ausgespielten Karrieren werden getrennt von diesen modellierten Übergängen ausgewertet. Das praktizierte Angebot, Annahme und die erhaltene Vereinskarriere wurden mit einem gezielt gesetzten Angebot geprüft. [Chromium](tests/chromium-offers-tuned.log) · [WebKit](tests/webkit-offers-tuned.log)

Der kontrollierte Wechseltest in Chromium und WebKit erzeugte ein Nationalangebot über die tatsächliche Vakanzroutine. Ablehnung und Annahme wurden aus dem Postfach ausgeführt. Danach lagen eine Nominierung mit 23 Spielern und der unveränderte Vereinsjob vor. Beides blieb nach Reload erhalten. Der Vereinsmarkt bot nach dem kontrolliert abgeschlossenen Saisonstand sechs Optionen. [Chromium](tests/chromium-market.log) · [WebKit](tests/webkit-market.log)

## Wappen · D

Im neutralen Testpaket prüfen beide Browser die Auflösung unterschiedlicher offizieller ID-Varianten und stabile Ersatzwappen für generierte Gegner. Ein absichtlich gleich benannter Testeintrag im Paket wird dem generierten Gegner nicht als reales Wappen zugeteilt. Ersatzwappen tragen kurze Initialen und eine stabile Farbe. Vereinslose Spieler behalten ihren eigenen Status. Einzelbefunde und Listen aus der privaten Prüfung wurden ausschließlich lokal übergeben.

## Sound · P2

„Humor“ akzeptiert die Paket-Ereignisse `humor`, `humour`, `prematchHumor` und `Humor vor Anpfiff`. Die vorhandene Ersatzansprache wird verwendet, falls keine geeignete Paketdatei vorliegt. Vorher wurde bei der Humor-Auswahl keine Paketdatei abgespielt. Danach haben Chromium und WebKit über reale Auswahlaktionen alle drei neutralen Humor-Varianten abgespielt, ohne direkte Wiederholung. Andere Vor- und Halbzeitansprachen, Ende und Abbruch der Halbzeitaudiodatei und Stummschaltung wurden ebenfalls praktisch geprüft. Sound 242 startete als Wiedergabeschleife. Gemessen wurden 650 ms nach Paketangabe, 220 ms und 400 ms. Ausgeschlossene Originaldateinamen werden weiterhin herausgefiltert. Private Originaltöne und ein physisches iPhone waren kein Testbestandteil. [Chromium](tests/chromium-sound-final.log) · [WebKit](tests/webkit-sound-confirm.log)

## Ausgespielte Karrieren · C

Fünf unabhängige Browserläufe über je zwei abgeschlossene Saisons. Die Auswahl der Startteams unterschied sich nach vorhandener Kaderstärke. Ergebnisse und Tabellenplätze wurden vom Spiel bestimmt. Die Neuauslosung und Wiederaufnahme liefen bis 2028/29. Laufzeitprotokolle enthalten keine privaten Spielstanddaten. Ein Angebot am Beginn der folgenden Saison ist in der letzten Wiederaufnahme separat sichtbar.

| Lauf | Seed | Begegnungen | Tabellenplatz je Saison | Erfasste Angebote je Saison | Nachweis |
| --- | ---: | ---: | --- | --- | --- |
| chromium-erfolgreich | 4004 | 97 | 7 und 2 | 0 und 1 | [Protokoll](tests/season-chromium-erfolgreich.json) |
| chromium-schwach | 4003 | 79 | 19 und 17 | 0 und 0 | [Protokoll](tests/season-chromium-schwach.json) |
| webkit-erfolgreich-alternative | 4017 | 77 | 2 und 16 | 0 und 2 | [Protokoll](tests/season-webkit-erfolgreich-alternative.json) |
| webkit-erfolgreich | 4004 | 82 | 13 und 12 | 0 und 0 | [Protokoll](tests/season-webkit-erfolgreich.json) |
| webkit-schwach | 4003 | 79 | 13 und 15 | 0 und 0 | [Protokoll](tests/season-webkit-schwach.json) |

## Release-Regression

Eigene Treffer und Gegentore behalten ihre Farben und Ereignisdaten im Live-Ticker, im vollständigen Verlauf und im Archiv. Chromium und WebKit prüften an 320, 375, 390, 430 und 1280 px. WebKits Offline-Emulation hatte einen internen Navigationsfehler. Der getrennte Wiederherstellungstest mit gestopptem Server bestätigte Offline-Start und Fortsetzen dagegen in beiden Browsern. Kandidatendateien wurden mit dem entpackten ZIP byteweise verglichen. [Chromium-Tore](tests/chromium-goals-probe.log) · [WebKit-Tore](tests/webkit-goals-retry.log) · [Speicherisolation](tests/isolation.log) · [ZIP-Wiederherstellung](tests/backup-offline.log)
