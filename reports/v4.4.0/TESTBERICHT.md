# 4.4.0 · Build 4400 · technische TEST-Abnahme

Ausgangspunkt LIVE 4.3.2 `41a67d7fbdf707ed8e91f5145382aa9b0a4bb3ae`, TEST `23402a880cfcadf3929e3de97cadbf14f5bb5e99`. Vergleichskernel bis auf TEST-Schalter identisch. G1 vor den Eingriffen gesichert in ef80e5d. Kandidat `02ebf83e999fd819768f0248558d6fcd1112c937`. [Voruntersuchung](ANALYSE.md) · [Daten je Saison](results.json)

## G · Vergleich

Chromium, Original-DB 2.0.3, Deutschland, ab 06.07.2026 bis zum Wechsel nach 2029/30. Je Paar frisch erstellte Karrieren mit identischen Profilen, Anfangsbudgets und Zufallsseeds, keine identischen Binärkopien. Strategie balanced mit Co-Trainer, Tickets 29, Sponsorenwahl nach Rate und bestehender NLZ-Investitionsregel. Alle Manager blieben beim Startverein. Identische Instrumentierung beider Kernel im Speicher, Math.random und Startseed für Nationalteamangebote fixiert. Spielstand nach jeder Saison serialisiert, wieder geladen und im nächsten Browserkontext importiert. Worker für Messungen blockiert, separat getestet. Die App nutzt im Spiel weiter ihre eigenen Zufallsquellen.

| Neun Saisons je Version | 4.3.2 | 4.4.0 |
|---|---:|---:|
| Ligapartien |105876|105876|
| Tore |272072|272654|
| Tore/Spiel |2,570|2,575|
| Heim / Remis / Auswärts |48428 / 26877 / 30571|48489 / 26702 / 30685|
| 0:0 / Siege ab vier Toren Differenz |8158 / 4601|8077 / 4585|
| Siege Außenseiter / klare Rangabstände ohne Remis |14670 / 38896|14785 / 38919|
| Auf- / Abstiege laut Saisonplan |315 / 315|315 / 315|
| Kader im Mittel, min–max |26,08 (16–30)|26,08 (16–30)|
| Kader ohne TW |0|0|
| Alter bei bekanntem Wert |26,36|26,37|
| Transfermeldungen / Leihzuweisungen |10275 / 186|10285 / 172|
| Längere Verträge beim gleichen Verein zwischen Sommerständen |34429|34678|
| Fitness im Mittel zum Abschluss |93,36|98,35|
| Messwerte unter 60 zum Abschluss |24103|7|
| Erfasste Verletzungsbuchungen / verletzt am Stichtag |14661 / 1341|14670 / 1290|
| Negative Konten vor Schlussabrechnung, Summe der Stichtage |38|40|
| Gehaltsbuchungen der drei Manager über neun Saisons |452204990 €|453554998 €|

Stärkere und schwächere Teams nach Erwartungsrang mit Abstand von mindestens einem Ligadrittel. Dies ist ein Näherungswert. Die separate unveränderte Torratenprobe (Seeds 4301/4319/4327, je 2000 neutrale Modellziehungen für −1,4, 0, +1,4) ergibt in allen drei Fällen steigende Heimsiege mit wachsender Stärke und weiterhin Siege der schwächeren Seite. Keine zusätzlichen vollständigen Karrieren. 392 bzw. 390 eigene Live-Partien einschließlich Pokalen. Für alle Tabellen Torsummen ausgeglichen, internationale Teilnehmer in den neuen Sommerständen überschneidungsfrei. Keine leeren Kader im Saisonbericht.

| Profil / Seed | Plätze alt → neu | Punkte alt → neu | Start in Mio. € | Letzter Saisonabschluss alt → neu in Mio. € |
|---|---|---|---:|---|
| FC Bayern / 4401 |1,1,4 → 1,2,6|70,78,59 → 75,65,51|98|530,65 → 504,49|
| Mönchengladbach / 4403 |13,1,6 → 9,7,6|38,59,53 → 49,51,54|25|120,91 → 92,21|
| Aachen / 4406 |6,5,20 → 3,10,20|59,60,33 → 64,55,21|3,8|16,91 → 20,35|

Aachen bleibt ein Beispiel für sportliche Risiken trotz positiver Konten. Bayerns dritte Saison führt im Kandidaten in die Europa League, Gladbachs dritte in die Conference League. Einzelne Titel und Plätze sind keine Kausalbelege. Der Manager tätigte keine eigenen bezahlten Transfers, beide Transferflüsse sind daher null. KI-Wechsel sind über den Aufruf der Transfermeldung gezählt, nicht anhand der auf 80 Einträge begrenzten Liste. Vertragsverlängerungen sind ein Indikator aus zwei Sommervergleichen pro Profil, keine exakte Ereigniszahl. Verletzungsbuchungen zählen instrumentierte Zuweisungen, keine medizinisch eindeutigen Fälle. Alterslücken in der DB bleiben unverändert. Mehrfachzählung derselben Spieler oder Vereine an unterschiedlichen Saisonenden möglich.

## A–F · Auswirkungen

- A. Keine Änderung der Tor-, Stärke- und Taktikformeln. Ergebnisse, Heimvorteil und Außenseitersiege bleiben im Vergleich ähnlich. Keine künstliche Ergebnissteuerung.
- B. Zuvor schlug im Grenzfall ein Stürmer mit 10 einen verfügbaren Keeper mit 3. Die KI reserviert den Torwartplatz und priorisiert auf der Bank nach einem Keeper einsatzfähige Feldspieler. Die Testbank wurde um einen Feldspieler ergänzt, damit der Fall eine echte Wahl hat. Rotation, Sperren, Verletzungen und Nebenpositionsbonus geprüft. Zehn Plätze bleiben erhalten.
- C/D. Keine neuen Transfervorgaben. Der Positionstest schützt vier Verteidiger, die ROW-Probe wählt den besseren finanzierbaren Leihspieler. Ersatzbedarf bei fehlenden Torhütern und bestehende Gehaltslogik geprüft. Alter, Nachwuchs, Verträge und finanzielle Formeln unverändert.
- E. Bei vier Kurzeinsätzen verbuchte 4.3.2 zusätzlich zu elf vollen Einsätzen 88 Minuten. Die Minuten werden nun abgezogen, die Belastung entspricht der Einsatzdauer. Live zählen tatsächliche Wechsel und Abgänge. Hintergrundwechsel bleiben Näherungen mit je 22 Minuten. Im Vier-Wochen-Fall mit gebündelten Restspielen wurden elf Spieler unter 60 gemessen, nach Anwendung der bestehenden Erholung zwischen Spielterminen und Neuauswahl null. Höhere Abschlussfitness betrifft diesen besonderen Stichtag. Kein Beleg für durchweg zu leichte oder zu harte Saisonbelastung.
- F. Stille Pokaltore waren im Ereignisprotokoll, aber nicht beim Torschützen. Gemeinsame Buchung für beide Pokalpfade einschließlich Verlängerung und KI-Einsatzlast. Pokale erhöhen keine Ligaeinsätze. Zusätzliche Last kann die Auswahl im nächsten Spiel verändern. Vereins- und Nationalturnierregeln, 3D-Stadion, Design und Tickeroberfläche unverändert.

## H · Abnahme und Grenzen

Chromium und WebKit lokal bestanden. Je 14 Szenarien (Liga, untere und ausländische Liga, Nachholspiel, Pokal, europäische Liga- und K.-o.-Phase, Testspiel, Qualifikation, Nationaltest, Turnier und WM einschließlich K.-o.). Konferenzfilter, Klappen, Zwischenstände, unveränderte offizielle Tabelle, alle zehn Bankplätze, Namens-/Positionsvergleich, zwei Wechsel und Spielfeldgeometrie bei 320/375/390/430/1280 px. Finanzansicht in denselben Breiten. Kauf, Verkauf, Verlängerung, Leihe, Doppelauslösung, Wiederaufnahme und veralteter Schreibzugriff geprüft. Import der privaten Testkopie nach drei 4.3.2-Saisons mit identischen Spielern, Vereinen, Taktik, Finanzen, Zeitplan, ROW, Karriere und Nationaldaten. Separater JSON-Download, Import, Wiederöffnung und erneuter Datenvergleich bestanden. Erste Testanläufe nutzten falsche Dateidialog-/Navigationsannahmen und verglichen die Hülle statt des Feldes save. Nur den Prüfer korrigiert.

Datenbank 2.0.3, Grafik 1.4 und Stadion 2.0 im lokalen Updatefall, neutraler Sound. Vier Pakete erhalten, fehlerhafter Download, Schreibfehler und konkurrierendes Fenster abgefangen. Updatesuche, Aktivierung, Offline-Reparatur und Wiederaufnahme bestanden. Erinnerungslogik, Aufgaben und Nachrichten auf Duplikate geprüft. Keine privaten Rohstände veröffentlicht.

Grenzen: keine physische iPhone-Prüfung, kein Originalsoundtest, kein Volltest aller Ansichten und Gerätekombinationen. Keine isolierte statistische Kausalanalyse einzelner Taktiken, Trainingslasten, Verletzungsdauern, Torschützenpositionen oder Nationalteamminuten. Keine vollständige Prüfung aller Terminüberschneidungen oder jedes einzelnen Aufstiegswegs. Drei Profile erlauben keine universelle Balancegarantie. Erstlauf G1 dreimal bis zum ersten Saisonbericht wegen fehlender Alterswerte abgebrochen, zwei weitere Starts je Profil in der Vorbereitung wegen Messcodefehlern. Nur neun vollständig validierte Referenz- und neun Kandidatensaisons gewertet. Keine weiteren Langzeitläufe.

### Reproduktion

Aus dem Repository mit Playwright, Chromium unter /usr/bin/chromium, WebKit und lokalem HTTP-Server pro Kandidat. BASE auf den Kandidaten, FCM_DATABASE auf die private ZIP, FCM_CANDIDATE und FCM_CANDIDATE_ROOT auf candidates/vVERSION setzen. Je Profil i in 1, 3, 6 und Version mit eindeutigen privaten Ausgabepfaden ausführen. Nach jedem Saisonwechsel .cp als .cp1, .cp2, .cp3 sichern. Vorhandene Stände weiterverwenden.

```sh
export FCM_SEED=$((4400+i)) FCM_STRATEGY=balanced FCM_SPORTS_AUDIT=1
export FCM_MATRIX_RESTART_EACH_SEASON=1 FCM_MATRIX_SEED_INITIAL_NATIONAL=1
FCM_MATRIX_CHECKPOINT="$Q/$version-$i.cp" FCM_SEASON_RESULT="$Q/$version-$i.json" node reports/v4.4.0/season.cjs "$i"
python3 reports/v4.4.0/compare.py "$Q" 4.3.2 4.4.0
node reports/v4.4.0/selection.cjs 4.3.2
node reports/v4.4.0/selection.cjs
node reports/v4.4.0/transfer.cjs
bash reports/v4.4.0/qa.sh
node reports/v4.4.0/backup.cjs chromium
node reports/v4.4.0/backup.cjs webkit
```

Q ist ein privater Prüfpfad außerhalb von Git. Für qa.sh zusätzlich STADIUM, FCM_GRAPHICS, FCM_RELEASE=4.4.0, FCM_BUILD=4400, FCM_MIGRATION_SOURCE=4.3.2, FCM_MIGRATION_TARGET=4.4.0 sowie FCM_ORIGIN mit /reference/ und /test-v4400/ setzen. Die 4.3.2-Torratenprobe und die Erinnerungsprobe 4.2.3 wurden mit angepassten Kandidatenpfaden ausgeführt.
