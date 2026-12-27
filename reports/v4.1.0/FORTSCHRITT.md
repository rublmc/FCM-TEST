# Fortschritt 4.1.0 · Build 4100

- Branch `dev/v4.1.0`. Bestätigte GitHub-Ausgangsbasis `277f20741343d9cf285f3e21f8ecabe38387572b`.
- A: Kaderanschluss einschließlich Importvalidierung, gemeinsamer Spielerliste, Gegneraufstellung und Speicherung hinzugefügt. Chromium und WebKit bestätigten den Import von 5.275 neutralen ROW-Spielern neben den 18.396 nativen Spielern, 670 nativen Vereinen und 37 Ligen. Eine doppelte ID wurde abgewiesen. Reload stellte denselben Kader wieder her.
- F: Der Nationalkader berücksichtigt importierte ROW-Spieler mit unterstütztem und separat hinterlegtem Berechtigungscode. Bei identischer Nationalität wurde der neutrale Kontrollspieler ohne Nachweis nicht aufgenommen.
- Offen: Hintergrundbetrieb, KI-Verwaltung, Transferpfade, saisonale Qualifikation, zusätzliche Migrations-, Langzeit- und Performancetests, TEST-PWA und Backup. L bleibt bis zum echten Gesamtpaket offen.
- Nächster Schritt: Vorhandene Kalender- und Saisonhaken für die KI-Verwaltung der importierten ROW-Vereine nutzen.
