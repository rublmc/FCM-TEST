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
