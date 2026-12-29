# 4.3.0 · Finanzbalance und Liveticker · Fortschritt

Entwicklung auf `dev/v4.3.0` ausschließlich in FCM-TEST. Remote-Stand vor Arbeitsbeginn: TEST-Branch 4.2.3 `79d246a`, TEST-Pages `e84cbdd`, LIVE `3ebce06`. Es gab noch keinen Remote-Branch `dev/v4.3.0`.

- A: Quell- und Berichtsanalyse gesichert. Bestehende Buchungswege und konkrete Prüfansätze stehen in [FINANZANALYSE.md](FINANZANALYSE.md).
- B läuft auf dem unveränderten Kandidaten 4.2.3. Der Runner ist `finance-season.cjs`. Ein anfänglicher Syntaxfehler der Messinstrumentierung wurde behoben. Ergebnisdateien und Protokolle stehen privat unter `../v430-private/`. Keine privaten Daten importieren oder kopieren, wenn sie nicht bereits lokal autorisiert vorliegen.
- Nächster Schritt: Referenzläufe verifizieren, fehlgeschlagene Läufe gezielt wiederholen und je Profil die Saisonbilanzen sowie KI-Auffälligkeiten auswerten. Finanzformeln erst nach der Referenzmessung ändern.
- C–L und M1–M8, Sandbox-Regression, TEST-Build 4300, ZIP, Pages und persönliche Abnahme sind offen. Keine LIVE-Änderung.

Fortsetzung: Entwicklungsbranch auschecken, diesen Bericht und die Analyse lesen, vorhandene private Ergebnisdateien prüfen. Mit `FCM_DATABASE`, `BASE`, `FCM_SEASON_RESULT` und `node reports/v4.3.0/finance-season.cjs <1–8> chromium` einzelne Profile reproduzieren. Der HTTP-Server muss den gewünschten Kandidaten ausliefern. Für die spätere Gegenprobe zusätzlich `FCM_CANDIDATE` setzen.

Weitere Bestandsbefunde: Der [Leihgehaltstest](finance-audit.cjs) weist 1.400 € statt der vertraglichen 1.000 € bei einer regulären Leihe mit eigenem Verleiher nach. Der vergleichbare ROW-Fall ergibt 1.000 €. Historische Finanztests aus 4.0.0 wurden zugeordnet. Die [Liveticker-Analyse](LIVETICKER-ANALYSE.md) erfasst Ursachen und wiederverwendbare Teile für M1–M8.

Die Baseline-Rohdaten und Einzelbilanzen sind private Ergebnisse und bleiben in `../v430-private/`. Der öffentliche Branch enthält den Runner sowie ausschließlich neutrale Fixtures und die technische Analyse. Für die spätere öffentliche Auslieferungsdokumentation separate neutrale Vergleichsläufe einplanen.

Der isolierte Entwicklungsbuild 4300 ist seit `c3b8fcf` vorbereitet. Finanz- und Spielmechanik entsprechen dabei noch 4.2.3. Pakete, die ausdrücklich für 4.2.3 markiert wurden, bleiben beim Reimport zulässig. Keine privaten Pakete im Kandidaten. Der Ausgangslauf nutzt weiterhin ausschließlich den separaten 4.2.3-Dateibaum.

Zwei Referenzprofile haben jeweils drei Spielzeiten bis zum Start 2029/30 abgeschlossen und die Wiederaufnahme nach jedem Saisonwechsel bestanden. Weitere sechs Profile sind eingeplant. Die neutralen Tests für Leihgehalt, KI-Kassenkorrekturen und die Einmalbuchung pro Spielereignis wurden ausgeführt. Die privaten Einzelergebnisse bleiben im lokalen Arbeitsverzeichnis.

M1–M3 und M6–M7 sind im isolierten Entwicklungsbuild umgesetzt. Die erste Browserabnahme sowie neutrale Detailtests zu Konferenz, Rangwechseln und wettbewerbsspezifischen Tabellen sind dokumentiert. [Liveticker-Prüfung](LIVETICKER-TESTS.md) Die Referenzsimulation nutzt weiterhin die unveränderte 4.2.3. C–L und die vollständige Abnahme sind offen.

G/D/E, Zwischenstand: Leihgehaltsverteilung, pauschale KI-Kassenanpassungen und erneute native KI-Saisonabrechnung gezielt korrigiert. Der neutrale Vorher-Nachher-Test ist bestanden. Die unveränderten Baseline-Läufe liefern weiterhin die Referenz. Eine Freigabe setzt den ausstehenden Vergleich der betroffenen Finanzpfade über mehrere Jahre voraus. M: Wechsellimit, schneller Doppelklick und Klappzustand nach Browser-Neuladen sind in Chromium und WebKit zusätzlich bestätigt.

J, Zwischenstand: Die Finanzübersicht stellt neben dem getrennten Kontostand die bereits bestehenden Präsidiumsvorgaben und das aus denselben Buchungen berechnete Restbudget dar. Vorhandene Altwerte werden gelesen. Für alte Karrieren ohne passende Saisonvorgabe erscheint kein zusätzlicher Zahlenblock. Keine neue Budgetberechnung.

[Zwischenprüfbericht](TESTBERICHT.md): 4.2.3-Spielstandkopie, Finanzansicht und Backups in Chromium und WebKit bestanden. Alle bis hier ausgeführten Baseline- und Gegenläufe liegen privat in `../v430-private`. Der fortsetzbare Runner `run-finance-matrix.sh` überspringt vorhandene vollständige Profile. Für den privaten Vergleich `node reports/v4.3.0/compare-finances.cjs <privater Referenzordner> <privater Kandidatenordner>` verwenden und ins private Verzeichnis umleiten. 4.3.0 ist ein Entwicklungsstand ohne Freigabe.

Aktueller Wiedereinstieg: Sechs vollständige 4.2.3-Referenzprofile, zwei weitere laufen. Ein erster Gegenlauf ist gestartet. Das nachfolgend korrigierte Spieltagsprämienfundament (`6c12eab`) muss für den endgültigen Gegenlauf enthalten sein. Für den Resume nur ausstehende oder auf älterem Kandidatencommit gelaufene Vergleichsprofile starten. Die aktuellen neutralen Prüfungen umfassen auch doppelte Sponsor-Übermittlung, Namenssponsor nach Laden und ROW-Abrechnung.

Der erste vorläufige Gegenlauf ist über drei Spielzeiten abgeschlossen. Der aktuelle Code einschließlich anteiliger Spieltagsprämie ist für die abschließende Matrix als unveränderliche Kopie unter `../v430-private/final-candidate` gesichert. Gegenprofile 1/4/6 laufen über 10/5/5 Spielzeiten, die übrigen über drei. Die ersten drei Spielzeiten der verlängerten Läufe dienen zusätzlich der Gegenüberstellung. Prüfprozesse und Startskript liegen unter `../v430-private/final-matrix`. Bei Unterbrechung zuerst die vollständigen JSON-Ergebnisse prüfen und per `run-finance-matrix.sh` nur fehlende Profile wiederaufnehmen. Der erste vorläufige Gegenlauf ersetzt diese endgültige Matrix nicht.

**B abgeschlossen.** Acht Referenzprofile, je drei volle Spielzeiten bis 2029/30. Die lokalen Dateien `baseline-1.json` bis `baseline-8.json` sind vollständig. Abschlussanalyse und private Auswertung befinden sich unter `../v430-private/VERGLEICH.md`. Laufende Vergleichs- und Langzeitmatrix vor weiteren Finanzentscheidungen auswerten. Kein TEST-Link und kein freigegebenes ZIP, bis alle Freigabekriterien bestehen.

## Fortsetzung · 28.12.2026

GitHub und der separat ausgecheckte Arbeitsbaum waren bei `81d24ad642296f573c1e7f7727e1a637e852b545`. Der frühere Checkout `/workspace/fcm-work/v423`, `/workspace/fcm-work/v430-private`, der darin gepinnte Kandidat und die Ergebnisdateien waren in dieser Umgebung nicht vorhanden. Auch die Suche in freigegebenen lokalen Ablagen und nach laufenden Prozessen ergab keine passende Sicherung oder Simulation. Die vorhandene Dokumentation über 24 Referenzsaisons bleibt gültig. Die zugehörigen Einzelmesswerte und der Zustand der Gegenläufe sind hier nicht nachprüfbar. Die private Sicherung wurde bei Michi angefragt. Es wurde kein Ersatzdatensatz als Vergleich mit der ursprünglichen Referenz gewertet.

Der Git-Baum von `candidates/v4.3.0` war bei `81d24ad` und `6c12eab` identisch (`1959267b73b418141431a01b4703c05933cbe05b`). Welche Kopie durch den früheren Lauf instrumentiert wurde, ist anhand dessen privater Pin-Datei zu bestätigen. Fehlt diese, lässt sich die Zuordnung nicht aus dem Git-Baum allein ableiten.

Unabhängige Regressionen: Kauf, Verkauf, Vertragsverlängerung, Leihe, Doppelklick und Wiederöffnung bestanden in Chromium und WebKit. Beide Browser reproduzierten, dass eine veraltete zweite Karriereinstanz einen bereits gesicherten Vertragsabschluss samt Buchung überschreiben konnte. Build 4300 vergleicht den geladenen und gespeicherten Stand jetzt vor Karriereschreibvorgängen. Beim Konflikt bleibt der gespeicherte Stand erhalten und das veraltete Fenster erhält einen Hinweis. An Finanzformeln wurde dabei nichts geändert. Beide Browser bestätigen, dass der zweite Schreibvorgang abgewiesen wird und der zweite Vertragsabschluss nach Neuladen genau einmal gespeichert werden kann. Einzelheiten und weitere Nachweise im [Prüfbericht](TESTBERICHT.md).

### Nächster konkreter Wiedereinstieg

1. Private Sicherung mit `baseline-1.json` bis `baseline-8.json`, `final-matrix/`, Pin und Protokollen außerhalb des Repositories wiederherstellen. SHA-256 der Sicherung kontrollieren, falls mitgeliefert.
2. Pro Profil Kandidatenpin, Profil, Engine, Seed, Paketidentität, Wiederaufnahmen, `end`, Fehlerliste und Saisonanzahl prüfen. Erwartet: 10 Spielzeiten bei Profil 1, je 5 bei Profil 4 und 6, je 3 bei 2, 3, 5, 7 und 8. Nur fehlende beziehungsweise ungültige Profile mit der ursprünglichen Datenbank und demselben Pin starten. Der Runner prüft Vollständigkeit, die Zuordnung zum Pin muss vor der Wiederaufnahme gesondert bestätigt werden.
3. `node reports/v4.3.0/compare-finances.cjs <privater Referenzordner> <privater Kandidatenordner>` verwenden, Ergebnis ausschließlich privat sichern. Die ersten drei Spielzeiten der verlängerten Läufe nutzen. Finanzvergleich und Abschlüsse nach Liga zuordnen. Weitere Änderungen anhand der Ursache bewerten. Der aktualisierte Spielstandschutz berührt die Finanzformeln nicht, gehört jedoch zur technischen Prüfung des späteren Auslieferungskandidaten.
4. Die offenen Einzelprüfungen im Prüfbericht abschließen. Anschließend erst ZIP und isolierte Pages-Auslieferung vorbereiten. GitHub-LIVE steht weiterhin bei `3ebce06343165785121df31ec5dd409daf975da7`.

### Gesicherter Prüfstand

Der Code-Kandidat `546be2666d63a91a0ec01368b581258dece1c44b` ist auf GitHub gesichert. Neu bestätigt sind Migration einer neutralen 4.2.3-Kopie, JSON-Rundlauf, Offline, Updates, zwölf Liveticker-Wettbewerbspfade und der Saisonabschluss mit Auf-/Abstieg in beiden Browsern. Der Kandidatenbaum ist gegenüber diesem Code-Kandidaten bytegleich. Die private Gegenmatrix samt Auswertung und die persönliche iPhone-Prüfung stehen aus. Die TEST-Auslieferung bleibt bis nach der technischen Abnahme offen.

## Nachgereichte Dateien · 28.12.2026

Das gelieferte 4.2.3-Programm-ZIP ist genau das in FCM-TEST dokumentierte LIVE-Archiv. SHA-256 `21fef126960c96c20d380e288118eb077b7c2c92f8009cd47fc7fcb73b0f8935`. Die Integritätsprüfung bestätigt alle ZIP-Einträge. Es enthält keine Finanzmatrix und kein Datenbankpaket.

Das neue private 4.2.3-JSON wurde in Chromium und WebKit getrennt in Build 4300 geladen und offline wieder geöffnet. Spieler, Verträge, Kontostände, Finanzledger, Verein, Saison, Spielplan und Taktik stimmten. Die Originaldatei blieb bytegleich. Die Daten aus dem Anhang bleiben außerhalb von GitHub.

Eine zusätzliche Paarmessung mit Profil 4 und Seed 4300 verwendet in beiden Varianten dieselbe lokal vorhandene Datenbank 2.0.0. Nur die Kompatibilitätsangabe ihrer privaten Testkopie wurde für beide Versionen erweitert. Alle Datenbytes des Pakets blieben gleich. Referenz ist der geprüfte TEST-Baum 4.2.3, Gegenlauf der Kandidat `546be26`. Drei Referenz- und fünf Kandidatensaisons sind abgeschlossen. Der Kandidat wurde nach fünf Saisonwechseln bis zum Beginn von 2031/32 erneut geöffnet. Private Protokolle, Prüfsummen und Baum-IDs liegen unter `/workspace/fcm-work/v430-resume/`. Dieser zusätzliche Vergleich ersetzt die ursprünglich gepinnte Matrix nicht. Das ursprüngliche Paket und die private Matrix sind in den Nachreichungen nicht enthalten.

Die lokale LIVE-Updateprobe von 4.2.3 auf 4.3.0 mit manuell bestätigtem Service-Worker-Wechsel und Offline-Neustart ist in beiden Browsern bestanden. Das bestehende [Verfahren für Auslieferung und Rückfall](VEROEFFENTLICHUNG.md) setzt die bestandene Finanzabnahme und separate LIVE-Freigabe voraus.

## Original-Datenbank für die Finanzabnahme · 28.12.2026

Das nachgereichte Paket 2.0.3 wurde über Manifest, ZIP-Integrität und SHA-256 geprüft. Beide Varianten erhalten exakt dasselbe gelieferte ZIP, einschließlich des unveränderten Manifests. Die acht historischen Referenzabschlüsse bleiben dokumentiert. Weil deren private Rohdaten und die frühere gepinnte Matrix hier fehlen, wird eine neue vollständige Paarmessung aus identischen Ausgangsdaten erzeugt. Die Zusatzmessung mit 2.0.0 bleibt separat erhalten.

- Referenzcode `219814cd0dc12617dd8dcc7c9b802f617ea51753`, Gegenlauf `546be2666d63a91a0ec01368b581258dece1c44b`. Beide Bäume wurden aus diesen Commits exportiert und bleiben während der Messung fest.
- Chromium, Seed 4300, die acht bestehenden Profile und die bisherigen Managementvorgaben. Referenz je drei Saisons. Kandidat Profil 1 mit zehn, Profile 4 und 6 mit je fünf, übrige mit je drei Saisons.
- Privater Arbeitsordner `/workspace/fcm-work/v430-db203`. Dort liegen `run.sh`, `pins.txt`, die Paketprüfsumme, private Protokolle und `results/`. Vor Wiederaufnahme Prozesse und Ergebnisdateien prüfen. `run.sh` überspringt vollständige Profile im selben gepinnten Ordner.
- Beide ersten Prozesse gestartet. Als nächstes erfolgreiche Saisonabschlüsse und etwaige Fehler prüfen. Nach Abschluss Vergleich und Auswertung ausschließlich privat, anschließend freigabefähigen Befund dokumentieren. Veröffentlichung und offizielles Release-Archiv hängen von dieser Abnahme ab.

Originalpaket 2.0.3 im lokalen LIVE-Updatepfad und nach Offline-Neustart in beiden Browsern geprüft. Für die spätere Gesamtauswertung `node reports/v4.3.0/compare-finances.cjs <privater Ergebnisordner> <privater Ergebnisordner> --require-complete` verwenden. Der normale Teilvergleich bleibt für Zwischenberichte nutzbar.

Der lokale Dateiabgleich für `/test-v4300/` ist vorbereitet und hat Startseite und die 37 Dateien des gepinnten Kandidaten bestätigt. Der öffentliche HTTPS-Abgleich bleibt bis zur freigegebenen TEST-Auslieferung ausstehend. Die Originaldatenbank-Matrix läuft weiter. Erste Referenzprofile und Kandidaten-Saisonwechsel sind abgeschlossen. Maßgeblich für die Prüfung aller acht Profile sind die vollständigen JSON-Dateien sowie Paket- und Kandidatenpin.

Weiterer gesicherter Zwischenstand der Originalmatrix: Profilpaar 1 (3/10 Saisons) und Profilpaar 4 (3/5 Saisons) sind abgeschlossen. Beide können beim Wiedereinstieg aus `results/` ohne Neulauf übernommen werden. Zur Laufzeitprüfsumme gehört `zwischenstand.sha256`. Währenddessen laufen die nächsten Profile im selben privaten Arbeitsordner. Die übrigen sechs Profilpaare und die zusammenfassende Bewertung sind offen.

Die Originalmatrix hat jetzt vier vollständige Paare (`1, 2, 4, 6`). Beide Fünfsaisonläufe und der Zehnsaisonlauf sind vollständig. Der zweigleisige Runner bearbeitet die verbleibenden Profile 3/5 und 7/8. Die ersten vier Paare wurden mit denselben Startzuständen verglichen. Private SHA-256-Liste für den aktuellen Abschlussbestand aktualisiert. Die technische Finanzfreigabe bleibt als Ganzes offen.

Originalmatrix abgeschlossen: acht vollständige Paare mit 24 Referenz- und 35 Kandidatensaisons. Strikter Vergleich, Startgleichheit und private Prüfsummen bestanden. Die Bedingungen und verbleibenden Aussagen zur Finanzbalance stehen im Prüfbericht und in der Finanzanalyse. Release-ZIP gegen den gepinnten Kandidaten entpackt und vollständig geprüft. Die nun vorbereitete TEST-Auslieferung benötigt noch die tatsächliche HTTPS-Prüfung. LIVE bleibt 4.2.3.

## TEST ausgeliefert und öffentlich geprüft

Der Kandidatencommit ist `10d757d2e489504287958206f83887493a46c045`, Code-Baum unverändert zu `546be26`. TEST-Pages-Commit `41b702421ade222ff9f44dc0903ef250d40f06c8`. Der [Workflow 52400963849](https://github.com/rublmc/FCM-TEST/actions/runs/52400963849) hat die Startseite und alle 37 Dateien über HTTPS mit dem Kandidaten verglichen. Chromium und WebKit haben dieselbe öffentliche Adresse, die getrennten Datenbanken, den Service-Worker-Scope und den Offline-Neustart bestätigt. Der öffentliche ZIP-Download stimmt bytegleich mit dem entpackt geprüften Archiv überein. LIVE wurde bei `3ebce06` verifiziert. Nächster Schritt ist die persönliche iPhone-Abnahme durch Michi mit einer Spielstandkopie. [Separater TEST-Start](https://rublmc.github.io/FCM-TEST/test-v4300/)
