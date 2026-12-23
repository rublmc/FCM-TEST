# Prüfprotokoll · Build 3603 TEST

Die Rohprotokolle liegen unter [tests](tests). Chromium verwendet eine frische temporäre Browserumgebung. WebKit ist Playwright-WebKit unter Linux. Synthetische Karrieren, Datenbank-, Grafik- und Audiofixtures sind unabhängig von persönlichen Spielständen. Der physische iPhone-Test steht aus.

| Szenario | Art und Ergebnis |
| --- | --- |
| Aufgaben, Merkliste und Verhandlungsentwurf | A in beiden Browsern. Unterreiterziel nach fremder Auswahl, vorgemerkter Spieler von Suchseite 2, separat begrenzte Seitennavigation, Sponsorentwurf bleibt nach Ausflug zu Finanzen erhalten. |
| Vorbereitung und Ligaspiel | A erreicht Wochenabschluss, Begegnungsvorbereitung über die Zentrale und Voransprache. D führt die Wechsel im Live-Modul aus. Langzeitprotokoll dokumentiert Ligaspiel-Abschlüsse mit Wiederaufnahme. |
| Wettbewerbe | B in beiden Browsern. Öffnen der letzten Ergebnisse und nächsten Spiele, manuell gewählter Spieltag, gleichnamige Staffeln, fremder Kader und vorhandene Berichtsszenen. |
| Training, Kalender, Jugend, Sponsorenansichten | C in beiden Browsern. Training manuell/Co und nach erneutem Laden, Monat navigieren und Kalenderdialog öffnen. Kader und Talentsichtung getrennt. |
| Bank, Verträge, NLZ und Kapitän | D in beiden Browsern. 0–5 Wechsel, zehn Plätze, lesbare freie Plätze, Vertragsraster, NLZ-Kosten/Abschluss, A→B→A und keine zweite identische Wahl. |
| Feldstärke, Formationen, Spielwoche, Transfersuche und Postfach | Chromium, Funktionssuite C. 13 Formationen und Platztausch gegen vorhandene Berechnung verglichen. Sieben Ligazeilen, Simulationsdatum, Einheit und aktuelle Tagesmarkierung, Länderfilter, Löschaktion und Nachricht mit Folgeaktion. |
| National- und Ligatabellen, Jugend, teuerste Ablösen, Trainerarchiv | Chromium, Funktionssuite B. Gefüllte Qualifikations- und Turnieransichten, Kürzung `85,5 Mio. €`, gültige Tabellenzellen bei 390 px. |
| Vor-/Halbzeitansprachen, Fitness und Noten | Chromium, Funktionssuite A. Beide Wiederholungssperren anhand des Zustands, volle Ersatzbank und Wechsel kontrolliert. |
| Seltene Situationen | Chromium, gezielte Szenarien: Torwart-Rot in Unterzahl mit Ersatztorwart, keine doppelte Ersetzung, 100 Elfmeterschießen mit Entscheidung. Reguläre Verlängerung und Elfmeterschießen außerdem im Saisonlauf. Verletzung mit vier Spielen Sperrzeit wurde nach Spielabschluss genau einmal gemeldet und nach erneutem Laden im Kaderzustand korrekt wieder angezeigt. Kombinationen aller möglichen Verletzungs-/Kartenzeitpunkte bleiben außerhalb der Stichprobe. |
| Nationaltrainer und Turniere | Chromium und WebKit mit Angebot, Nominierung, Freundschaft, Spielstart und Rückkehr. Gezieltes EM-Finale mit Wiederaufnahme sowie vollständige EM-/WM-Turnierberechnung in Chromium. |
| Trainervertrag, Presse und Präsidium | Trainervertragsziele, Verlängerungsstufen und Entlassungsschwelle in Chromium. Presseartikel, Chronik und Sponsoraufgabe aus Nachricht nach Länderpaketimport. Historische Verwaltungs- und Präsidiums-Sonderdialoge siehe Funktionsmatrix. |
| Saisonwechsel, Auf- und Abstieg und Vertragsablauf | Gezielte Abschlusstabellen in Chromium. Der reguläre Saisonwechsel führte Abstieg und Aufstieg aus. Vertragsablauf, Kapitän und Historie wurden nach erneutem Laden geprüft. Ein zweiter Saisonabschluss wurde abgewehrt. |
| Übertragungen, Kredit und Kosten | Chromium. Transferfenster mit 1 € zu wenig und ausreichender Deckung, zweite Ausführung ohne doppelte Abbuchung. Kreditantrag, Doppelantrag, Monatsrate und vorzeitige Tilgung. Personalabfindung und Sponsorkündigung gegen Budget geprüft. |
| Kalendermechanik und Ausbau | Chromium. Doppelte Terminanlage abgewiesen, Absage bei fehlendem Budget, NLZ-Startkosten und Monatsunterhalt. Stadion-Canvas mit Drehschaltfläche, Ziehen, Autorotation und Stopp. Kalenderabschluss von NLZ und Stadion im Langzeittest. |
| Taktik, Leihen, Verträge und Sponsorverlängerung | Gezielte 3.6.2-Regression in Chromium. Lange Rollenbezeichnung und Prozentwert bei 320 px, Einstellungserhalt zwischen Taktikreitern, Vereinslos, Vertragsende, Leihwappen, Verleihen und Rückkehr. Stadionnamensrechte bei 320 px verlängert. |
| Wappen und Flaggen | Beide Browser mit neutralem Grafikpaket. Celtic Glasgow, Celtic FC, Celtic, Bodø/Glimt, uneindeutige Namen und fehlende Grafik. Schottland war nicht aktiv spielbar. Vier britische Verbände getrennt. Originalgrafiken nur aus lokalem Nutzerpaket. |
| JSON-Kopien | Chromium 2.3.3 und 3.6.2, WebKit 3.6.2. Exportierte synthetische Spielstände geladen. |
| Spieler-ID beim Wiederöffnen | 3602 wiederholt unter fixierter Testuhr und gleichen Eingaben eine ID und lehnt danach das Laden ab. In 3603 erzeugen Chromium und WebKit unterschiedliche IDs und laden den Spielstand erneut. Alter und Stärke stimmen mit dem Kontrollfall überein. |
| Offline, Update und Speichertrennung | Chromium mit 3602/3603 unter derselben Test-Origin. Eigene Datenbanken und Cache-Scopes beider Versionen, vorheriger 3603-Worker aktualisiert, 3602-Cache unverändert, zwei Karrieren nach erneutem Offline-Öffnen fortgesetzt, 3603-Grafikpaket offline erneut geladen. |
| Manifest und Installierbarkeit | Frisches Chromium-Profil am lokalen Kandidaten. Manifest geladen und keine Installierbarkeitsfehler. Installation auf physischem iPhone bleibt offen. |
| Audio 242 | Beide Browser. Kanal und temporärer Testton, 650 ms Crossfade, Ereignisübergänge, Pause, Halbzeit und Neustart von AudioContext geprüft. Im Messfenster 595 Chromium- und 448 WebKit-Pegelproben, ohne registrierte Lücke. Kein Hörurteil zum privaten Originalsound. |
| Layoutinventur | 18 Routen einschließlich Startbildschirm, 62 Unterregister, neun Zielgrößen je Browser. Ergänzungsläufe deckten die zuvor ausgelassenen Unterregister ab. Kein festgestellter relevanter Überlauf im automatisierten Inventur-Snapshot. Gezielte Text- und Dialogprüfungen in den jeweiligen Tests. |

## Mehrjährige Karrieren

Beide Profile erreichten den Start der Saison 2031/32 am 07.07.2031. Die Läufe verwendeten unterschiedliche Vereine und Länderprofile. An jedem Saisonübergang wurde der Spielstand gespeichert und neu geöffnet. Nach dem Wiederöffnen wurden Saison, Datum, Spieltag, Rang, Kontostand, Spielerbestand und Spielplan verglichen.

| Seed und Ausgangsbedingungen | Abgeschlossene Saisons | Spiele | Ende |
| --- | ---: | --- | --- |
| 3302, DE und erster Bundesliga-Verein im Testdatensatz | 5 | 220, davon 170 Liga und 50 Pokal. Drei Elfmeterschießen | Build mit P59. 670 Vereine, 17.520 Spieler, rund 6,73 MB logischer Spielstand. |
| 3303, DE und AT mit zweitem Bundesliga-Verein | 5 | 211, davon 170 Liga, 40 Pokal und ein Nachholspiel. Vier Elfmeterschießen | Entwicklungsstand vor P59. 670 Vereine, 17.491 Spieler, rund 6,72 MB logischer Spielstand. |

Kontrollen umfassten eindeutige aktive Spieler-IDs und Spielberichtsschlüssel, gültige Tabellen und Kontostände sowie den Kalenderabschluss von NLZ- und Stadionauftrag. Beide Läufe führten Sponsor- und Ausbauaufträge sowie einen Scoutingauftrag aus. Beim vorigen Versuch von Seed 3302 schlug die Prüfung beim fünften Saisonwechsel wegen doppelter ID fehl. Das ursprüngliche Fehlerprotokoll bleibt erhalten. Der betroffene Ablauf und die gezielte Kollision wurden auf dem korrigierten Stand geprüft.

[Evidenz 3302](tests/season-1.json) · [Evidenz 3303](tests/season-2.json) · [ursprünglicher Befund](tests/season-1-vor-P59-fehler.log)

## Performance

Zeit in Millisekunden. Vorher ist der Kandidat 3602, nachher der Entwicklungsstand 3603. Live misst nur das Erzeugen der Ansicht, ohne DOM-Einbau. Archivtest enthält 64 Berichte mit je 18 Szenen. 
Die lokalen Messungen fanden bei geteilter Hostlast statt, einschließlich zweier parallel laufender Karrieren. Daraus folgt keine Geräteprognose.

| Messung | Vorher | Nachher |
| --- | ---: | ---: |
| Live-Ticker, Median / P95 über 150 Messungen | 1,1 / 17,7 | unter Messauflösung / 0,1 |
| Live-Aufstellungen/Konferenz, Median / P95 | 102,4 / 287,8 | 30,0 / 76,7 |
| Live-Statistik, Median / P95 | 3,5 / 42,4 | unter Messauflösung / 0,2 |
| Spielverlauf, Median / P95 | 5,1 / 42,5 | unter Messauflösung / 0,1 |
| Archiv, Median Spielanalyse / Verlauf / Bewertungen | 0,6 / 1,3 / 1,2 | 1,7 / 0,8 / 0,9 |
| Stadion, Median bis zum nächsten Animationsframe nach Drehen | 16,1 | 18,0 |
| Spielerprofil, Öffnen und Schließen inklusive Browsersteuerung, Median | 334,6 | 486,2 |
| Alle Länder, Karriereanlage im Nachlauf | 7048,7 | 4763,8 |
| Vertragsdarstellung, Median im Nachlauf | 8,8 | 15,4 |
| Spielersuche, Median im Nachlauf | 37,5 | 20,4 |
| Kadergröße, mit allen Ländern | 23 | 23 |

Live-Projektionen beschränken sich auf den aktiven Reiter. Tabellen- und Jugendmodule laden nur die relevanten Listen. Messung bei zwölf wiederholten Profildialogen: Anzahl der DOM-Knoten und Ereignislistener innerhalb jedes Builds stabil, gemessener JS-Heap unter Chromium stieg um rund 0,11 MB je Durchlauf. Diese kurze Stichprobe kann ein längerfristiges Speicherleck nicht ausschließen. Stadion- und Archivmessungen gaben keinen Anlass zu einem Umbau. Der Nachlauf zeigt niedrigere Werte bei Anlage und Suche und einen höheren im Vertragsraster. Die früheren Messungen mit wechselnder parallel laufender Last schwanken stärker. Für vergleichbare Gerätewerte wäre eine Messung bei einheitlicher Last auf dem Zielgerät nötig.

## Offene Nachweise

- Spezielle Kombinationen aus National-, Vertrags-, Verwaltungs- und Präsidiumsentscheidungen sind nur teilweise geprüft. Integrationsstand nach [Funktionsmatrix](FUNKTIONSMATRIX.md).
- Historische Fremdbegegnungen ohne gespeicherte Ereignisse zeigen nur die vorhandenen Daten. Entscheidungen über alte Sonderdialoge bleiben offen.
- Physischer iPhone-Test, persönliche Grafiken und privater Originalsound warten auf Michis [Abnahme](UPDATE-RUECKFALL.md).
