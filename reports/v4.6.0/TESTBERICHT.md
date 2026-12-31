# Gezielte Abnahme · 4.6.0 / 4600
Neutrale Daten, Linux, kein physisches iPhone. Die beiden angenommenen Reservierungen und Ablehnungen werden über den bestehenden Verhandlungszustand gezielt erzwungen. Keine Aussage über Erfolgswahrscheinlichkeiten.

## Vertragsprüfung
- Chromium und WebKit, check.cjs. Bewerber eingestellt, alle 10 Rollen verlängert, unveränderte Identität, Jahresgehalt × 1,1 auf 10.000 € gerundet, Abbruch, Doppelsubmit, Restlaufzeit und Ablauf geprüft. Personalstatus nach Verlängerung „Erledigt“. Koch entlassen. Erweiterte Chromium-Probe Seed 4600 zusätzlich gescheiterte Verhandlung, Leih- und Wechselblockade, Vorschau, JSON-Kopie. Spieler bis 2027/28/29 plus zwei → 2029/30/31, je einmal 250.000 € Handgeld. Ab 35 nur 1–2. Trainer bis 2030 nach einem Zusatzjahr.
- Trikot, Banden, Ausrüster, Stadionname bis Sommer 2028 mit Anschluss bis 2030. Nach Speichern und Laden keine Zahlung 2027, Aktivierung 2028 doppelt aufgerufen, Gesamtdifferenz exakt Summe der vier Antrittsprämien, Seed 4600 in Chromium 1.350.000 €. Keine vorzeitige Änderung der Spielrate. Früherer Lauf ohne Seed mit anderen Prämien ebenso bestanden.

## Privatvermögen
- check.cjs wallet in Chromium und WebKit. 6. Juli 2026 bis Monatsende bei 120.000 €/Jahr ergibt 8.387 €. Wechsel am 16. August auf 240.000 € ergibt 15.161 € im August. Doppelte Kalenderverarbeitung ohne zweite Zahlung. Vereinsstand dabei unverändert. Kontrollierte Testguthaben, Käufe in allen drei Kategorien, 90-%-Ablehnung, Mietstatus, Journalfilter, Unterstützung, Wiederöffnung mit identischem wallet, Verkaufsabbruch und Verkauf. WebKit-Timeout beim nativen Bestätigungsdialog behoben durch integrierten Dialog, Wiederholung bestanden.
- 3.850.000 € privat und 12.400.000 € Verein, Überweisung 500.000 €, danach 3.350.000 € und 12.900.000 €. Summe 16.250.000 € unverändert. Separate Vereinseinnahme managerAid. Keine zweite Budgetbuchung.
- wallet.mjs mit deaktiviertem Math.random. 26 Angebote, 320.000 € in 12 Monatsabschlüssen, ungültige Hilfsbeträge, fehlgeschlagene Gegenbuchung, Doppelklick, anderer Verein, Entlassungsvermerk, fehlender Vertrag, Eigennutzung, Vermietung, Kostenrückstand, Wertverlust, Verkauf und Wiederverkaufssperre. Vereinswechsel über Zustandswechsel simuliert.
- 320, 375, 390, 430 und 1280 CSS-Pixel in beiden Engines, alle sechs Ansichten plus Personal und Sponsoren. Dokumentbreite und Überlauf in Buttons/Betragsfeldern geprüft. Keine JS-Fehler im Endlauf. Keine vollständige Pixel- oder Hardwareabnahme.
- [Screenshots](screenshots) neutral 390 px, Ausschnitte. 01 Personal, 02 Verhandlung, 03 Verlängerung, 04 Sponsoren, 05 Überblick, 06–08 Märkte, 09 Gebot, 10 Besitz, 11 Auszug, 12–13 Unterstützung vorher/nachher.

## Speicherung
- regression.sh migration und stale jeweils Chromium/WebKit. Separate 4505-Karriere per JSON in 4600, Nullstart, Feldvergleich einschließlich Finanzen, Spieler, Spielplan, Trainerstationen und Sponsoren, Offline-Start. Zwei Fenster mit Vertragsverlängerung, veralteter Schreibzugriff abgewiesen, Neuladen und zweiter Abschluss möglich. Keine 4.5.6-Karriere vorhanden.
- Erstlauf update erkannte fehlende 4.5.5-Kompatibilität für Sound 2.1. In kernel.js explizit ergänzt. Paket unverändert.

## Grenzen
Keine persönliche Karriere, kein echter iPhone-Test, keine vollständigen Langzeit-, Sound- oder Balanceprüfungen. Keine isolierte Messung aller möglichen Vertragsfilter, sämtlicher Ablehnungsdialoge, Saisonwechsel mit Vereinswechsel. Bestehende Mehrfenstersperre am echten Vertragsfall und an der Vereinshilfe geprüft. Keine Tests privater Kredite oder zweckgebundener Mittel, da nicht implementiert.

## Wiederholung
Ab Projektstamm beide Kandidaten als test-v4505 und test-v4600 über isolierten localhost:8460 bereitstellen. QA_BASE=http://127.0.0.1:8460/ und BASE=http://127.0.0.1:8460/test-v4600/ exportieren. PW optional absoluter Playwright-Modulpfad, WK ggf. pw_run.sh mit passenden lokalen Bibliotheken. STADIUM und SOUND nur außerhalb des Repos auf autorisierte Kopien setzen.

```sh
R=reports/v4.6.0
node "$R/wallet.mjs"
for e in chromium webkit; do
  node "$R/check.cjs" "$e"
  node "$R/check.cjs" "$e" wallet
  for t in migration stale update; do bash "$R/regression.sh" "$t" "$e"; done
done
bash "$R/regression.sh" roll
node "$R/perf.cjs"
```

## Abschluss der lokalen Prüfungen
Beide Engines nach Korrektur im Update-Test erfolgreich. Neutrale Datenbank und Grafik, lokal bereitgestelltes Soundpaket 2.1 und Stadionpaket 2.0. Paketbestand, Spielstand, manuelle Suche, Offline-Reparatur, falsche Prüfsumme, erzwungener Schreibfehler, weiteres Fenster, erfolgreiche Aktivierung und Offline-Neustart. Gezielter Saisonwechsel mit dem 4504-Runner von 2026/27 nach 2027/28, zwei Vermögensperioden und Gehalt, nach Öffnen weiter 2027/28. Gitleaks-Verzeichnisscans für Programm und Berichte ohne Treffer.

roundtrip.cjs Chromium mit gefülltem Konto, drei Käufen und 50.000 € Vereinsunterstützung. Der JSON-Export wurde als eigener Slot importiert und geöffnet. Der gesamte wallet-Datensatz inklusive Besitz und Kontoauszug war identisch.

windows.cjs Chromium. Zwei Instanzen derselben Karriere mit 800.000 € Testguthaben. Im ersten Versuch wies der ältere Tab die erste Zahlung bereits zurück, da Öffnen des zweiten Fensters eine neue Slotrevision speicherte. Korrekte Testreihenfolge anschließend wie im Vertragsrunner. Neueste Instanz 500.000 € Unterstützung gespeichert, veraltete Instanz abgewiesen. Drittes Fenster bestätigte 300.000 € privat, Vereinsbudget +500.000 €, genau eine Kontoauszugszeile und eine Vereinseinnahme. Keine Änderung der Speicherlogik.

Codeabgleich Vertrag. team.js sortiert nach contract, formatiert Übersicht und Profil mit contractTerm. projectClubPlayer übernimmt contractUntil für den Transferbereich. Der Transfermarkt filtert fremde Spieler anhand des maximalen Endjahrs. Die verfügbare Jahresauswahl dort bleibt auf Saisonende bis +3 begrenzt. Keine neue maximale Gesamtlaufzeit für Spieler eingeführt.
