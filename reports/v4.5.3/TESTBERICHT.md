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
