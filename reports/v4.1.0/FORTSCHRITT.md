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
