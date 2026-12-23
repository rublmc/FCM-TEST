# Technische Abnahme · FC Manager 27 3.6.3 TEST

**Technische Abnahme für den isolierten TEST-Kandidaten bestanden, mit den dokumentierten Beleggrenzen.** Branch `dev/v3.6.3`, Kandidat `candidates/v3.6.3`, Build 3603. Ausgangsbranch zum Beginn `18a8c84fc47274a1b089afb51302e9cae7c1d2c4`, ausgelieferter 3602-Stand `91dbaa496462a32a120851d2996999185e8cda14`. Vorherige Testversionen und das Live-Repository sind vom Entwicklungsbranch getrennt. Persönliche iPhone-Abnahme ausstehend.

## P01–P54

„Historisch“ verweist auf die [3.6.1-Abnahme](../v3.6.1/ABNAHME.md) und die [3.6.2-Abnahme](../v3.6.2/ABNAHME.md). „Browserinventur“ belegt Aufruf und Darstellung in den dokumentierten Zuständen. Sie deckt nur die dort tatsächlich ausgelösten Aktionen ab. Tests D beziehen sich auf das Arbeitspaket 3.6.3. Abweichende Prüfstände werden beim jeweiligen Ergebnis genannt.

| Punkt | Stand und Nachweis |
| --- | --- |
| P01 Dynamische Feldstärke | D gleicht sichtbare Stärke mit der vorhandenen Formel ab. Weitere Formationswechsel in Funktionsregression. |
| P02 Positionen, Nachname, Trikot | Bestehende Anzeige in Browserinventur; historische Abnahme. |
| P03 Mini-Ligatabelle | Historisch sieben Mannschaften, Anzeige in Zentrale erhalten. |
| P04 Simulationsdatum | Browserinventur und Kalenderfortschritt. Die Anzeige verwendet den Simulationsstand. |
| P05 Trainingswoche / Heute | Historisch geprüft. Trainingsplan meldet weiterhin den aktuellen Simulationswochentag. |
| P06 Trainingsansichten | C prüft Anzeige ohne Editierfelder, Umschalten manuell/Co und Fortsetzen mit gespeichertem Plan. |
| P07 Nationalitätsnamen | Historisch getestet, Transfersuche und Länderfilter in Browserinventur erreicht. |
| P08 Nationalkader, Quali, Turnier | Browserinventur und historische Spezialfälle; gefüllte Turnieransichten über Fixture-Tests. |
| P09 Wettbewerbs- und Ligatabellen | B öffnet Tabellen und fremde Kader, Browserinventur an neun Größen. |
| P10 Eigene Wettbewerbe | B prüft den getrennten Überblick. Wettbewerbszweige bleiben im bestehenden Kernel. |
| P11 Torschützen | Tabelle pro Liga oder Pokal, vorhandene Ereignisse aggregiert. B und historische Torschützenbelege. |
| P12 Jugendtabellen | C öffnet den gefüllten Kader, P38-Layout geprüft. |
| P13 Teuerste Transfers | Historisch und Browserinventur; spezielle Summenprobe in Funktionsregression. |
| P14 Trainerarchiv | Historisch und Browserinventur. |
| P15 Postfach | Kategorien, Weiterleitung und Datenpfad erhalten. Filter- und Löschprobe in Funktionsregression. |
| P16 Stadionausbaustufen | Grafikkern unverändert gegenüber 3602. Ausbau, Canvas und Abschluss getrennt geprüft. |
| P17 Stadiongrundrauschen 242 | Persönliche Bestätigung für 3.6.1. Chromium: technischer Crossfade, Ereignismischung, Halbzeit, Pause und Wiederaufnahme mit neutralen Testdateien. Siehe Tonprotokoll. |
| P18 Zehn Live-Ersatzplätze | D prüft zehn Plätze bei null bis fünf Wechseln. |
| P19 Spieleranzeige im Live-Spiel | D und Browserinventur öffnen Aufstellung bei aktiver Partie. Funktionsregression prüft gleichzeitige Anzeige. |
| P20 Mannschaftsansprachen | A erreicht Voransprache. Wiederholungssperre in gesonderter Funktionsregression. |
| P21 Taktikmodule | Vier getrennte Unterregister in beiden Browsern. Historischer Nachweis für Einstellungen und Rollen. |
| P22 Transfersuche mit Wappen | Browserinventur und historischer Nachweis für Verein und Vereinslos. |
| P23 Vertragsrestlaufzeit | D prüft einheitliches Raster. Restlaufzeit und Alarmstufen historisch belegt. |
| P24 Laufende Leihen | Chromium prüft gefüllte Leihliste mit beiden Wappenzuordnungen und Rückkehr. |
| P25 Eigene Spieler verleihen | Regressionssuite prüft die Verleihaktion und Rückkehr genau einmal. Menüpfad Transfers → Leihen. |
| P26 Sponsorenverlängerung | Chromium prüft eine abgeschlossene Verlängerungsverhandlung. C und P46 prüfen Ansichten und Entwurf. |
| P27 Wappen/Flaggen | Celtic und Bodø/Glimt, uneindeutige Namen und britische Verbände mit Testgrafiken. Persönliches Grafikpaket offen. |
| P28 Nächstes Spiel | C prüft zwei barrierefrei beschriftete Wappen/Fallbacks in der Zentrale. |
| P29 Wettbewerbe entflechten | B prüft eigene Übersicht, Tabelle, Spielplan, Ergebnisse und Detailzugriff. |
| P30 NLZ | D prüft Startkosten, Sperrgrund, Zielstufe, Termin, eine Abschlussbuchung und erneut verfügbaren Ausbau. Kalenderabschluss auch in den Langzeitläufen. |
| P31 Training trennen | C prüft Übersicht und Plan mit manueller Planung, Co-Modus und gespeicherter Wiederaufnahme. |
| P32 Layouteditor | C prüft die Standardanordnung mit alten Layoutpräferenzen. Zahnräder und dazugehörige Handler/Prototypdateien entfernt. Kompaktoption erhalten. |
| P33 Bank/Tribüne | D prüft Stärkewert in der Reserve und die effektive Feldstärke. |
| P34 Verträge | D und Browserinventur an 320 px und PC. Spieler, Dauer, Gehalt und Aktionen zugeordnet. |
| P35 Freie Bankplätze | D prüft null bis fünf Wechsel, Zahl der freien Plätze, Wechselzähler und Textbreite. |
| P36 Gesamtes Spiel | Chromium und WebKit, 17 Fachmodule plus Startbildschirm, 62 Unterregister. Zustandsabhängige Dialoge siehe Tests und Funktionsmatrix. |
| P37 Lange Trainingseinheiten | C und Browserinventur, Plan- und Fortschrittsdarstellung mit tatsächlichen Einheiten. |
| P38 Jugendkarten | C prüft gefüllte Ansicht und Verfügbarkeit des Spielerprofils. |
| P39 Kapitänshistorie | D prüft A→B→A und wiederholte identische Wahl. Alte Einträge bleiben lesbar. Ein gezielter Saisonwechsel mit anschließendem Öffnen erhält Amtsinhaber und Historie. |
| P40 Default-Termin und Auswahl | B prüft letzten abgeschlossenen, nächsten offenen und manuell gewählten Spieltag. |
| P41 Überschrift | Umbruch an Wortgrenze. Browserinventur bei 320/375 px. |
| P42 Navigationsleiste | Deckende Leiste mit reserviertem Abstand und Safe Area. Browserinventur, physisches iPhone ausstehend. |
| P43 Stärkepräzision | D gleicht Feldstärke rechnerisch ab. Anzeige deutsch formatiert, Stärke und Sortierung bleiben numerisch. |
| P44 Direkte Navigation | A prüft Vertragsaufgabe und Personalverwaltung bei absichtlich anderem Tab. Explizite Postfach- und Scouting-Ziele vorhanden. |
| P45 Seiten-/Merkliste | A prüft Merken von Suche Seite 2, leere und kurze Listen, bestehende Merkliste-Obergrenze 30 und gültigen Seitenindex bei Suche über 40 Treffer. |
| P46 Verhandlungen | A prüft Sponsorentwurf über Navigation hinweg, ohne Finanzformular. Entwurfssperre und Fachzuständigkeit für Spieler-, Personal-, Sponsor- und Kreditverhandlungen. |
| P47 Spielvorbereitung | A prüft Wochenabschluss, Wechsel in die Managerzentrale und Begegnungsvorbereitung bis Voransprache. Regulärer Co-Trainer-Pfad über Langzeittests. |
| P48 Kalender | C prüft Übersicht ohne Monatsduplikat, Monatswechsel und Tagesdialog. |
| P49 Jugend / Scouting | C prüft getrennte Kaderliste, Talentsichtung und Scouting. P60 bündelt die vollständige Beobachtungsliste im Transfermarkt. |
| P50 Sponsoren | C prüft separate Listen und Verhandlungen, Verhandlungstest A. |
| P51 Live-Ticker / Spielverlauf | Gemeinsames Ereignisprotokoll, acht Einträge im Ticker und separate Chronik. Keine zweite Darstellung des Spielfelds im Ticker. |
| P52 Gleichnamige Staffeln | B prüft eindeutige Bezeichnungen und Auswahl. IDs bleiben fest. |
| P53 Ursprüngliche Details | B prüft Vereins-/Kaderdialog und echte Tore, Karten und Wechsel aus dem Archiv. Umfang und Grenzen in der [Funktionsmatrix](FUNKTIONSMATRIX.md). |
| P54 Talentsichtung | C prüft 249.999 €, 250.000 € und vollen Kader. Zwei neue Spieler und genau eine Geldbewegung beim gültigen Aufruf. Schnelle Doppelbetätigung mit ausreichendem weiterem Budget löst nur eine Sichtung aus. |

### Neue Befunde

- **P55** Ergebnisschlüssel können in späteren Saisons wiederkehren. Die Detailansicht verlangt zusätzlich den tatsächlich zugehörigen Termin sowie passende Mannschaften und Ergebnis. Die gespeicherten Spielberichte bleiben unverändert.
- **P56** Die Schnellaktion „Transfers“ brach auf schmalen Bildschirmen innerhalb des Wortes um. Die Schnellaktionen bilden bis 430 px zwei Reihen.
- **P57** Die Managerzentrale und das Vorbereitungsmodul verwenden dieselbe Aktion für den aktuellen Wochen- oder Begegnungszustand. Ein Umweg über die Zentrale löst die aktuelle Vorbereitung aus.
- **P58** Der Kreditantrag behält gewählten Betrag und Laufzeit beim Wechsel der Finanzansicht und wird nach erfolgreicher Verarbeitung geleert.
- **P59** Seed 3302 erreichte den letzten Saisonwechsel, an dem die Erzeugung eine vorhandene Spieler-ID wiederverwenden konnte. Der Generator prüft nur neue IDs gegen den aktuellen Spielerbestand. Die IDs vorhandener Spieler werden nie umgeschrieben. Der erzwungene Wiederholungsfall liefert in 3602 zwei gleiche IDs, gefolgt von einem abgewiesenen Wiederöffnen. In 3603 ergeben Chromium und WebKit zwei unterschiedliche IDs bei gleichen Testwerten für Alter und Stärke. Der betroffene Seed 3302 erreichte nach der Korrektur Saison 2031/32 mit eindeutigen IDs und erneut geladenem Spielstand.
- **P60** Scouting zeigt die Anzahl beobachteter Spieler und verlinkt direkt zur vollständigen Beobachtungsliste. Suchaufträge, Ergebnisse und Scoutberichte bleiben im Scouting. Chromium und WebKit prüften den Link bei zuletzt ausgewähltem Personalreiter.
- Altes Vorschau-Kommando ohne erreichbaren Bedienpfad entfernt. Nachrichten mit abgelaufenem Angebot bleiben lesbar und zeigen den Status der Aktion.

### Änderungen an Doppelungen und Zugangspfaden

| Bereich | Ergebnis |
| --- | --- |
| Wettbewerbe | Fünf fachlich getrennte Register und kompakte Teilnahmeübersicht. Wieder erreichbare Detailpfade aus 2.3.3. |
| Training | Bearbeitung im Plan, Auswertung und Einheitenerklärung in den Informationsansichten. |
| Kalender | Überblick mit nahen Terminen, eigener Monats-/Wochenraster, separate Terminverwaltung. |
| Jugend und Scouting | Übersicht mit Status, Kaderbearbeitung, Scouting für die Spielersuche und eigener Bereich für Talentsichtung. |
| Sponsoren und Finanzen | Verträge, Angebote und Verhandlung getrennt. Finanzen behält Buchungen und Kredite. |
| Livespiel | Kurzchronik und Verlauf, ein Ereignisbestand, Aufstellung im zuständigen Register. |
| Veraltete Bedienung | Individuelle Layoutanordnung entfernt. Kompaktpräferenz und alte Spielstände werden weiterhin gelesen. |

Sinnvolle Überschneidungen sind erhalten. Dazu zählen Kurzmeldungen mit Verlinkung zum Postfach, Kader-Vertragsübersicht und Vertragsbearbeitung, Finanzübersicht und detaillierte Buchungen sowie Stadionübersicht und Einnahmen.

## Browser und Screenshots

Chromium und Playwright-WebKit. 320×568, 375×667, 390×844, 430×932, 480×960, 1280×720, 1440×900, 1920×1080 und 844×390. Die Grundinventur prüfte alle Unterregister bei 320, 390 und 844 im Querformat. Der Ergänzungslauf deckte die übrigen 45 Unterregister an sechs weiteren Größen ab. Die vier Live-Reiter wurden bei allen Größen geprüft. Automatische Erfassung überprüfte Dokument, Tabellenzellen, Panels und Schaltflächen auf abgeschnittenen Inhalt. Zustandsbezogene Texte und Bedienelemente wurden zusätzlich in A–D abgefragt. Keine Gleichsetzung mit einem physischen Gerät.

- Managerzentrale und Layoutpräferenz [vorher](screens/P28-P32-vor.jpg) · [nachher](screens/P28-P32-nach.jpg)
- Wettbewerbe [vorher](screens/P29-vor.jpg) · [nachher](screens/P29-nach.jpg)
- Ergebnisse [vorher](screens/P40-vor.jpg) · [nachher](screens/P40-nach.jpg)
- Training [vorher](screens/P31-vor.jpg) · [nachher](screens/P31-nach.jpg)
- Kalender [vorher](screens/P48-vor.jpg) · [nachher](screens/P48-nach.jpg)
- Jugend [vorher](screens/P49-vor.jpg) · [nachher](screens/P49-nach.jpg)
- Sponsoren [vorher](screens/P50-vor.jpg) · [nachher](screens/P50-nach.jpg)

- NLZ [vorher](screens/P30-vor.jpg) · [nachher](screens/P30-nach.jpg)
- Aufstellung und Stärke [vorher](screens/P33-vor.jpg) · [nachher](screens/P33-nach.jpg)
- Verträge [vorher](screens/P34-vor.jpg) · [nachher](screens/P34-nach.jpg)
- Live-Bank nach fünf Wechseln [vorher](screens/P35-vor.jpg) · [nachher](screens/P35-nach.jpg)
- Live-Ticker [vorher](screens/P51-vor.jpg) · [nachher](screens/P51-nach.jpg)
- Merkliste im Scouting [vorher](screens/P60-vor.jpg) · [nachher](screens/P60-nach.jpg)
- Überschrift und Dock [vorher](screens/P41-P42-vor.jpg) · [nachher](screens/P41-P42-nach.jpg)

[Ausführliche Prüfszenarien und Leistungsmessungen](TESTERGEBNISSE.md).

## Bewertung und Freigabe

Die belegten Einschränkungen lassen die isolierte TEST-Bereitstellung zu. Sie betreffen die persönliche Geräteprüfung, die Verfügbarkeit historischer Ereignisse und die in der Funktionsmatrix offenen Altwerkzeuge und Sonderdialoge. Für eine Live-Entscheidung werden Michis persönliche Prüfung und ausdrückliche Freigabe benötigt. Das Projekt bleibt bei 3.6.3.


[Update-/Rückfallplan und persönliche Abnahmeliste](UPDATE-RUECKFALL.md). [Veröffentlichungs-, Installations- und Archivnachweise](VEROEFFENTLICHUNG.md) sind geprüft. Die gesicherte Version 3.6.2 bleibt der Rückfall. Die persönliche iPhone-Prüfung mit dem privaten Originalsound und eine separate Live-Freigabe stehen aus.
