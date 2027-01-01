# Saisonprofile und Registrierung

Modellwerte für wiederkehrende Spieljahre, keine amtlichen Fristen. Monat-Tag. Vorbereitung am ersten Montag ab Stichtag, Ligabeginn nach vier Vorbereitungswochen am Samstag. Saisonende nach tatsächlicher Spielanzahl und Wettbewerben.

|Land|Rhythmus|ab|Pausenwochen|Fenster 1|Fenster 2|
|---|---|---|---|---|---|
| DE | überjährig | 07-06 | 3 | 01-01/01-31 | 07-01/08-31 |
| AT | überjährig | 07-01 | 4 | 01-01/02-06 | 07-01/09-05 |
| CH | überjährig | 07-01 | 4 | 01-15/02-15 | 07-01/09-08 |
| NL | überjährig | 07-04 | 2 | 01-01/02-03 | 07-01/09-02 |
| FR | überjährig | 07-09 | 2 | 01-01/02-02 | 07-01/09-01 |
| IT | überjährig | 07-12 | 1 | 01-02/02-02 | 07-01/09-01 |
| ES | überjährig | 07-10 | 1 | 01-02/02-02 | 07-01/08-31 |
| PT | überjährig | 07-04 | 1 | 01-01/02-03 | 07-01/09-02 |
| BE | überjährig | 07-01 | 2 | 01-01/02-03 | 07-01/09-06 |
| TR | überjährig | 07-05 | 2 | 01-10/02-10 | 07-01/09-12 |
| GR | überjährig | 07-11 | 2 | 01-01/01-31 | 07-01/09-10 |
| EN | überjährig | 07-08 | 0 | 01-01/02-01 | 06-15/09-01 |
| SC | überjährig | 07-01 | 1 | 01-01/02-01 | 06-15/09-01 |
| NO | Kalenderjahr | 01-28 | 0 | 01-15/03-31 | 07-15/08-31 |
| CZ | überjährig | 07-01 | 4 | 01-01/02-20 | 07-01/09-08 |
| SK | überjährig | 07-01 | 4 | 01-01/02-20 | 07-01/09-05 |
| UA | überjährig | 07-02 | 4 | 01-25/03-01 | 07-01/09-05 |
| RU | überjährig | 07-01 | 4 | 01-20/02-20 | 07-01/09-05 |
| BR | Kalenderjahr | 01-02 | 0 | 01-02/03-03 | 07-10/09-02 |
| US | Kalenderjahr | 01-15 | 0 | 01-25/04-20 | 07-15/08-20 |
| SA | überjährig | 07-15 | 3 | 01-01/01-31 | 07-01/09-10 |

Umfang nach Länderkennungen der Spielwelt. Modellierte Näherungen an Ligajahre und typische Registrierungsphasen, keine extern verifizierten Verbandsfristen. BR/US/NO beginnen im Januar des Endjahrs der globalen Saison-ID, andere Länder im Juli des Startjahrs. Die interne Kennung bleibt aus Kompatibilitätsgründen zweijährig. National- und Europapokal folgen weiter den Spieltags-Slots, Länderspielfenster den freien Wochen. Keine neuen Wettbewerbe. Der Spielplan behält die bisherige gemeinsame Weltsaison, die Nebenligen werden weiter im Takt des Hauptwettbewerbs abgewickelt. Internationale Turnierendspiele und externe Ligaergebnisse sind damit keine tagesgenaue Nachbildung. Beim grenzüberschreitenden Trainerwechsel wird eine noch unbespielte Zielserie bei stark abweichendem Beginn einmalig an die laufende Weltzeit angeglichen. Der neue Heimatrhythmus gilt vollständig ab dem nächsten Wechsel der Saison.

Laufende alte Karrieren ohne Profil behalten laufende Daten und Fenster bis zum Übergang. Neue Registrierungen richten sich nach dem Empfänger, auch KI und Leihziel. Vorverträge behalten executeFrom, direkte Leihabgaben erfordern ein offenes Zielfenster. Vereinslose weiterhin gemäß vorhandener Ausnahme. Verpflichtete Spieler werden beim Übergang nicht allein wegen ihrer bisherigen Laufzeit freigestellt. Gehalt, Erinnerung und Anzeige nutzen den jeweiligen Abschlussstichtag. Bestehende Verträge behalten ihre Endjahre.

Prüfungen mit season.mjs und roll.js. DE 06.07.2026 bis Vorbereitung 12.07.2027, BR 04.01.2027 bis 03.01.2028, US 18.01.2027 bis 17.01.2028. Ligadaten eindeutig, neue Saison mit synchronem Privatkonto gespeichert und geöffnet. Test nutzt den gezielten Saisonabschluss mit Restspielverarbeitung. contracts.js bestätigt Beispielverkauf DE → US am 06.07., Registrierung und einmalige Zahlung am 15.07. nach Speichern/Laden.
