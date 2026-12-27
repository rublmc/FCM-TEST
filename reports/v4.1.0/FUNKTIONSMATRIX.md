# Funktionsmatrix 4.1.0 · Entwicklungsstand

| Paket | Umfang | Stand | Fehlender Nachweis oder Arbeit |
| --- | --- | --- | --- |
| A · Identitäten | 211 Referenzvereine, länderspezifische Auflösung, wiederholbare Migration | Teilweise technisch geprüft | Originalspielstand mit laufender Saison und historischen Aliasfällen prüfen. Export und Kopie einer neu angelegten 4.0.2-Testkarriere in beiden Browsern geprüft. |
| B · Grafiken | Archivbasierte Speicherung, geprüfte reale Aliasse, neutrale Ersatzwappen, atomarer Austausch | Neutraler Test in Chromium und WebKit | Original-Frischimport v1.4 samt 860 Bildern, 2.296 Schlüsseln, 211 ROW, 670 nativen IDs und 39 tatsächlichen Bildquellen im Backup bestanden. Originalwechsel v1.3.1 → v1.4 und tatsächliches Quota-Verhalten offen. |
| C · Reale Kader | Lech-Pilot mit 29 Einzelprofilen und Herkunft | Recherche begonnen | Nationalitäts- und Eligibility-Belege für den Pilot, restliche 210 Vereine, Identitätsabgleich mit der nativen DB und importierbare private Erweiterung |
| D · Hintergrundsimulation | Gemeinsame Match-, Markt- und Vertragsmechanik für ROW | Offen | Datenmodell, Einbau in Zeitfortschritt, Budgets, Transfers und Leihen, Aufstellungen und Ereignisse |
| E · Wettbewerbe | UEFA-Filter, Pool-Deduplizierung, Vaduz-Zugehörigkeit | Teilweise technisch geprüft | Offizielle Kontingente und saisonale Leistung, Liechtensteiner Pokalweg, weitere Ausnahmen und datenbasierte Nationalkader |
| F · Trainerwahl | ROW außerhalb nativer Liga- und Trainerwahl, direkte Aktion weist ROW zurück | Teilweise technisch geprüft | Weitere Vereinsangebote in laufenden Karrieren überprüfen. Nationaltrainerpfad mit kontrolliertem Angebot in beiden Browsern geprüft. |
| G · Abnahme | Isolierter Build, lokale Browserprüfungen, erste Baseline | Laufend | Endgültige Integration, Mehrsaisonläufe mit mehreren Seeds, Performance mit vollständigen Kadern, iPhone, TEST-Bereitstellung und finale ZIPs |

## Aktueller Stand zum Folgeauftrag A–L

| Paket | Stand |
| --- | --- |
| A · ROW-Import | Erweiterter Import, Dublettenprüfung, Speicherung und bestehende native Paketfelder mit 211 neutralen Kadern in beiden Browsern geprüft. |
| B–E · Betrieb, Kaderpflege, Transfers und Wettbewerbe | Gemeinsamer Spielerkader und Gegneraufstellung angeschlossen. Saisonale KI-Ergänzungen offen. |
| F · Nationalmannschaften | Separater Berechtigungsnachweis und Kontrollspieler geprüft. Weitere Auswahlpfade offen. |
| G · Spielstände | Neu angelegte ROW-Karriere und Reload geprüft. Migrations- und Transfervarianten offen. |
| H–K · Langzeit, Performance, Regression, Dokumentation | Erste Messung und Übergabe vorhanden. Weitere Prüfungen und Fortschrittsberichte offen. |
| L · Echtes Gesamtpaket | Ausstehend. Die Datenbankentwicklung läuft separat. |

Ergänzung zum Kalender- und Wettbewerbsstand. B/C sind im Vierwochen-Test in Chromium und WebKit geprüft. D umfasst gemeinsame Kauf- und Leihwege mit kontrollierten Transaktionen und Reload. Die freiwillige KI-Leihe im Transferfenster wird im Langzeitlauf beobachtet. E umfasst die vorhandenen UEFA-Wettbewerbe mit Ergebnissen der Vorsaison und den kanonischen Freundschaftsspielgegner. Der kontrollierte WebKit-Test ersetzt keinen Nachweis aller Saisonverläufe.

## Auslieferungsstand · Build 4100

| Paket | Tatsächlich belegt | Verbleibende Prüfung |
| --- | --- | --- |
| A | 211 kanonische Vereine, erweiterter Import mit 5.275 neutralen ROW-Spielern neben 37 Ligen und 670 nativen Vereinen, Dublettenabwehr, Altalias | Echtes Gesamtpaket in L |
| B/C | Wochenfortschritt, Saisonabgrenzung, Entwicklung, Verletzungen, Kaderpflege, Nachwuchs, Vertragsstand und zehn Bankspieler bei ausreichender Verfügbarkeit | Datenabhängige Sonderfälle in L |
| D | Vier kontrollierte Kaufwege, Leihgebühr, Rückkehr, beidseitige Leihgehaltsaufteilung und Kaufwechsel nach Reload | Reale Vertrags- und Leihfälle in L |
| E | Drei UEFA-Ligaphasen mit je 36 eindeutigen Teilnehmern, ROW-Zulassung nach simulierter Vorjahresleistung, Vaduz-Fall und ROW-Freundschaftsspiel | Ergebnisse mit tatsächlichen Kadern sowie zusätzliche seltene Qualifikationszweige |
| F | Belegte Berechtigung und neutraler Gegenfall, Verletzung, Nominierung, paralleler Vereinsjob, Freundschaftsspiel und Wiederaufnahme | Persönlich geführte Qualifikations- und Turnierzweige im erweiterten Datenbestand |
| G | Export und unabhängige 4.0.2-Kopie, identische native Spielpläne, erweiterte Karriere nach Transfer und Saisonwechsel, Offline-Neustart in beiden Browsern | Alte private Pakete im Zusammenspiel mit L |
| H | Je fünf Spielzeiten in Chromium und WebKit sowie ein zusätzlicher Saisonwechsel nach der Leihgehaltskorrektur | Mehrsaisonverlauf mit tatsächlichen Kadern |
| I/J | Browserbreiten, Importkapazität, isolierte Speicherbereiche, öffentliche Installierbarkeit und Offlinebetrieb. Repräsentative Regressionen in Karriere, Verein, Spielbetrieb und Nationalteam | Physisches iPhone, Originalsound und das tatsächliche vollständige Datenpaket |
| K | Entwicklungsstände, Fortsetzungsauftrag und Testnachweise auf FCM-TEST | Fortführung bei L |
| L | Importvertrag und neutrale Kapazitätsprobe abgeschlossen | Echte Gesamtdatenbank aus dem separaten Auftrag ausstehend |
