# Fortschritt 4.1.0 · Build 4100

- Branch `dev/v4.1.0`. Bestätigte GitHub-Ausgangsbasis `277f20741343d9cf285f3e21f8ecabe38387572b`.
- A: Kaderanschluss einschließlich Importvalidierung, gemeinsamer Spielerliste, Gegneraufstellung und Speicherung hinzugefügt. Chromium und WebKit bestätigten den Import von 5.275 neutralen ROW-Spielern neben den 18.396 nativen Spielern, 670 nativen Vereinen und 37 Ligen. Eine doppelte ID wurde abgewiesen. Reload stellte denselben Kader wieder her.
- F: Der Nationalkader berücksichtigt importierte ROW-Spieler mit unterstütztem und separat hinterlegtem Berechtigungscode. Bei identischer Nationalität wurde der neutrale Kontrollspieler ohne Nachweis nicht aufgenommen.
- Offen: Hintergrundbetrieb, KI-Verwaltung, Transferpfade, saisonale Qualifikation, zusätzliche Migrations-, Langzeit- und Performancetests, TEST-PWA und Backup. L bleibt bis zum echten Gesamtpaket offen.
- Nächster Schritt: Vorhandene Kalender- und Saisonhaken für die KI-Verwaltung der importierten ROW-Vereine nutzen.

## Zwischenstand B/C

- ROW-Vereine mit importierten Kadern laufen im Spielkalender mit. Die Hintergrundspiele verwenden die bestehende Torverteilung und KI-Aufstellung mit isoliertem Zufallsstrom. Sie speichern je Verband kompakte Tabellen und nutzen bestehende Form-, Fitness-, Alters- und Saisonentwicklung.
- Bestehende Vertrags-, Rücktritts- und Nachwuchsprozesse greifen für die gemeinsamen Spieler. Dünne Kader werden bei Anlage sowie durch die Saisonpflege mit gekennzeichnetem, generiertem Nachwuchs ergänzt. Das Mindestziel orientiert sich an der bestehenden Gruppenbesetzung.
- Die Finanzabrechnung verwendet die vorhandene KI-Saldoformel mit geschätztem ROW-Einnahmerahmen. Die außerordentlichen Budgets und Ergebnisse sind Spielsimulation.
- Chromium bestätigte vier Hintergrundwochen mit 211 aktiven ROW-Teams, Form, Verletzung, endlichen Budgets, erneuter Abrechnung ohne Doppelbuchung und Reload. Die vier Wochen benötigten 710 ms. Mehrsaisonverlauf und Zusammenspiel mit Transfers stehen aus.
- Nächster Schritt: Die gemeinsamen Kauf-, Leih- und Vertragswege um die kanonischen ROW-Vereine erweitern.

## Zwischenstand D/E

- Bestehende Kauf- und Leihlogik verwendet native und kanonische ROW-Vereine. Die KI berücksichtigt gemeinsam Kaderbedarf, Transferfenster, Gehalt und Liquidität. Geliehene Spieler kehren über denselben Rückkehrpfad zum Besitzer zurück.
- Die UEFA-Ligaphasen verwenden für ROW-Verbände ohne native Liga Vorjahresergebnisse aus der Hintergrundsimulation und die bestehenden Spielkontingente. Der Schweizer Ligaplatz von Vaduz bleibt vom separat modellierten Liechtensteiner Pokalweg getrennt. Internationale Freundschaftsspiele können einen ROW-Verein mit tatsächlicher ID und Kader verwenden.
- WebKit bestätigte 36 Teilnehmer pro UEFA-Ligaphase, 27 eindeutige ROW-Teilnehmer, den kontrollierten Vaduz-Fall und einen Freundschaftsspielgegner mit kanonischer ROW-ID. Chromium und WebKit bestätigten die Richtungen nativ → ROW, ROW → nativ, ROW → ROW, frei → ROW sowie eine Leihe, deren Rückkehr und das Wiederladen der Kaufwechsel. Keine Browser-Ausnahmen in diesen Proben.
- Der vorangehende Stand B/C ist auf GitHub als `7febd6bcf535405fc3bf042a3cc10f6924cb75ee` bestätigt. Die Langzeittests für zwei Seeds sind gestartet. Technische Browserabnahme, alle Transfer- und Nationalmannschaftssonderfälle sowie Paketprüfung L bleiben offen.

## Zwischenstand F/G/I

- Initiale ROW-Kaderergänzung wird im Spielstand markiert. Erneutes Öffnen füllt einen inzwischen geänderten Kader nicht erneut auf. Eindeutige Alt-Aliasse greifen auf den kanonischen Kader zu. Spielintern erzeugter ROW-Nachwuchs ist in den Spielerprofilen gekennzeichnet.
- Die Darstellung unterscheidet unbekannte Angaben von vereinfachten Spielwerten. Ein belegtes Geburtsdatum und die separat hinterlegte Nationalspielberechtigung sind verschiedene Felder.
- Chromium bestätigte 152 Breiten- und Routenprüfungen in 19 Ansichten, den Start aus dem Service-Worker-Cache bei ausgeschaltetem Server sowie den unabhängigen 4.0.2-Spielstandimport. Die nationale Nominierungsprobe und die WebKit-Gegenprüfung laufen.
- Erster abgeschlossener Saisonwechsel des vollständigen neutralen Chromium-Laufs von 2026/27 auf 2027/28. 211 ROW-Vereine, 23–26 Spieler je ROW-Kader, 303 generierte Nachwuchsspieler, nach dem Wechsel keine überfälligen Leihen. Speichern und Wiederaufnahme bestanden. Die verbleibenden Saisons und Seeds sind noch nicht abgenommen.

Die vorangehende Änderung ist auf GitHub als `1895c64b85e46fc92b18b789af66b5e8db5bca16` bestätigt. Die kontrollierte Nominierung mit gleichen Werten und Fitness bestand in Chromium. Die Breiten- und Offlineprüfung stand in beiden Browsern erfolgreich. Der zusätzliche Chromium-Lauf mit reduziertem neutralem nativen Bestand erreichte ebenfalls 2027/28. Die laufenden Mehrsaisonprüfungen sowie die abschließende Veröffentlichung und ZIP-Wiederherstellung bleiben offen.

Die erweiterte neutrale Karriere mit 5.407 Spielern ließ sich bei ausgeschaltetem Server in Chromium und WebKit öffnen. Der normale Chromium-Manifesttest meldete lokale Installierbarkeit. Der Nationaltrainerpfad in Chromium erreichte zwei Freundschaftsspiele und stellte den Vereins- und Nationaljob nach Reload wieder her. Mehrsaisonläufe laufen auf definierten neutralen Datenständen.

Die kurze neutrale Testliga hat einen Fehler an der Jahresgrenze sichtbar gemacht. Kalenderwochen wurden vor Juli fälschlich der folgenden ROW-Saison zugerechnet. Der Kandidat schließt das ROW-Jahr jetzt bis Ende Juni ab und initialisiert das nächste Tabellenregister erst nach Auswertung der alten Saison. Die Tests laufen auf diesem korrigierten Stand. Der vorherige GitHub-Stand ist `371644cf5409ce8d4be802075c5d92e937481560`.

Beide korrigierten Fünfjahresläufe und der zusätzliche Saisonwechsel nach der Änderung der Leihgehaltsabrechnung sind abgeschlossen. Das ZIP wurde entpackt, byteweise verglichen und in beiden Browsern mit anschließendem Offline-Neustart geprüft. Nächster Schritt ist der isolierte Pages-Deploy und dessen externe Prüfung. L und die persönliche iPhone-Abnahme bleiben offen.

Öffentliche TEST-Auslieferung bestätigt. Kandidat und Backup sind auf `3ca56e71ef5f67be0a91b918673a51a7f241d59f` gepinnt. Der genaue Pfad, der wiederhergestellte Download, die Prüfsumme und ausstehende persönliche bzw. datenabhängige Prüfungen stehen im [Auslieferungsnachweis](AUSLIEFERUNG.md).
