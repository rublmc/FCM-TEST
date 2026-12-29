# Soll-Ist-Matrix · 4.3.1 / 4301 · 29.12.2026

Ausgangsreferenz ist der veröffentlichte TEST-Build 4300 mit Kandidatencommit `10d757d` und dem nachgewiesenen Code-Baum von `546be26`. GitHub bestätigt TEST-Pages `41b7024`, `dev/v4.3.0` bei `c57fb90` und LIVE `3ebce06`. Für 4.3.1 bis 4.3.3 lagen keine Remote-Entwicklungsbranches vor. [Abnahme von 4.3.0](../v4.3.0/TESTBERICHT.md)

| Auftrag | Status zu Beginn | Ist und Prüfbedarf |
| --- | --- | --- |
| A1/A2 Finanzielle und sportliche Entwicklung kleiner und großer Vereine | Teilweise umgesetzt | Reale Auf-/Abstiege und ein späterer Defizitfall sind belegt. Acht Profile und 59 Abschlüsse decken passive Karriereführung mit Seed 4300 ab. Mehrere Strategien, Seeds, Liga- und Größenvergleiche fehlen. |
| A2/A6 Buchführung, Leihgehalt, Spieltagsprämien, Saisonabrechnung | Bereits umgesetzt und geprüft | Bestehende geprüfte Einmalbuchungen und die Entfernung pauschaler KI-Kassenkorrekturen übernehmen. Finanzlogik durch gezielte Regression absichern, wenn ein Buchungsweg verändert wird. |
| A3 TV-Gelder | Umgesetzt, aber weitere Prüfung erforderlich | Roher Tarif verwendet Ligaebene und Rang. Der auf 0,5 bis 1,6 begrenzte Vereinsfaktor wird aus geschätzten Kosten und Einnahmen gebildet. Länderunterschiede müssen im Originalbestand bei vergleichbarem Rang gemessen werden. |
| A4 Sponsoren, Namensrechte, Tickets, Ausbau | Umgesetzt, aber weitere Prüfung erforderlich | Sponsorabschlüsse, Vertragszahlungen, Namensrechte und Ausbau sind in 4.3.0 geprüft. Der passive Langzeitlauf unterschrieb keine Sponsoren. Wirtschaftliche Streuung und Wechselwirkung von Ausbau und Nachfrage getrennt prüfen. |
| A5 Gehälter, Handgelder, Beraterkosten, Marktwerte | Umgesetzt, aber weitere Prüfung erforderlich | Alters- und Stärkeformeln, Kalibrierung, feste Verträge und Buchungspfade vorhanden. Die bestehende Transferhistorie ist eine Stichprobe. Prüfen, ob Extremverläufe aus tatsächlichen Vorgängen folgen. |
| A6 Transferliquidität und native/ROW-Finanzfairness | Teilweise umgesetzt | Geteilte Leihgehaltsquote in Saisonabrechnung. Die KI-Liquiditätsreserve summiert dagegen aktuell Vertragsgehälter der gegenwärtigen Kader ohne Leihanteile. Laufende Verpflichtungen und saisonale Solidarmittel getrennt prüfen. |
| A7–A10 Fan-Förderung und Missbrauchsschutz | Noch offen | Fanstimmung und Posteingang vorhanden. Es gibt keine sicheren Fan-Förderangebote. Förderung soll dem konkreten Ausbau und tatsächlichen Aufwand folgen, ohne sofort frei verfügbares Geld auszuzahlen. Wirtschaftliche Historie und sichere Persistenz erforderlich. |
| A11 Förderfähigkeit der KI | Teilweise umgesetzt | Native KI und ROW haben explizite Investitions- und Entwicklungsausgaben in der Saisonrechnung. Konkrete Stadion- und NLZ-Bauaufträge existieren beim betreuten Verein. Vergleichbare Förderung der tatsächlich gebuchten KI-Projekt- oder Entwicklungsleistung prüfen. |
| Neue Sponsorverwaltung, Fotos, Einzeltraining und neue Menüs | Nicht erforderlich | Vorhandene Ansichten, Mannschaftstraining, dunkles Design und zehn Ersatzplätze bleiben erhalten. |
| A12 Vergleich 4300/4301 | Noch offen | Vorhandenen Runner für mindestens drei reproduzierbare Seeds, alle acht Profilarten, Strategien und getrennte private Daten erweitern. Historische Belege ergänzen die neue Paarmessung. |
| A13 Migration, Update, Offline und TEST | Umgesetzt, aber weitere Prüfung erforderlich | 4300 ist als unabhängige PWA öffentlich geprüft. 4301 braucht eigene Identitäten und neue Prüfungen der betroffenen Finanz- und Spielstanddaten. |
| Phasen B und C | Noch offen | Erst nach der jeweiligen technischen TEST-Abnahme beginnen. Die vollständigen 20-Saisonläufe gehören in Phase C. |

## Lokal verfügbare Referenzen

Die Originaldatenbank 2.0.3 und die bereits geprüften 4.3.0-Ergebnisse liegen lokal vor. In den Anhängen sind Grafik 1.4 und Kopien des persönlichen JSON-Spielstands vorhanden. Das private Soundpaket 2 und das private Stadionpaket 2.0 waren in den durchsuchten Referenzanhängen nicht vorhanden. Historische Nachweise im Prüfbericht werden getrennt geführt. Private Dateien und Einzelbilanzen bleiben außerhalb des Repositories.


## Abgleich bei Wiederaufnahme

| Bereich | Aktueller Status | Nachweis oder offene Prüfung |
| --- | --- | --- |
| Bestehende Buchungen, Leihreserve und zweckgebundene Fan-Förderung samt Missbrauchsschutz | Bereits umgesetzt und geprüft | Neutrale Funktionstests und vorhandene Mehrfensterprobe. |
| TV, Sponsoring, Gehälter, Marktwerte und Wirtschaftsfairness | Umgesetzt, aber weitere Prüfung erforderlich | Ausgangsstichproben liegen vor. Langzeiteffekte mit mehreren Seeds auswerten. |
| Förderhäufigkeit und Vergleich zwischen Manager, nativer KI und ROW | Teilweise umgesetzt | Abrechnung und Grenzen geprüft. Tatsächliche Verteilung aus der Paar- und Langzeitmatrix offen. |
| Migration, Offline und App-Update | Bereits umgesetzt und geprüft | Dokumentierte Browsernachweise am aktuellen Pin, physisches iPhone ausstehend. |
| TEST-Auslieferung 4301 | Noch offen | Abhängig von der Finanzabnahme. |
| Phasen 4.3.2 und 4.3.3 | Noch offen | Der Auftrag setzt die bestandene Abnahme der jeweiligen Vorversion voraus. |
| Neuentwicklung bereits geprüfter 4.3.0-Funktionen | Nicht erforderlich | Vorhandene Nachweise werden übernommen. |
