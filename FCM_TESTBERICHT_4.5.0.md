# FC MANAGER 27 · TEST 4.5.0 · Build 4500

## Methode und Grenzen
Basis f75c31b, isolierter Kandidat 1059a5d, Änderung der Transfersuche 15c40a5. In FCM-TEST sind keine privaten Rohdaten Teil des Kandidaten. Build 4500 hat die eigenen Stores fcm27-test-4500 und fcm27-test-4500-packages, Manifest-ID ./test-4500 und scopegebundenen Cache fcm-test-4500. Die lokale TEST-Karriere muss als unabhängige Kopie importiert werden. Programm-ZIP und JSON-Karrieresicherung sind getrennt.

## Regressionsprüfung mit Chromium und WebKit
- reports/v4.5.0/qa.sh nutzt vorhandene Prüfungen. Erfolgreicher Import der Datenbank 2.0.3. Neue Testkarrieren aus 4.4.0 und 4.3.2 separat geladen und gespeichert. Vergleich der serialisierten Spieler, Clubs, Spielpläne, Finanzhistorie, Taktiken, Sponsoren, Personal, aktiven Vereins-ID, offenen Transfers, ROW, Karriere, Nationalmannschaft und Förderverwaltung. Keine Abweichung in den verglichenen Feldern. JSON-Export per Download, Import in neuen Slot und Wiederaufnahme bestanden. Keine Aussage zu jeder individuellen Altkarriere.
- fault.cjs prüfte abgeschnittenes JSON, leeres Objekt, beschädigten Backupinhalt, simulierte Speicherknappheit und Abbruch der IndexedDB-Transaktion nach put. Slotindex blieb gleich und der Slot ließ sich nach Schließen wieder öffnen. Mehrfensterkonflikt abgewiesen, nach Laden erneuter Versuch erfolgreich. Keine Browserdaten gelöscht.
- Kauf, Verkauf, Vertragsverlängerung, Leihe, Doppelklick und Wiederladen bestanden. Liveversuche mit DB 2.0.3 jeweils ohne und mit Grafikpaket 1.4. Namens- und Positionsvergleich, zehn Bankplätze, zwei Wechsel, Konferenz, Klappzustände und unveränderte offizielle Tabelle bestanden. Wettbewerbsfälle inklusive Nachholspiel, Pokal, internationale Gruppen, Qualifikation und K.-o. geprüft.
- Updateprüfung mit neutralen Zusatzpaketen und DB 2.0.3 auf lokalem Testserver. Manuelle Suche, fehlende Cache-Datei reparieren, unvollständiges Update verwerfen, fehlgeschlagene Speicherung und zweites Fenster als Aktivierungssperren, erfolgreiches Update, vier Pakete und Offline-Wiederaufnahme bestanden. Kein privates Stadion- oder Soundpaket verwendet.
- audio.cjs mit neutraler Audiodatei. Web-Audio-Schleife, Ereignisse, Unterbrechung, Fortsetzung, Halbzeit und Anspracheabbruch geprüft. Erzwungener Decoderfehler in Chromium mit WAV erfolgreich. WebKit erreichte mit kurzer WAV im Medienersatzpfad zweimal trotz readyState 4 keinen messbaren Zeitfortschritt. Mit zwölf Sekunden neutralem MP3-Rauschen tatsächlicher Wiedergabefortschritt bestätigt. WAV-Sonderfall offen. Kein Hörtest mit Originaldateien.
- bench.cjs öffnete Zentrale, Kader, Taktik, Training, Jugend, Vorbereitung, Wettbewerbe, Statistiken, Kalender, Markt, Büro, Finanzen, Sponsoren, Stadion und Einstellungen bei 375, 390, 430 und 1280 CSS-Pixeln ohne horizontalen Seitenüberlauf und ohne erfasste Seitenfehler. Das ist keine Prüfung jeder Beschriftung, aller Dialoge oder aller möglichen Transaktionen.
- Offene persönliche Prüfung auf dem physischen iPhone. Installation zum Home-Bildschirm, echte Speicherknappheit, App-Wechsel, Audio und lange Bedienfolgen sind durch den Browserlauf nicht vollständig abgedeckt.

## Messaufbau
Alle Zeitwerte sind Browsermessungen auf einem geteilten Linux-System mit zwei CPU-Kernen. Die Karriere läuft parallel. Die isolierte Marktprüfung wechselt die Reihenfolge der beiden Versionen ab. Nach einem Aufwärmdurchgang werden neun Werte je Fall gemessen und der Median gebildet. Sämtliche Spieler-IDs und ihre Reihenfolge wurden vor der Zeitmessung verglichen. An der Berechnung von Preisen, Spielerwerten und Ergebnissen wurde nichts geändert. Ohne Preisfilter und Preissortierung entfallen die Ablöseberechnung für die gesamte Trefferliste und die temporären Preisobjekte. Die deutsche Namenssortierung nutzt einen wiederverwendeten Intl.Collator.

## Gemessene Performance in Millisekunden
Ruhigerer Wiederholungslauf mit parallel laufender Hauptkarriere, jeweils 4.4.0 → 4.5.0. Im ersten Durchlauf unter höherer Last zeigten einzelne Preisabfragen gegenläufige Ausschläge. Daher keine pauschale Beschleunigung ableiten.

| Suche und Trefferzahl | Chromium | WebKit |
|---|---:|---:|
| Stärke 15.387 |25,5 → 13,1|28 → 16|
| Alter 15.387 |28,3 → 9,5|36 → 16|
| Ablöse 15.387 |20,7 → 24|40 → 31|
| Name „an“ 8.074 |25,4 → 39,3|1.419 → 38|
| Stärke mit Preislimit 6.508 |24,8 → 22,8|21 → 29|
| Name „er“ mit Preislimit 2.179 |17,1 → 26,4|333 → 33|

Die Namenssuche profitiert in WebKit besonders. Chromium war hier im zweiten Lauf langsamer, im ersten schneller. Der Ablauf mit Preislimit benötigt weiterhin die Preisberechnung. Keine Änderungen an der Preisformel.

### Saisonpaar, Chromium
Seed 4502, Strategie balanced, Profil 4. Zwei frische Karrieren divergierten trotz gleichen Seeds. Deshalb zusätzlicher Kontrollversuch ab demselben gespeicherten Stand aus 4.4.0 mit RNG 2843190851, Saison 2027/28. 33 Fortschritte über sieben Tage im Median 2.128,9 → 2.279,8 ms. 35 Zyklen mit Spiel bis Abschluss 4.414,5 → 4.506,0 ms. Darin Live-Ticker-Projektion inklusive Konferenz und Livetabelle 1,1 → 2,1 ms und Aufstellungsprojektion 0,4 → 0,5 ms. Ein Saisonwechsel 17.495,8 → 16.192,8 ms. Kein isolierter Einzeltag in dieser Stichprobe. Server und Testskripte ausschließlich lokal.

Ab der siebten Begegnung unterschieden sich auch hier die Ergebnisse. Je 11.764 Ligapartien, 30.338 bzw. 30.269 Tore. Die Vergleichszeiten sind daher orientierend. Der Kernel-Diff umfasst nur Build, Versionsnummer, getMarketFilteredPlayers und marketProjection einschließlich Sortierhilfe. Der Simulationsablauf ruft die geänderte Suche nicht direkt auf. Keine erzwungene Angleichung. Die Ursache der fehlenden exakten Reproduzierbarkeit bleibt offen. Keine Garantie identischer Saisonverläufe oder unveränderter Balance aus einem Einzelprofil.

Kaltstart bis Karriereschaltfläche Chromium 2.418 → 1.787, WebKit 910 → 3.858. Speichern/Laden Chromium 409/476 → 174/517, WebKit 276/693 → 1.268/2.604. Einzelwerte bei stark unterschiedlicher Auslastung. Kein belastbarer Geschwindigkeitsgewinn beim Laden oder Speichern. Browsermessungen enthalten weder Bedienzeiten noch eine native iPhone-Messung.

## Langzeitmessung · Seed 4501

20 abgeschlossene Saisons, 20 archivierte Spielzeiten. 235280 ausgewertete Ligapartien. 0 protokollierte Seitenausnahmen. 1 angenommene Trainerangebote.

|Saison|Spieler gesamt|Alter¹|Stärke¹|≥9¹|Regens ≤21|Kader min–max|Tore/Spiel|Heim / Remis / Gast|JSON MB|JS-Heap MB²|
|---|---:|---:|---:|---:|---:|---:|---:|---|---:|---:|
|1|23762|26.17|5.85|3|13|17–30|2.548|5348 / 3019 / 3397|11.03|289.3|
|5|24136|26.58|5.95|17|3517|16–30|2.557|5379 / 3001 / 3384|11.75|204.54|
|10|23271|26.29|6.1|28|4082|16–30|2.577|5303 / 3011 / 3450|11.18|183.9|
|15|23526|25.99|6.3|37|4097|16–30|2.582|5469 / 2963 / 3332|11.08|376.09|
|20|23625|26.25|6.41|48|3961|16–30|2.569|5350 / 2904 / 3510|11.56|195.12|

¹ Vereinsspieler vor Abschluss, Altersmittel ohne fehlende Werte, Rating vor Mittelung auf Zehntel gerundet. Gesamtbestand und JSON nach Wiederladen. ² performance.memory in Chromium mit neuem Browserkontext je Saison, keine Aussage zum Dauerbetrieb einer einzelnen offenen iPhone-App.

|Saison|Median Kasse klein / mittel / groß (Mio.)|Ø Gehalt je Gruppe (€)|Ø Rating je Gruppe|Negativ nach Wechsel|Min / Max (Mio.)|Mind. 3 negative Abschlüsse³|
|---|---|---|---|---:|---|---:|
|1|1.97 / 6.5 / 21.12|167690 / 222584 / 717422|5.437 / 5.718 / 6.464|15|-6.45 / 331.6|–|
|5|2.3 / 8.63 / 27.9|212315 / 305615 / 700133|5.554 / 5.862 / 6.51|30|-5.95 / 588.9|6|
|10|1.54 / 5.52 / 30.38|250271 / 369823 / 799271|5.724 / 6.053 / 6.653|98|-12.9 / 741.9|34|
|15|1.39 / 3.06 / 26.59|300393 / 440531 / 922500|5.916 / 6.25 / 6.818|166|-33.0 / 1018.8|68|
|20|1.81 / 2.09 / 20.45|365354 / 525712 / 1024871|6.01 / 6.366 / 6.903|228|-56.05 / 1015.7|129|

Drittel nach Kontostand am ersten Übergang, 293/294/294 Vereine, danach feste Gruppen inklusive ROW. ³ Schnittmenge der letzten drei archivierten negativen Saisonabschlüsse für native Vereine einschließlich Manager. Negative Liquidität ist kein Nachweis einer Insolvenz.

- Aufstiege 700
- Abstiege 700
- Einträge in Transfermeldungen 24978
- Leihzuordnungen 1007
- Verletzungszuweisungen 32950
- Alterswerte ohne Angabe in den Saisonmessungen 91
- Anzahl verschiedener Meister über alle Ligen 388
- Pokalentscheidungen 80
- Saisonabschlüsse mit mindestens einer Nationaltrainerofferte im Verlauf laut Angebotshistorie 3
- Posteingang nach Laden min/max 150 150
- Kleinste Zahl vertretener Hauptpositionscodes 12
- Ø je Managersaison in Mio. €
  - merch 1.26, prizes 0.58, sponsors 9.71, tickets 6.83, tv 5.52
  - bonuses -0.36, interest -0.0, matchops -1.66, operations -6.42, salaries -3.52, staff -0.49, travel -0.62, youth -3.3
- Kaderwert des betreuten Vereins in Mio. € nach Messsaisons [161.2, 24.75, 1.6, 1.6, 3.75]

### Native Finanzhistorie
- 3 negative Abschlüsse in Folge 129
- 5 negative Abschlüsse in Folge 75
- 10 negative Abschlüsse in Folge 29
- Mindestens fünfmal negativ mit KI-Historie 75 davon Kosten > Erlöse 72 Mediane in Mio. {'revenue': 5.34, 'costs': 8.14, 'investment': 0.0, 'development': 0.0, 'solidarity': 0.89, 'closing': -1.5}
- Übrige mit KI-Historie 594 davon Kosten > Erlöse 292 Mediane in Mio. {'revenue': 32.95, 'costs': 33.98, 'investment': 0.0, 'development': 0.0, 'solidarity': 0.0, 'closing': 4.93}
- Kadergrößen dieser dauerhaft negativen Gruppe am letzten Übergang vor Kaderumbau [(18, 4), (20, 3), (21, 9), (22, 14), (23, 22), (24, 11), (25, 7), (26, 4), (27, 1)]
- Verteilung der Ligaebenen der Gruppe nach dem Wechsel {3: 52, 2: 9, 1: 14}
- Spielmodi der Managerpartien {'league': 736, 'cup': 32, 'catchup': 3}
- Vereins-Saisons ohne Torhüter 0

## Bewertung und Handlungsbedarf

Die Hauptkarriere lief von 2026/27 bis zum 9. Juli 2046 mit 670 nativen und 211 ROW-Vereinen, DB 2.0.3, Deutschland, mittlerem Erstligaprofil und einer einzigen Strategie. Originalkernel 1059a5d auf Chromium mit Testinstrumentierung, beschleunigtem Ticker, abgeschalteten Wartezeiten, festen Zufallsquellen und 19 Wiederaufnahmen in frischen Kontexten. Der optimierte Suchcode aus 15c40a5 entstand während des Laufs. Er wurde separat verglichen. Kein zweiter 20-Jahres-Lauf des Gesamtpakets. Die Archivprüfung erfasst Abschlusswerte, keine lückenlose Buchungsprüfung jedes Tages.

**Finanzen.** 72 von 75 langfristig negativen Vereinen deckten am Ende selbst die regulären Kosten nicht. Die Medianwerte für freiwillige Entwicklung und Investitionen betrugen dort null. Die größten Risiken betreffen dritte Ligen. Die Kassenmittel im oberen Extrem stiegen bis über eine Milliarde Euro, während die Mediane der Gruppen keinen gleichmäßigen Anstieg zeigen. getRevCalib hält eine anfangs berechnete Kalibrierung fest. Gehälter steigen mit der Kaderqualität, calculateAiSeasonBalance begrenzt die Solidarität und getAiTransferLiquidity begrenzt Käufe anhand von Reserven. Der Befund rechtfertigt eine gezielte Folgeprüfung des Verhältnisses von Löhnen zu laufenden Erlösen, insbesondere nach Abstiegen. Er belegt keinen einzelnen Buchungsfehler. Keine rückwirkenden Vertragsänderungen, Schuldenübernahmen oder automatischen Finanzspritzen. Ein anderer Seed und ein Profil mit aktiver Vertragsplanung sind für die Bewertung einer Formeländerung erforderlich.

**Sport und Speicher.** Alle 20 Abschlüsse mit 35 Auf- und 35 Abstiegen, 37 Ligatabellen, vier Pokalentscheidungen je Saison und mindestens einem Torwart je Saisonendkader. Keine doppelten Spieler-IDs in den Kontrollpunkten. Keine ausgefallene Positionsgruppe im Gesamtbestand. In der ersten Saison fehlten 91 Alterswerte im Messfeld, später null. Keine persönlichen Angaben ergänzt. Der Anstieg der Durchschnittsstärke und der Zahl von Spielern ab 9,0 ist ein Beobachtungspunkt. Der Testmanager erneuerte Spielerverträge nicht aktiv. Nach Vertragsabgängen und Abstiegen bis in die dritte Liga ist der Kaderwert dieses Profils nicht repräsentativ für aktives Management. Eine angebotene Trainerstelle wurde angenommen. Die Anzahl der KI-Verlängerungen lässt sich mit dem alten Messpunkt vor der eigentlichen Vertragsverarbeitung nicht ausweisen. Einzelnachweis für Vertragsverlängerung im Browser. Transfers, Leihen und Verletzungen sind Ereigniszähler, keine deduplizierte Personenzählung.

Keine ungebremste Zunahme der serialisierten Größe im Versuch. Zwanzig Saisonarchive erhalten. Begrenzte Nachrichtenliste. Medien verbleiben in der Paketdatenbank. Keine Bereinigung alter Historien. JS-Heap schwankt mit der Speicherbereinigung. Listener und Timer wurden im Quellcode gesichtet, keine vollständige Leckanalyse. Karriereenden, Sperren, Stadionbau, Juniorenübergänge, Qualifikationen, Trainer- und Nationalteamwechsel wurden nicht einzeln über alle Jahre bilanziert. Keine lückenlose Abnahme jeder Textkante, Einzelaktion, Tageszeit oder aller Paketvarianten. Keine Änderung von Design, Spielerentwicklung, Finanzformeln oder Spielsimulation.

**Empfehlung.** TEST zur persönlichen Prüfung, keine LIVE-Freigabe. Finanzrisiko, Stärketrend, unvollständig reproduzierbare Saisonfolgen und WebKit-Audio-Sonderfall vor LIVE klären.

## Letzte Wiederherstellung und persönliche Abnahme
Der Prüfstand aus Juli 2046 ließ sich in beiden Engines mit DB 2.0.3 in den optimierten Stand einlesen, erneut speichern und auf fachliche Gleichheit der oben genannten Felder prüfen. Auch die zusätzliche Migration aus 4.2.3 bestand in beiden Engines mit einer neuen Referenzkarriere.

1. TEST 4.5.0 in Safari aufrufen und als eigene App zum Home-Bildschirm hinzufügen.
2. Nur eine exportierte Kopie importieren, Pakete separat installieren, Konto, Kader und Kalender vergleichen.
3. Transfersuche nach Name und Ablöse testen. Im Spiel Wechsel, Nebenpositionen, Konferenz und Livetabelle prüfen.
4. Stadionbild und Originalsound mit Pause, App-Wechsel und Halbzeit prüfen.
5. JSON exportieren, TEST schließen, offline öffnen und fortsetzen. Online nach Updates suchen.
