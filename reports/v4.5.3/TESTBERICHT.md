# Gezielte Abnahme 4.5.3 · 4530 · 30.12.2026
Basis 5b25066, Code fb7cb1e. Die Wiederaufnahme nach 54c0b86 ändert nur Testwerkzeuge, Nachweise und Dokumentation. Keine erneute Finanzmatrix. Projektregeln aus AGENTS.md angewendet, kein fremder Skill, keine neue Spielabhängigkeit. WebKit-Emulation ersetzt kein iPhone.

## Fehlerbild und Reproduktion
In der historischen 2.3.3-Auswertung waren vier Gruppen und drei Verläufe vorhanden. Die Umstellung auf managerMood und moodPanel verwendet die existierenden Skalen und Protokolle. Impulse sind keine vollständige Kontenrechnung. Wöchentlicher Drift und 0–100-Begrenzung können Abweichungen erklären. Ohne Daten werden keine früheren Einträge ergänzt. Eine eigenständige Arbeitsplatzbewertung ließ sich nicht belegen.

Im Liveticker führte eine abweichende Kollisionsverschiebung zu anderen relativen Positionen. Zusätzlich überschrieb maybeShowWeekPlan bei weekPlan=co ohne Prüfung von coLineup eine manuelle Auswahl. Beide Ursachen sind korrigiert. Die genaue Ursache auf dem persönlichen iPhone lässt sich ohne den konkreten Stand nicht zuordnen. Eine weitere Abweichung im Browserlauf war eine echte Trainingsverletzung infolge des im Prüfszenario künstlich verstellten Datums. Korrektur nur im Test, siehe FORTSCHRITT.md.

## Prüfumgebung und Reproduktion
Playwright 1.57.0 mit Chromium 156.0.8078.79 und WebKit Revision 2227, jeweils eigene Kontexte. Für die privaten Messungen BASE=http://127.0.0.1:4530/test-v4530/, FCM_BUILD=4530, FCM_RELEASE=4.5.3, FCM_CANDIDATE und FCM_CANDIDATE_ROOT=candidates/v4.5.3. Lokaler Server mit beiden Kandidaten unter test-v4502 und test-v4530. Q muss ein leeres privates Arbeitsverzeichnis sein. FCM_DATABASE und FCM_GRAPHICS zeigen auf die autorisierten Pakete 2.0.3 und 1.4, STADIUM auf ein neutrales Testpaket. Keine Rohdaten im Repository.
- bash reports/v4.5.3/regression.sh für Migration, Änderungen im Liveticker, konkurrierende Fenster und Updates.
- node reports/v4.5.3/focus.cjs chromium sowie columns.cjs, slots.cjs, performance.cjs, reports/v4.3.0/competition-browser.cjs jeweils auch mit webkit. Gespeicherte Ausrichtung und tatsächliche Spielerliste vergleichen.
- Lighthouse 13.9.1 lokal außerhalb des Spiels mit puppeteer-core und lighthouse.mjs, neutraler Testverein. Lokaler Resolver, Hintergrundnetz und Synchronisation deaktiviert. Gitleaks 8.30.1 aus geprüftem offiziellem Release, dir --redact=100 --no-banner. Kein Upload an Analysedienste. Keine Installation von Hooks oder Fremdskills.

## Neutrale Screenshots bei 390 CSS-Pixeln
[Zentrale](screenshots/Zentrale.png) · [Berichte](screenshots/Berichte.png) · [Manuelle Elf](screenshots/Vorher.png) · [Anpfiff](screenshots/Anpfiff.png) · [Konferenz](screenshots/Konferenz.png) · [Ergebnisse](screenshots/Ergebnisse.png)

Die Ausschnitte blenden die feste untere Navigation für die Aufnahme aus. Werte, Vertrags- und Ereignisfälle entstammen neutralen Prüfszenarien und zeigen keine persönliche Karriere.

## Ergebnisse beider Browser
- Start einer neutralen Karriere, Bewertung bei 0 und 100, Sieg, Remis, Niederlage, Fantermin, Interview, Finanzkrise und Saisonbewertung. Darstellung stimmte mit den vier Werten überein. Kein Unterschied am verglichenen Stimmungszustand nach der Anzeige. Wechsel über Berichte und zwischen zwei unabhängigen Spielständen geprüft.
- Seed 4530 im Aufstellungstest. Elf Starter vor und nach Laden. Bei sieben Rotationsmöglichkeiten und manueller Auswahl blieben im Pflichtspiel eigene Positionen, Startelf, Minutenliste, Kapitän, Bank und Taktik stabil. Standardformation im Freundschaftsspiel mit acht Möglichkeiten. Aktivierte Automatik änderte die Aufstellung. Ausfälle blockierten die unvollständige Elf. Live-Taktik bedient. Keine exakte Rekonstruktion des persönlichen Bayern-Spielstands.
- Zwei erfolgreiche direkte Wechsel, Doppelklick und Wechselgrenze mit und ohne Paket. Getrennt gespeicherte Klappen, Namen und Positionen, zehn Bankplätze, Tabellenstand und Toraktualisierung geprüft. Originaldatenbank 2.0.3 und Grafik 1.4 nur lokal. Neue Testkarriere mit den Paketen, keine persönlichen Daten.
- Je 14 Wettbewerbspfade einschließlich unterer Liga, anderer Landesliga, Nachholspiel, Pokal, Europa, Freundschaft, Nationalmannschaft, Qualifikation, Turnier und WM. Filter nach Wettbewerb, Tabellen nur in Tabellenphasen, Klappen und unveränderte offizielle Tabelle bestanden. Ergebnisdialog geöffnet. Verlängerung und Elfmeterschießen als kontrollierte Ergebnisfälle geprüft, keine neue komplette K.-o.-Simulation.
- Fünf Spalten in beiden Ansichten bei 320/375/390/430/1280 CSS-Pixeln, kurze und lange Namen, quadratische, flache, hohe und fehlende Wappen. Zentren der drei mittleren Elemente, unveränderte Lage bei 15:11, proportionale Bilder, Inhalte und Seitenbreite geprüft. Keine Aussage über alle denkbaren Gerätenamen oder Schriftgrößen.
- Unabhängiger JSON-Download aus TEST 4.5.2, Import, erneuter Export und erneuter Start mit abgeschaltetem lokalen Netz. Spieler, Vereine, Spielplan, Finanzdaten, Taktik, Fans, Presse, Präsidium, Kapitän und weitere Felder vor und nach Laden verglichen. Veraltete Schreibzugriffe abgefangen. Updatesuche, Offline-Reparatur, beschädigter Download, Speicherfehler, zweites Fenster, erfolgreiche Aktivierung und Erhalt von vier Paketen bestanden. Für Sound und Stadion neutrale Pakete.
- Gitleaks ohne Treffer im Kandidaten. Kein vollständiger Historien-Scan. Vorhandenes WAV-Thema bei erzwungenem Decoderfehler in WebKit bleibt außerhalb des Auftrags. Kein physischer iPhone-Test oder Originalsound-Hörtest.

## Leistung bei 390 × 844
Nach vier Aufwärmpaaren 20 abwechselnde Messungen desselben Zustands mit und ohne Anzeige. Median in ms. Anzeige allein misst den HTML-Aufbau in 100er-Gruppen, Gesamtzeit umfasst synchronen Seitenaufbau mit erzwungener Layoutberechnung. Keine Messung der tatsächlichen Bildausgabe.

|Browser und Seite|Anzeige allein|Seite mit Anzeige|Seite ohne Anzeige|
|---|---:|---:|---:|
|Chromium Zentrale|0,070|15,5|14,4|
|Chromium Berichte|0,063|6,3|5,3|
|WebKit Zentrale|0,26|43|29|
|WebKit Berichte|0,45|19|16|

Lighthouse-Snapshots der beiden Ansichten mit Barrierefreiheit und Best Practices jeweils 100. Beim Seitenwechsel unter paralleler Testlast 802 ms blockierende Zeit, isoliert 29 ms. Diese Werte betreffen den gesamten Wechsel. Die größere WebKit-Layoutdifferenz in der Zentrale auf dem iPhone beobachten. Kein Nachweis einer eigenständigen langen Blockierung durch die neue Berechnung, daher kein weiterer Eingriff.

## Persönliche Abnahme
1. Als eigene TEST-PWA installieren, Pakete und Kopie einer Karriere laden. Stimmungen und Berichte mit dem Spielstand vergleichen.
2. Co-Aufstellung ausschalten, Wochenplanung delegieren. Eigene Elf, Kapitän und Standards speichern, neu laden und mit Anpfiff vergleichen. Einen direkten Wechsel ausführen.
3. Konferenz und Livetabelle aufklappen. Wappen, lange Namen, Ergebnisse, Spielbericht und flüssige Navigation prüfen.
4. App schließen und offline fortsetzen. Online Updatesuche und JSON-Sicherung prüfen. Originalton persönlich anhören.
