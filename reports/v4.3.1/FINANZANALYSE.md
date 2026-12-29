# Finanzbalance · 4.3.1

Die [Finanzanalyse 4.3.0](../v4.3.0/FINANZANALYSE.md) bleibt Grundlage für TV, Zuschauernachfrage, Sponsoren und Namensrechte, Vermarktung, Stadionbetrieb und Ausbau, Gehälter, Transfers und Kosten von Krediten, Nachwuchs, Scouting und Lagern. Alte Fehlerstände daraus sind historisch. Zwei konkrete Aspekte sind geprüft.

## Leihzahlungen in der Transferreserve

Der Vergleichsfall mit 1 Mio. € Leihgehalt bei einer Quote von 60 % zeigt den Fehler. Vorher reservierten die beiden Vereine in Ligaebene 2 bei je 1 Mio. € regulärem Kadergehalt zusammen 300.000 €, aber ausschließlich der entleihende Verein hatte einen Leihanteil in seiner Reserve. Künftig liegen 140.000 € beim Verleiher und 160.000 € beim Entleiher. Die Gesamtreserve bleibt gleich. Der Test prüft normale Gehälter und die Mitgliedschaft im Index nach Rückkehr und erneuter Leihe. Vertragswerte, Prozentsätze und Verbuchungszeitpunkte bleiben erhalten.

## TV und Förderkalibrierung

Der Roh-TV-Tarif variiert nach Ligaebene und Rang und nutzt keine Länderkennung. Bei einheitlicher Rangmethode und 21 Erstligen mit 350 Vereinen liegt der Median des Vereinsfaktors in 17 Ligen an der Untergrenze 0,5. Vier Ligen liegen darüber. Das belegt eine Kompression, für sich aber keinen angemessenen alternativen Tarif. Ligaebene, Kosten, TV und übrige Einnahmen werden im Variantenvergleich getrennt ausgewertet.

Die 35 verfügbaren Kandidatensaisons von 4.3.0 lieferten Quartile für Schlussbestand relativ zu regulären Einnahmen von etwa 77 %, 132 % und 270 %. Daraus stammt der erste Ansatz, die historisch beobachtete Höchstliquidität eines förderfähigen Vereins unter 75 % seiner regelmäßigen Einnahmen zu verlangen. Die historischen Werte sind kein Beleg für eine ausgewogene neue Förderhäufigkeit. Die Förderung ist daher zunächst als Prüfstand eröffnet.

Die Startparameter erlauben höchstens 20 % des konkreten Auftrags, 2 % der durchschnittlichen regelmäßigen Einnahmen und 500.000 € pro Vorhaben. 500.000 € entsprechen 2 % eines Jahresumsatzes von 25 Mio. €. Die kumulierte Obergrenze von 1,5 Mio. € entspricht drei maximalen Zuschüssen über eine Karriere und gilt zusätzlich je Verein. Nur Geld nach Abzug laufender Verpflichtungen und einer Monatsbetriebsreserve trägt den Eigenanteil. Zwei beobachtete Vorjahre und das höchste verfügbare Guthaben dämpfen Effekte absichtlicher Ausgaben. Für sehr reiche Vereine gelten zusätzliche Liquiditäts- und Einnahmengrenzen. Sie beeinflussen keine normalen Kontostände.

Die vorläufige Grundchance beträgt 12 % je tatsächlich geeignetem Vereinsjahr, mit vorhandener Fanstimmung und Reputation als Faktoren. Ein stabiler Vereins-, Saison- und Karrierewert bestimmt den Wurf. Ein Angebot sperrt ein weiteres für drei Saisons, auch nach Ablehnung. Das Angebot gilt höchstens 180 Spieltage und innerhalb derselben Saison. Die Zahlen sind erst nach der Messung über mehrere Seeds und Strategien freigabefähig. Die KI nutzt dieselben finanziellen Grenzen, direkte Verrechnung mit gebuchten Entwicklungsausgaben und eine neutrale Fanstimmung, wo der Hintergrund keine eigene Fanstimmung führt. Eine fiktive Stadionzahlung, frei verfügbare Auszahlung oder zusätzliche Transferförderung gibt es in diesem Kandidaten nicht.

## Einnahmen und Ausgaben im Code

| Bereich | Geprüfte Zuordnung | Prüfbedarf im Variantenvergleich |
| --- | --- | --- |
| TV und Vermarktung | Sowohl eigene Spieltagsraten als auch native Saisonabrechnung verwenden Tarif, Kalibrierung und Ligaebene. Merchandising nutzt Kaderqualität sowie beim betreuten Verein Fan-, Presse- und Ausrüsterfaktoren. | Länder und Ligaebenen bei möglichst gleicher Platzierung und in Verbindung mit der Gehaltslast vergleichen. |
| Sponsoren und Namensrechte | Haupt-, Banden- und Ausrüsterangebote reagieren auf Kaderniveau, Ligaebene und saisonalen Formfaktor. Dieser berücksichtigt Rang, Fan-Stimmung und laufende Europateilnahme. Die Reputation erscheint nicht als eigenständiger Multiplikator. Namensrechte beziehen sich auf Größe und Ligaebene. Vertragslaufzeit und Verlängerung entscheiden über die Zahlungsberechtigung. | Wiederverwendete Einmalbuchung durch saisonale Einnahmen der aktiven Strategien ergänzen. |
| Zuschauer, Eintritte, Stadion | Die Preiselastizität unterscheidet Steh- und Sitzplätze. Heimkapazität, Fan-Stimmung, Gegner, Wettbewerb, Wetter und Überdachung begrenzen die Stadionauslastung. VIP-Plätze und Catering wirken auf Einnahmen. Ausbau und laufender Betrieb haben eigene Ausgaben. | Einnahmen je Auslastung und Ticketpreis vergleichen. Bauabnahmen aus 4300 gelten für unveränderte Stadionlogik. |
| Gehälter, Marktwerte, Transfer und Leihe | Ablöse und Marktwert sind getrennt. Jahresgehälter bestehender Verträge, Handgeld und Beraterkosten laufen über getrennte Buchungspfade. Leihgebühr und Leihgehalt sind eigene Vorgänge. Marktwerte sind gedeckelt durch die Stärke-Eingabe und altersabhängig. Neue Gehaltsangebote nutzen eine anhand des Datenbestands begrenzte Kalibrierung. | Durchschnitt, obere Quantile und erfasste Ablösen über mehrere Saisons vergleichen. Die begrenzte Transferhistorie ist keine Vollerhebung. |
| Personal, Jugend, Scouting, Lager | Personalgehälter, Monatskosten der Infrastruktur und einmaliger Ausbau sind getrennt. Scouting und Trainingslager sind tatsächlich beauftragte Aufwände. Nur der konkrete NLZ-Auftrag erhält beim eigenen Verein eine neue Kostenverrechnung. | Kosten je Saison ausweisen. Förderwirkung und Verbindlichkeiten getrennt erfassen. |
| Kredite, Zinsen, Prämien und Ligabewegung | Kredite und Rückzahlungen sind getrennt von Prämien und laufenden Zinsen. Auf- oder Abstieg ändert die Liga und damit künftige Tarife. Nationale und internationale Prämien hängen vom Wettbewerb und der Spielphase ab. | Verlustursachen mit Kreditlast, Ligawechseln und Ergebnis vergleichen. |
| Native KI und ROW | Native Vereine nutzen geschätzte Saisonerlöse, tatsächliche Kaderlohnanteile sowie modellierte Betriebs-, Entwicklungs- und Investitionskosten. ROW verwendet den eigenen aktiven Hintergrundbestand, dessen Erlösmodell und tatsächliche Entwicklungskosten. | Differenzen wegen der Modellierung offen ausweisen. Vergleichbare Fördergrenzen nur bei vorhandener wirtschaftlicher Gegenleistung prüfen. |

## Startmessung mit Datenbank 2.0.3

Die Startmessung berechnet die vorhandene native Saisonformel für alle 670 Vereine jeweils am mittleren Rang ihrer Liga. Die Werte sind Club-Mediane in Mio. € und beziehen sich auf das Modell vor tatsächlichen Transfers, Ligabewegungen und internationalen Ergebnissen. Die beobachteten Saisonbuchungen folgen in der paarweisen Matrix.

| Ligaebene | Vereine | Regelmäßige Erlöse | Modellkosten | Spielergehälter | TV |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 350 | 41,342 | 34,170 | 11,065 | 22,267 |
| 2 | 176 | 15,239 | 10,414 | 2,960 | 7,658 |
| 3 | 144 | 5,285 | 2,862 | 0,815 | 2,039 |

Bei den 18.396 nativen Spielerdatensätzen lagen Median und 99. Perzentil modellierter Marktwerte bei 1,1 und 20 Mio. €. Die entsprechenden neuen Gehaltsforderungen lagen bei 160.000 und 2,55 Mio. €, die vorhandenen Vertragsgehälter bei 155.000 und 4,015 Mio. €. Diese Werte beschreiben den Startbestand. Langzeitinflation lässt sich daraus noch nicht beurteilen.

Ein kontrollierter Heimspiel-Forecast bei sonst gleichen Bedingungen ergab mit 12 €, 23 €, 29 €, 43 € und 60 € Ticketpreis Auslastungen von 100 %, 100 %, 85 %, 47 % und 29 %. Relativ zum Erlös bei 23 € erreichten die fünf Preise 64 %, 100 %, 102 %, 78 % und 64 %. Das zeigt die wirtschaftliche Gegenwirkung hoher Preise in diesem Fall. Eine allgemeine Preisempfehlung lässt sich daraus nicht ableiten.

## Erste Grenzevaluation

Die erste vollständige Zweijahreshistorie des 4300-Referenzprofils mit Seed 4301 umfasst 669 native KI-Vereine. `funding-calibration.cjs` verwendet deren beobachtete Entwicklungsausgaben und Saisonergebnisse als Wiederholungsszenario. Bei 268 Vereinen griff die Vermögens- oder Erlösgrenze. Nach allen finanziellen Voraussetzungen blieben 64 von 349 Erstligisten, 68 von 176 Zweitligisten und 47 von 144 Vereinen der dritten Liga förderfähig. Die hypothetischen Zuschussmediane dieser Gruppen lagen bei 304.000 €, 150.000 € und 55.000 €. Das war ein Test der finanziellen Eignung ohne Zufallsentscheidung. Tatsächliche Angebote, Auszahlungen und ihre ROW-Verteilung bleiben Aufgabe der Kandidatenmatrix.

Das zweite Zweijahresprofil mit Seed 4319 ergab im gleichen Eignungstest 181 von 669 förderfähigen Vereinen. 267 scheiterten an der Vermögens- oder Erlösgrenze. In den Ligaebenen 1 bis 3 lagen die hypothetischen Zuschussmediane bei 321.000 €, 147.000 € und 48.000 €. Beide Stichproben zeigen Eignung in allen Ligaebenen. Die tatsächliche Häufigkeit und Wirkung bleiben offen.

## Zwischenmessung der ersten vier Profilpaare

Die Vergleiche für die beiden Spitzenprofile, den mittleren Erstligisten und den kleinen Erstligisten umfassen je drei vollständige Spielzeiten in beiden Varianten. Alle vier Kandidatenprüfstände bestanden die Prüfung von jeweils 670 nativen und 211 ROW-Budgets, eindeutigen KI-Saisonabrechnungen sowie den Förderobergrenzen. Die Hintergrundförderung war in allen vier Läufen nach der erforderlichen Beobachtungszeit nachweisbar. Der betreute Verein erhielt in diesen vier Beobachtungszeiträumen keinen ausgezahlten Zuschuss. Annahme und projektgebundene Einmalzahlung sind im gezielten Browserfall separat geprüft.

Die beiden Spitzenprofile endeten mit höherem Vereinsguthaben als ihre Referenzen. In diesen Profilen waren höhere Wettbewerbsprämien jeweils der größte Unterschied in den geprüften Buchungskategorien. Beim mittleren und kleinen Profil lag der Kandidaten-Schlussbestand unter dem Referenzwert. Die durchschnittlichen Spielergehälter entwickelten sich in Referenz und Kandidat je Profil in ähnlicher Größenordnung. Die Anzahl nativer Vereine mit negativem Kontostand am Ende lag einmal unter und dreimal über dem jeweiligen Referenzwert. Dieser Zwischenstand deckt die unteren Ligen und die längeren Laufzeiten noch nicht ab. Einzelbilanzen bleiben privat.

## Vollständiger Dreisaisonvergleich

Alle acht Profilpaare mit 24 Referenz- und 24 Kandidatensaisons sind ausgewertet. Es gab 980 eigene Begegnungen in der Referenz und 992 im Kandidaten. Der Abschlusskontostand des betreuten Vereins lag in vier Profilen über und in vier unter der Referenz. Die Spannweite der Änderung des durchschnittlichen Spielergehalts vom ersten zum dritten Saisonabschluss betrug in der Referenz −36 % bis +20 % und im Kandidaten −37 % bis +21 %. Die unterschiedlichen Wettbewerbsverläufe und Prämien bleiben Teil der Vergleichsbedingungen.

Am dritten Saisonabschluss lagen je Referenzlauf 11–15 und je Kandidatenlauf 12–22 native KI-Konten im Minus. Im Paarvergleich lagen die Kandidatenzahlen fünfmal höher, zweimal niedriger und einmal gleichauf. Beide Varianten hatten in den gemessenen Schlussständen keine ROW-Konten im Minus. Die Jahresbuchungen waren eindeutig. Der häufigere negative Abschluss im Kandidaten wird in der verlängerten Messung auf Dauer und wiederkehrende Verluste geprüft. Die Dreisaisonmatrix belegt weder einen durch die Förderung verursachten Effekt noch eine Entwarnung für den längerfristigen Verlauf.

Der Vergleich derselben Vereinseinträge pro Profil ergab 112 negative Schlussbestände nur im Kandidaten und 90 nur in der Referenz. Bei 93 der 112 Fälle waren die regulären Erlöse der letzten Abrechnung niedriger als in der gepaarten Referenz. In 66 Fällen waren die Kosten höher. Beide Gruppen können sich überschneiden. Keiner dieser 112 Vereine hatte in der betreffenden Jahresabrechnung eine Förderzahlung. Damit bleibt die Dauer der Defizite der entscheidende offene Punkt. Einzelkonten und Vereinszuordnungen sind nicht Teil dieses Berichts.

In der dritten Kandidatensaison erhielten je Profil 19–28 native KI-Vereine und 4–13 ROW-Vereine eine Förderzahlung. Die Zahlungen blieben innerhalb der Förderobergrenzen. Keiner der acht betreuten Vereine erhielt in diesen drei Saisons einen ausgezahlten Zuschuss. Eine erfolgreiche Manager-Auszahlung ist im gezielten Browserfall separat geprüft. Einzelbilanzen und Spielstände bleiben privat.

## Erster abgeschlossener Fünfsaisonvergleich

Profil 4 mit dem kleinen Erstligisten erreichte fünf Saisons in beiden Varianten. Die Budgets, Saisonbuchungen und Fördergrenzen aller 881 Kandidatenvereine bestanden die technische Prüfung. In der fünften Saison lag die Zahl nativer KI-Vereine im Minus bei 29 in der Referenz und 43 im Kandidaten. Bei zwei negativen Schlussständen in Folge lag sie bei 10 beziehungsweise 9. Der betreute Verein in der Kandidatenkarriere hatte in Saison fünf einen negativen Schlussstand. Die Karriere hatte zu Beginn dieser Saison nach einem Trainerangebot zu einem anderen Verein gewechselt. Der neue Verein hatte einen niedrigeren Anfangsbestand und im beobachteten Jahr keine Sponsorzahlungen. Die fünfte Saison ist daher ein Vergleich der Karriereverläufe. Die vier vorherigen Jahresabschlüsse des gemeinsamen Startvereins blieben positiv.

## Abgeschlossene Langzeitprüfung

| Profil | Saisons je Variante | Eigene Spiele Referenz / Kandidat | Native KI-Konten im Minus, zuletzt | Zwei negative Abschlussbilanzen in Folge |
| --- | ---: | ---: | ---: | ---: |
| 1 · Spitzenverein | 10 | 425 / 435 | 108 / 96 | 63 / 55 |
| 4 · kleiner Erstligist | 5 | 189 / 182 | 29 / 43 | 10 / 9 |
| 6 · Drittligist | 5 | 195 / 199 | 31 / 22 | 9 / 8 |

Die ersten drei Saisons jedes verlängerten Profils stammen aus dem kompakten Vergleich. Insgesamt wurden damit 38 verschiedene Saisons je Variante geprüft. Die verlängerten Paare hatten symmetrische Neustarts. Alle Kandidatenprüfstände bestanden die Prüfung von 881 Budgets, eindeutigen Jahresbuchungen und Förderobergrenzen. Kein ROW-Konto lag in diesen Schlussständen im Minus. Im Zehnsaisonlauf gab es weiterhin zahlreiche native Defizite. Die vorliegende Änderung hat sie in der Messung weder beseitigt noch gegenüber der Referenz systematisch erhöht. In keinem der verlängerten Verläufe kam es beim betreuten Verein zur Auszahlung. Die Browserprobe belegt die mögliche Einmalzahlung am tatsächlichen Ausbau. Die automatisierten Managementstrategien entscheiden über Tickets, Sponsoren und NLZ. Sie bilden keine vollständige aktive Transfer- und Verlängerungsstrategie ab. Das schränkt die Aussage zur Kader- und Lohnentwicklung ein.

Die wirtschaftlichen Grundformeln für TV, Gehälter, Marktwerte, Prämien und Stadion bleiben auf dem geprüften Stand. Die Messung rechtfertigt keine pauschale Tarifänderung. Die finanzielle technische Abnahme gilt für die geprüfte Korrektur der Leihreserven und die zielgebundene Fan-Förderung.
