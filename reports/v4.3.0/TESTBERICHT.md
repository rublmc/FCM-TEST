# Prüfbericht · 4.3.0 · Entwicklungszwischenstand

## Bestanden

- Neutraler Soll-Ist-Test zum Leihgehalt. Vorher 1.400 € statt 1.000 € bei einer regulären Leihe mit 60 % Kostenanteil des Entleihers. Jetzt ergeben Eigen- und Fremdanteil zusammen 1.000 €. ROW-Leihen bleiben bei 1.000 €.
- Neutrale KI-Saisonabrechnung: Die bisherigen pauschalen Kassenkorrekturen entfallen für neue Abrechnungen. Wiederholte Abrechnung derselben Saison verändert die geprüften Kontostände nicht erneut.
- Neutrale Prüfungen zu bereits bestehenden Regeln: Einmalbuchung pro Kategorie und Spielereignis, Kapazitätsgrenze, fallende Ticket-Nachfrage bei hohem Preis, Vertragsrestlaufzeit und ablösefreie Verpflichtung.
- Die Finanzübersicht zeigt Kontostand sowie getrennt die bestehende Transfer- und Gehaltsvorgabe des Präsidiums. Der Kontostand bleibt der vorhandene tatsächliche Kassenwert.
- Eine isolierte neutrale 4.2.3-Spielstandkopie öffnet in Chromium und WebKit. Der Prüflauf verglich Spieler, Vereine, Spielplan, Finanzledger und Taktik bei Migration und bestätigte JSON-Rundlauf, Fünf-Spiele-Backupregel, Manager-Erinnerungen und Vereinswechsel. Darstellung in sechs Breiten geprüft.
- Der vorbereitete Build 4300 bestand in Chromium und WebKit die Update-, Paket- und Offline-Prüfung mit drei neutralen Pakettypen und dem privat bereitgestellten Stadionpaket. Diese Prüfung erfolgte vor den späteren Spielcode-Änderungen und ist nach deren Abschluss gezielt zu wiederholen.
- Der [Liveticker-Bericht](LIVETICKER-TESTS.md) umfasst die gezielten Chromium-, WebKit- und Logikprüfungen. Auch die geöffneten Tabellen, das Spielfeld und die Ersatzbank wurden auf horizontale Überbreite geprüft.

## Offen

Die vollständige Finanzabnahme steht aus. Noch benötigt werden die acht Gegenprofile zur abgeschlossenen Referenz, die geforderten Fünf- und Zehnsaisonläufe sowie die Gesamtregression anhand der Liste im Auftrag. Für die Livetabelle fehlen die vollständigen Browser-Spielpfade für alle Sportwettbewerbe. Physisches iPhone und öffentliche TEST-Bereitstellung stehen aus. Keine LIVE-Änderung.

Private Referenzpakete und Einzelergebnisse bleiben im lokalen, nicht versionierten Prüfverzeichnis. Dieser Bericht enthält ausschließlich Ergebnisse neutraler Prüfungen und allgemeine Teststatus.

Zusatzprüfung in beiden Browsern: Über die vorhandene Verhandlung wurden Haupt- und Namenssponsor in der neutralen Karriere abgeschlossen. Die Antrittsprämien entsprachen dem Kontozuwachs und der Bruttobuchung. Ein zweiter Aufruf verbuchte keine weitere Prämie. Der Stadionname war nach Speichern und erneutem Öffnen weiterhin der Vertragsname. Die Probe ändert die Gestaltung oder Berechnung der Stadionpakete nicht.

Wiederverwendete 4.0.0-Fälle `edge-cases.cjs` gegen den 4.3.0-Build bestanden in Chromium und WebKit: Sponsor- und Personalbeendigung mit Vertragsstrafe und Abfindung, geeignete und zu teure Konkurrenzgebote, Kalenderabsage bei fehlenden Mitteln, NLZ-Ausbau und genau eine Monatszahlung. Die automatisierten EM- und WM-Turnierpfade schlossen in beiden Engines sämtliche Gruppen- und K.-o.-Runden ab. Die gesonderten neuen Livetabellenprojektionen dieser Wettbewerbe sind neutral geprüft.

Für die endgültige Abnahme sind insbesondere aktive Transferkauf- und -verkaufsabschlüsse, neue Vertragsverlängerung, regulärer Leihabschluss, UI-Spielpfade für Auf- und Abstieg und sämtliche Wettbewerbskonferenzen, konkrete Bauaufträge im Stadionmodul und die Doppelbuchungsprüfung mit mehreren Fenstern nachzutragen. Bestehende Enginepfade und historische Prüfungen dienen als Ausgangspunkt. Die vorläufige Prüfung ersetzt diese Fälle nicht.

Die Referenz umfasst acht vollständige Profile mit insgesamt 24 Saisonabschlüssen und ohne ungefangene Browserfehler. Bei allen wurde nach dem Saisonwechsel gespeichert und erneut geöffnet. Der erste vorläufige Gegenlauf mit drei Spielzeiten ist lokal ausgewertet. Für die endgültige Matrix gilt der Codebaum, der im privaten Langzeitverzeichnis unverändert gesichert wurde.

Stadionpaket 2.0: Der bestehende Stadion-Prüfpfad wurde in Chromium und WebKit mit den lokal autorisierten Paketen erneut ausgeführt. Alle 194 Bilder wurden dekodiert. Vereinswechsel, dynamischer Name, ein abgeschlossener Ausbau und die anschließende 3D-Darstellung bestanden. Der Test lässt die private Datei unverändert. Die zuvor als offen markierten Bauaufträge sind damit für diesen vorhandenen Ausbaupfad geprüft.

## Fortsetzung · Browserregressionen ab `81d24ad`

Geprüft mit realen Verhandlungs- und Speicherpfaden einer fiktiven Karriere. Die Prüfungen setzen gezielt reproduzierbare Bedingungen wie Angebot, Datum und Vertrag. Persönliche Spielstände wurden weder bearbeitet noch veröffentlicht.

| Fall | Ergebnis |
| --- | --- |
| Kauf über Spieler- und Vereinsverhandlung | Chromium und WebKit bestanden. Vereinswechsel, Verkäufererlös, Handgeld und Beraterkosten stimmten. |
| Verkauf, laufender Vertrag, Leihe | Chromium und WebKit bestanden. Käuferkonto, Erlös, Laufzeit, Handgeld, Leihgebühr, vereinbarter Gehaltsanteil und Saldenabgleich geprüft. Wiederholung des Angebots verbuchte keine zweite Zahlung. Vertrags- und Kontodaten stimmten nach Wiederöffnung. |
| Finanzbuchung in zwei Fenstern | In beiden Browsern reproduziert. Im Ausgangsstand überschrieb ein späterer Speichervorgang aus einer älteren Karrierekopie den ersten Vertragsabschluss und dessen Handgeld. Mit der Speicherkontrolle wies der Browser den veralteten Schreibvorgang ab. Der erste Abschluss blieb einmal gespeichert. Nach Neuladen wurde auch der zweite Abschluss genau einmal gespeichert. |
| Saisonwechsel, Auf- und Abstieg | Der historische Browserfall `stability.cjs season-boundary` wurde gegen Build 4300 in beiden Browsern ausgeführt. Erzwungene Ab-/Aufstiegsplätze gingen beim regulären Saisonabschluss korrekt in die neue Saison über. Vertragsablauf, Historie und Wiederholungswächter bestanden. |
| Offline, Updates, vier neutrale Pakettypen | Auf Kandidat `546be2666d63a91a0ec01368b581258dece1c44b` in Chromium und WebKit bestanden. Update geladen, defekte Dateien und simulierter Schreibfehler abgewehrt, bei zweitem Fenster Wiederstart gesperrt. Offline-Reparatur und Wiederaufnahme nach Serverunterbrechung geprüft. Zwei WebKit-Versuche meldeten beim Test des Schreibfehlers ein Dialog-Timeout. Der abschließende Lauf bestätigte auch diesen Fall. |
| Migration und Backup nach Speicherschutz | Neutrale 4.2.3-Kopien in beiden Browsern geprüft. Vergleich von Spielern, Vereinen, Spielplan, Finanzledger und Taktik. Import, JSON-Export, Wiederaufnahme, Backupzähler, Erinnerungen, zwei Fenster, Vereinswechsel, zehn Ansichten bei sechs Bildschirmbreiten bestanden. |
| Wettbewerbskonferenz und Livetabelle | Zwölf Startfälle in Chromium und WebKit bestanden. Konferenz gehört zum aktuellen Wettbewerb. Der Anzeigewechsel verändert offizielle Tabellen und Ergebnisse nicht. [Details](LIVETICKER-TESTS.md) |
| Lokaler Kandidatenumfang | Alle 35 im Service Worker gelisteten Dateien entsprechen den SHA-256-Einträgen. |
| Drei- bis zehnsaisonige Finanzmatrix | Kein neuer Befund. Private Dateien und Pin fehlen in dieser Umgebung. Der frühere Bericht bleibt als historischer Nachweis über den Abschluss der Referenzläufe erhalten. |
| Physisches iPhone, endgültige Freigabe und HTTPS-Auslieferung | Ausstehend. |

Reproduktion: `node reports/v4.3.0/finance-transactions.cjs <chromium|webkit> [--multiple-windows]` gegen den lokal ausgelieferten Build mit `BASE`. Versionsübergreifender Update-Test: `FCM_RELEASE=4.3.0 FCM_BUILD=4300 node reports/v4.2.3/update.cjs <chromium|webkit> <neutrales Stadion-ZIP>`.

Bei IndexedDB liest die Speicherkontrolle den bisherigen Rohstand in derselben Transaktion, bevor der Spielstand geschrieben wird. Bei der localStorage-Ersatzlösung ist der Vergleich vor den vorhandenen synchronen Schreiboperationen umgesetzt. Diese Ersatzlösung wurde hier nicht mit konkurrierenden Browserfenstern geprüft. Die zusätzliche IndexedDB-Lesezeit auf einem physischen iPhone wurde noch nicht gemessen. Keine Änderung des JSON-Spielformats.


Die neuen Browserläufe beziehen sich auf die Kandidatendateien aus `546be2666d63a91a0ec01368b581258dece1c44b`. Die vor diesem Kandidaten geprüften 194 privaten Stadionzuordnungen sind im ursprünglichen Bericht belegt. Die dazugehörigen Dateien wurden in dieser Umgebung weder wieder geöffnet noch veröffentlicht.

## Nachgereichte 4.2.3-Dateien · 28.12.2026

| Prüfung | Ergebnis |
| --- | --- |
| Programm-ZIP | Archivintegrität und SHA-256 stimmen mit der versionierten LIVE-Sicherung 4.2.3 überein. Das Archiv enthält keine Simulationsdaten. |
| Privater Import in TEST 4300 | Chromium und WebKit bestanden. Geprüft sind u. a. Simulationsdatum, Spieler und Verträge, Kontostände und Finanzledger, Verein, Taktik, Spielplan und bytegleiche Übernahme der enthaltenen Datenbank. Offline-Neustart geprüft. Ein erster WebKit-Versuch mit erzwungenem Browser-Offline-Modus meldete einen internen Navigationsfehler. Der Offline-Neustart nach echter Serverunterbrechung bestand in beiden Browsern. |
| Lokaler LIVE-Updatepfad | Chromium und WebKit bestanden. Genaues LIVE-Archiv 4.2.3 über denselben lokalen Scope auf einen Probe-Dateibaum aus `546be26` mit LIVE-Kennungen aktualisiert. User-Bestätigung, Service-Worker-Wechsel, Karrierefortsetzung, gleicher Kontostand, gleiche Vertragsdaten und Offline-Neustart geprüft. Das öffentliche LIVE-Repository war nicht Teil des Testaufbaus. |
| Ursprüngliche Finanzabnahme | Weiterhin ausstehend. Die nachgereichten Dateien enthalten weder den gepinnten Ergebnisordner noch die ursprünglichen Vergleichsdaten. Die zusätzliche Paarmessung mit lokal vorhandener DB 2.0.0 ist separat dokumentiert. |

Reproduktion mit autorisierter Kopie: `FCM_PRIVATE_SAVE=<private JSON-Datei> node reports/v4.3.0/private-save.cjs <chromium|webkit>`. Für den lokalen LIVE-Updatepfad zusätzlich `FCM_PREVIOUS_ROOT` (verifiziertes LIVE-Archiv entpackt) und `FCM_LIVE_REHEARSAL_ROOT` (lokaler Kandidat mit LIVE-Kennungen) setzen. Kein persönliches JSON und kein privates Datenpaket befindet sich in den veröffentlichten Prüfdateien.


### Zusätzlicher Finanzvergleich · DB 2.0.0

Profil 4 mit Seed 4300 in Chromium. Referenz `219814c` über drei Saisons, Kandidat `546be26` über fünf Saisons. Beide Varianten hatten dasselbe Datenbankmaterial, denselben Ausgangsverein und denselben Startkontostand. Jede Saison wurde abgeschlossen und der Folgestand gespeichert und wieder geöffnet. Der Kandidat erreichte den Beginn von 2031/32. In beiden Läufen wurde ein Ligawechsel erfasst. Kontostände blieben endlich, Gehälter und Ablösen waren in allen ausgewerteten Saisons erfasst. Kein ungefangener Browserfehler. Der Kandidat zeigte erwartungsgemäß auch KI-Bestände über der früheren pauschalen Obergrenze. Aus einem Einzelprofil lässt sich die langfristige Balance über alle Ligen nicht ableiten.

`compare-finances.cjs` bestätigte die Vergleichbarkeit der ersten drei Saisons dieses Profils. Prüfsummen der beiden Ergebnisdateien wurden nach Abschluss kontrolliert. Einzelbilanzen, Ablösen und Rohlogs liegen ausschließlich lokal unter `/workspace/fcm-work/v430-resume/`. Die Freigabe erfordert weiterhin die ursprünglich vereinbarte gepinnte Matrix samt den weiteren Profilen sowie die gesonderte persönliche iPhone-Prüfung.

## Original-Datenbank 2.0.3 · lokale Updateprobe

Chromium und WebKit haben dieselbe nachgereichte Originaldatei unter dem verifizierten lokalen LIVE-Baum 4.2.3 installiert und daraus eine unabhängige Testkarriere mit aktivem ROW-Bestand erzeugt. Nach dem Wechsel auf den lokalen 4.3.0-Probekandidaten und dem Offline-Neustart stimmten Verträge, Kontostände und Spielplan. Die Prüfsumme über die gespeicherten Paketdaten blieb in beiden Browsern identisch. Die Eingabedatei blieb bytegleich. Reproduktion mit `FCM_PRIVATE_DATABASE` anstelle von `FCM_PRIVATE_SAVE` und den beiden lokalen Programmwurzeln.

Die vollständige Finanzmatrix mit dem unveränderten Paket 2.0.3 läuft. Der strenge Modus `compare-finances.cjs --require-complete` wurde gegen eine unvollständige Matrix geprüft und weist sie zurück. Er verlangt acht vollständige Paare mit der vorgesehenen Saisondauer. Die finale Auswertung muss die lokalen Paket- und Kandidatenpins zusätzlich bestätigen.

### Finanzmatrix 2.0.3 · erster Langzeit-Zwischenstand

Die Profile 1 und 4 bilden vollständige Vergleichspaare. Profil 1 erreichte auf dem gepinnten Kandidaten nach zehn Saisonabschlüssen den Beginn von 2036/37. Profil 4 erreichte nach fünf Abschlüssen den Beginn von 2031/32 und erfasste einen Ligawechsel. Für beide Profile liegen drei vergleichbare Referenzsaisons vor. Ausgangsverein, erster Kontostand, Seed und Browser stimmen je Paar überein. Alle Saisonwechsel wurden mit Speichern und Wiederaufnahme geprüft. Keine ungefangenen Browserfehler in diesen Paaren. Es gab negative Kontostände in einzelnen Messpunkten. Die frühere pauschale KI-Obergrenze wurde auf dem Kandidaten sichtbar überschritten. Die Aussage zur langfristigen Balance über mehrere Ligen bleibt bis zur Gesamtauswertung offen. Private Ergebnisse und ihre Prüfsummen verbleiben im lokalen Prüfverzeichnis.

## Technische Abnahme · vollständige Originalmatrix

Der strenge Vergleich der gepinnten TEST-Referenz `219814c` und des Kandidaten `546be26` mit der unveränderten Datenbank 2.0.3 ist bestanden. Alle acht Paare stimmen in Ausgangsverein, Startkontostand, Seed und Browser überein. 24 Referenz- und 35 Kandidatensaisons, darunter die Fünf- und Zehnsaisonläufe, wurden vollständig beendet. Speichern und Wiederaufnahme nach den Saisonwechseln waren erfolgreich. Keine ungefangenen Browserfehler oder invaliden Kontostände in der Matrix. Die 16 JSON-Nachweise und die Prüfsumme des Originalpakets wurden lokal kontrolliert.

Unter den jeweils ersten drei Spielzeiten schloss jeder eigene Verein mit positivem oder ausgeglichenem Kontostand ab. Bei den KI-Vereinen lag der Median der negativen Kontostände bei 13 von 669 in der Referenz und 14 von 669 im Kandidaten. Der Kandidat konnte oberhalb der früheren pauschalen Kappung liegen. Im verlängerten Kandidatenlauf eines kleinen Vereins trat nach Ab- und Trainerwechsel einmal ein negativer eigener Saisonendbestand auf. Die erste gegenübergestellte Dreisaisonphase dieses Profils hatte positive Endbestände. Die Läufe erlauben damit keine Aussage, dass spätere Defizite ausgeschlossen sind.

Alle 59 Saisonberichte enthalten Gehälter, gespeicherte Ablösen und Ticketeinnahmen. Die passive Managementstrategie schloss keine Sponsorenverträge. Erfolgreiche Sponsorabschlüsse, Finanzierung, Stadionbau und Erhalt des Stadionpakets sind durch die oben getrennt aufgeführten Einzelprüfungen belegt. Preisentwicklung, Nachfragesituation und Auf-/Abstieg sind bei einem Seed beobachtbar. Eine allgemeine Balancegarantie lässt sich daraus nicht ableiten.

Die technische TEST-Abnahme stützt sich auf die vollständige Matrix, die lokalen Browserprüfungen, die Mehrfensterregression und die Migration mit dem privaten Referenzspielstand sowie installiertem Original-Datenbankpaket. Physische iPhone-Abnahme und separate LIVE-Freigabe stehen aus. Das [Programm-ZIP](../../backups/FC_Manager_27_v4.3.0.zip) wurde vollständig entpackt und bytegenau mit dem geprüften Kandidaten verglichen. [SHA-256](../../backups/FC_Manager_27_v4.3.0.zip.sha256).

## Öffentliche TEST-Auslieferung

| Prüfung | Ergebnis |
| --- | --- |
| HTTPS und Dateiidentität | [TEST-PWA](https://rublmc.github.io/FCM-TEST/test-v4300/) liefert HTTP 200. Der [Pages-Workflow](https://github.com/rublmc/FCM-TEST/actions/runs/52400963849) bestätigt die Startseite und alle 37 Kandidatendateien bytegenau. Der bisherige TEST-Pfad 4203 bestand im selben Workflow. |
| Öffentliche Browserprobe | Chromium und WebKit bestanden. Neue Karriere, Aufgaben, Posteingang, Erinnerungseinstellungen und manuelle Updatesuche wurden ausgeführt. Offline-Neustart und Fortsetzen derselben Testkarriere bestanden. Chromiums Installierbarkeitsprüfung meldete keine Fehler. |
| Speichertrennung | In beiden Browsern wurden die Datenbanken `fcm27-test-4300` und `fcm27-test-4300-packages`, der Scope `/FCM-TEST/test-v4300/` sowie ein Cache mit Präfix `fcm-test-4300:` gemessen. |
| Archiv und Download | 37 ZIP-Dateien entpackt und mit dem ausgelieferten Kandidaten verglichen. Der öffentliche ZIP-Download ist bytegleich. SHA-256 `d834e9ca33302bc38698590af003ce5cc9716182c16f61b1d465ef389a5368da`. |
| LIVE und iPhone | LIVE-Head separat bei `3ebce06343165785121df31ec5dd409daf975da7` bestätigt. Die persönliche Abnahme am physischen iPhone steht aus. |

Getesteter Kandidatencommit `10d757d2e489504287958206f83887493a46c045`. Pages-Commit `41b702421ade222ff9f44dc0903ef250d40f06c8`. Die Finanzbeobachtungen im Langzeitlauf und die Grenzen der Stichprobe stehen im Abschnitt zur vollständigen Originalmatrix.

## Nachbesserung nach persönlicher iPhone-Abnahme

Referenz ist der veröffentlichte Kandidat `10d757d`. Die normale Aufstellung benutzte die gemeinsame Positionsprojektion. Im ausgelieferten Liveticker ersetzte eine zweite Liste diese Daten und berücksichtigte nur direkt vorhandene Positionsfelder. Dadurch fehlten Positionen, die die vorhandene Aufstellung aus anderen bestehenden Datenquellen erhält. Die Live-Ansicht verwendete außerdem den ausgeschriebenen Namen statt der Kurzform. Der Kandidat liest dieselbe Aufstellungsprojektion für Namen und Positionen. Die bestehenden Spieler- und Simulationsdaten werden dadurch nicht neu berechnet. Die Browser-Nachprüfung läuft.

Chromium und WebKit bestanden die gerenderten Tickerfälle mit neutralen Daten und separat mit der Originaldatenbank 2.0.3 und dem Grafikpaket 1.4. Geprüft sind Positionsliste und Aufstellungskurzform vor und nach einem Wechsel, zehn Bankplätze, zwei reguläre Wechsel, Spielstand der offiziellen Tabelle, gerenderte Drei-Spalten-Konferenz mit Toraktualisierung und zugängliche Wappen ohne sichtbare Vereinsnamen in der Livetabelle. Beide Klappzustände blieben getrennt erhalten. Geometrieprüfung bei 320, 375, 390, 430 und 1280 CSS-Pixeln bestand ohne Kartenüberlagerung oder horizontale Überbreite. Zwölf Wettbewerbspfade pro Engine bestätigten die bestehende Auswahl mit und ohne Tabelle. Keine neue Finanz-Langzeitmessung.

Die unabhängige 4.2.3-Spielstandkopie bestand Import und Offline-Neustart in Chromium und WebKit mit unveränderten geprüften Finanz- und Vertragsdaten. In derselben lokalen TEST-Installation ließen sich der bisherige und der korrigierte 4300-Build nacheinander aktivieren. Karriere und installiertes neutrales Grafikpaket blieben bei beiden Engines erhalten. Die Wiederherstellung aus dem entpackten Programm-ZIP bestand in Chromium einschließlich Offline-Start.
