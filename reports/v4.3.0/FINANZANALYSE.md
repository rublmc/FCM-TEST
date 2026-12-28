# Finanzanalyse · Ausgangsstand 4.2.3

Referenz ist der geprüfte TEST-Baum `219814cd0dc12617dd8dcc7c9b802f617ea51753`, übernommen aus dem Entwicklungsstand `79d246ab2d01957878cf3c9ef2cf6d5f8cb89d09`. LIVE steht bei `3ebce06343165785121df31ec5dd409daf975da7`. Grundlage ist der tatsächlich ausgelieferte Kernel und nicht die ältere Roadmap. Die früheren Abnahmen und Berichte bleiben erhalten.

| Bereich | Aktuelle Regel und Zeitpunkt |
| --- | --- |
| Konto und Buchführung | `bookMoney` rundet auf ganze Euro und verbucht die Änderung am Vereinsbudget. Beim eigenen Verein werden Netto, Bruttoeinnahmen und Bruttoausgaben je Kategorie geführt. Ein Ereignisschlüssel schützt eigene Buchungen innerhalb der Saison. |
| Transfer- und Gehaltsrahmen | Die Transferprüfung berücksichtigt u. a. Kassenstand, Transfersperre, ausstehende Verpflichtungen und vorhandene Rollenlimits. `getAiTransferLiquidity` zieht von der Kasse eine Gehaltsreserve von 7,5 % beziehungsweise 10 % ab, plus ein Viertel des letzten Saisonverlusts. |
| Spielergehälter und Personal | `getUserPayroll` verteilt Leihgehälter auf beide Vereine. Reguläre Ligaspiele buchen anteilig Jahresgehälter und Personalkosten geteilt durch die Anzahl der Ligaspieltage. Bestehende Vertragsgehälter bleiben Vertragswerte. Gehaltsforderungen nutzen Stärke hoch 8,5, Altersabschläge und eine Datenbank-Mediankalibrierung zwischen 0,3 und 3. |
| Marktwerte, Kauf und Leihe | Marktwert nach `150 Mio. × (Stärke / 10)^9` mit Altersfaktoren und Rundungsstufen. Transferbasis beträgt bei auslaufendem Vertrag 40 %, bei einem weiteren Vertragsjahr 75 % des Marktwerts, bei vereinslosen Spielern null. Leihbasis liegt bei 9 % des Marktwerts, mit U23-Zuschlag. Abschlüsse, Boni, Beraterkosten und Kaufoptionen führen separate Pfade. |
| Spieltag | Heimspiele auf nicht neutralem Platz buchen Eintritt und Verpflegung. Kapazität begrenzt Besucherzahl. Nachfrage fällt bei höherem Preis mit Exponenten −1,70 beziehungsweise −1,45. Wetter, Gegner, Dach, Fanstimmung und Wettbewerb verändern die Prognose. Heimorganisation, Reise, Erfolgsboni und Zinsen werden separat abgerechnet. |
| Stadion | Stadionunterhalt gehört zu den jährlichen Betriebskosten. Liga-Grundkosten liegen bei 9 / 3 / 0,9 Mio. € je nach Ebene. Bau- und Ausbauaufträge laufen getrennt vom Bildpaket. Kosten werden bei Beauftragung abgebucht. Kapazität, Dach und VIP-Anteil beeinflussen spätere Einnahmen. |
| Sponsoring und Namensrechte | Hauptsponsor, Bande, Ausrüster und Namensrechte zahlen nach Vertragswert je Ligaspiel. Bande und Namensrechte zahlen nur zuhause. Es gibt Antritts- und Erfolgsprämien, Laufzeitmultiplikatoren und Verlängerungen zum Saisonwechsel. Der Stadionname kommt weiterhin aus dem Vertrag. |
| TV, Vermarktung, Pokal | Rohe TV-Summe richtet sich nach Rang und Ligaebene. Die Spannweiten sind 20–66, 9–21 und 2,5–5,5 Mio. €. Die Abrechnung verteilt TV, Merchandising und Betriebskosten auf Ligaspieltage. Pokal- und Europaprämien kommen aus rundenbezogenen Tabellen, europäische Ligaphasen zusätzlich aus den Spielergebnissen. |
| Jugend, Scouting, Training | Jugendaufnahmen, Scoutingaufträge und Infrastruktur haben eigene Buchungszeitpunkte. Die laufende NLZ-Zahlung erfolgt monatlich. Trainingslager und gebuchte Termine werden separat abgerechnet. Kreditrate und Zinsen laufen über eigene Ledger-Kategorien. |
| KI und ROW | Native KI-Vereine rechnen am Saisonende geschätzte Zuschauer-, Sponsoren-, TV- und Merchandisingumsätze sowie Kader-, Personal-, Spieltags- und Betriebskosten ab. Historische Rücklagen- und Entwicklungsregeln bleiben Ausgangspunkt. ROW führt eine eigene saisonale Abrechnung. |

## Nachweisbare Prüfansätze

- `aiPayrollByClub` teilt Gehälter nur bei Leihen mit ROW-Beteiligung. Eine reguläre Leihe belastet den Leihverein mit dem vollen Gehalt. Der eigene Verein hingegen rechnet seine vertragliche Quote. Je nach Konstellation ist dadurch mehr oder weniger als ein volles Gehalt im Gesamtbestand möglich. Die Einsatzstellen für Liquidität, Saisonabrechnung und Kalibrierung sind getrennt zu prüfen.
- Der rohe TV-Tarif berücksichtigt keine Länderkennung. Ob die bestehende vereinsbezogene Kalibrierung die Unterschiede sinnvoll abbildet, muss der Vergleich über die acht Profile zeigen.
- Die eigene Ligaspieltagabrechnung besitzt eine atomare Buchungsgruppe. Pokalfortschritt und Saisonabrechnung verwenden unterschiedliche Schutzmechanismen. Ein fehlender Ledger-Schlüssel allein belegt dort noch keine Doppelbuchung.
- Die gezielte Analyse der Vertrags-, Bau- und Transferpfade wird mit ausgeführten Regressionen und dem Vorher-Nachher-Vergleich ergänzt.

## Reproduzierbare Referenzmessung

`finance-season.cjs` übernimmt den Saisonablauf aus 4.2.3 und instrumentiert den Saisonabschluss im Browser. Der Spielekernel im Repository wird dazu nicht verändert. Der Runner lädt das unveränderte DB-Paket über eine nur im Testbrowser abgefangene lokale Route. Die acht Profile werden aus der Datenbank über Liga-ID und Startbudget ausgewählt. Zufallsseed 4300, drei Spielzeiten, identische Managementvorgaben. Ausgabe ausschließlich lokal außerhalb des Repositorys. Der zunächst gemessene Ablösedurchschnitt betrifft die im bestehenden Transfernachrichtenpuffer dokumentierten Fälle.

## Erster bestätigter Rechenfehler

`node reports/v4.3.0/finance-audit.cjs` führt die tatsächlichen Gehaltsfunktionen aus 4.2.3 mit einem neutralen Fall aus. Bei 1.000 € Gehalt und 60 % Anteil des entleihenden Vereins werden in einer regulären Leihe 1.400 € berücksichtigt (400 € beim eigenen verleihenden Verein, 1.000 € beim KI-Entleiher). Bei einer ROW-Leihe ergibt derselbe Fall korrekt 1.000 €. Die Feststellung ist ein Mechaniknachweis, keine Schätzung ihrer Häufigkeit im Saisonlauf.

Historische Referenz: Der Finanztest aus 4.0.0 prüfte vorgemerkte Transfers, Sponsor- und Personalzahlungen, Kredit, Verhandlung, Kalenderbudget, Talentsichtung, Fanbuchung und Präsidiumsreaktion. Diese damaligen Einmaltests bleiben Vergleichsmaterial, decken aber den nachgewiesenen Unterschied bei gewöhnlichen Leihen nicht ab. [Abnahme 4.0.0](../v4.0.0/ABNAHME.md)

## Vermögensgrenzen der KI

`settleAiSeasonFinances` wendet nach der regulären Saisonrechnung eine harte Obergrenze von 400 Mio. € an. Die Untergrenze beträgt −45 Mio. € in Erstligen und −9 Mio. € in unteren Ligen. Die Differenz ist in `aiFinanceHistory.adjustment` erkennbar, besitzt aber keinen eigenen wirtschaftlichen Vorgang. Eine neutrale Prüfung des bestehenden Abrechnungspfads belegt beide Effekte. Diese Eingriffe sind von den separaten, bereits begrenzten Solidarmitteln und nach Liquidität berechneten Investitionsausgaben zu unterscheiden. Die genaue Wirkung einer Korrektur ist im Mehrjahresvergleich zu ermitteln. Bereits gebuchte Beträge in bestehenden Karrieren bleiben unangetastet.

## Erste Korrekturen im Entwicklungsbuild

Die Abrechnung verteilt Leihgehälter jetzt in allen Ligen mit derselben Funktion auf beide Vereine. Bei fehlender Quote trägt der entleihende Verein das volle Gehalt. Die bestehende Einkommenskalibrierung greift bei regulärer Neuberechnung auf dieselbe Gehaltsverteilung zu. Unterschriebene Gehaltswerte und vorhandene Buchungen werden nicht verändert. Die Rücklagenberechnung beim KI-Transfer bleibt separat zu prüfen.

Die KI-Saisonabrechnung ersetzt den resultierenden Kontostand nicht mehr durch pauschale Höchst- und Tiefstbeträge. Die bereits bestehenden, im Nettoergebnis kalkulierten Investitionen und Solidarmittel bleiben erhalten. Ein bereits für diese Saison in der Vereinshistorie erfasster nativer KI-Verein wird bei erneuter Ausführung nicht doppelt belastet. Der neutrale Test bestätigt die Vertragsquote und den Wegfall der unbegründeten Kassenanpassungen. Vergleich der realen Referenzprofile und Auswirkungen auf langfristige Handlungsfähigkeit sind noch offen.

Die eigene Spieltagsprämie verwendet für künftige Buchungen dieselbe anteilige Gehaltsbasis wie der bestehende Finanzplan. Damit wendet die Vorschau bei Leihspielern dieselbe Quote wie die Abrechnung an. Die Prämienfaktoren von 0,85 % für Siege und 0,28 % für Unentschieden bleiben bestehen. Diese Ergänzung ist in einem weiteren Vergleichslauf zu berücksichtigen.

## Gepinnter Vergleich mit Originaldatenbank 2.0.3

Die neue Matrix verwendet dieselben Steuerungsregeln, denselben Seed und identische Startdaten pro Profil. Acht Referenzprofile mit je drei Saisons und acht Kandidatenprofile mit insgesamt 35 Saisons wurden abgeschlossen. Die ersten drei Spielzeiten jedes Profils wurden verglichen. Saisons nach einem Auf-/Abstieg oder Trainerwechsel wurden der tatsächlich gespielten Liga zugeordnet.

- Die getestete Verteilung der Leihgehälter ergibt genau das Vertragsgehalt. Alle 59 Saisonberichte enthalten gebuchte Gehälter und erfasste Ablösen. Die im Spiel gespeicherte Transferhistorie bestimmt die Stichprobe der Ablösen.
- Die in der Vergleichsphase geringfügig häufigeren negativen nativen KI-Kassenbestände begründen für sich keinen neuen pauschalen Ausgleich. In den Fünf- und Zehnsaisonläufen wurden auch Reserven oberhalb der ehemaligen Obergrenze beobachtet. Es gab keine doppelte Saisonabrechnung im gezielten Wiederholungstest.
- Die Gehalts-, Ablöse- und Zuschauerwerte sind in einer privaten Vergleichstabelle nach Profil und Liga zusammengeführt. Bei abweichenden sportlichen Ergebnissen ändern sich Folgeerlöse und die Ligazugehörigkeit. Ein rechnerischer Unterschied darf deshalb nicht vollständig der Finanzformel zugeschrieben werden.
- Ein kleineres Vereinsprofil erreichte nach mehreren Abstiegen und einem Trainerwechsel im verlängerten Lauf einen negativen Saisonendbestand. Die anderen Kandidatenprofile schlossen ihre geprüften Spielzeiten ohne solche eigenen Endbestände ab. Die passive Strategie erzielte keine Sponsoreinnahmen. Die getrennten Sponsor- und Infrastrukturtests wurden mit tatsächlichen Abschlüssen ausgeführt. Eine neue Unterstützungsmechanik war für den beobachteten Einzelverlauf nicht erforderlich.
