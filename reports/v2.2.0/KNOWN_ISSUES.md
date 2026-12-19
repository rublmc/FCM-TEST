# Einschränkungen

- Das private Soundpaket v2 und Originalsound 242 standen für den Lauf nicht zur Verfügung. Klang und Schleifennaht der Originalaufnahme bleiben zu prüfen.
- Die Playwright-Offline-Umschaltung liefert unter Linux-WebKit weiterhin einen internen Browserfehler. Der getrennte Test mit abgeschaltetem HTTP-Server bestand in Chromium und WebKit, einschließlich lokal installierter Pakete sowie WAV- und MP3-Wiedergabe.
- Ein physisches iPhone stand für iOS-Safe-Area, Safari-Homescreen, App-Wechsel unter laufendem Audio und Bildschirmabschaltung nicht zur Verfügung.
- Belastbare Langzeitbilanz für tägliche Nutzeraktionen, Training unter Sonderbedingungen und einzelne Transfers wurde nicht separat erstellt. Die Langzeittests verwenden reale Produktionsberechnung mit beschleunigtem Ablauf. Hohe Gesamtbudgets und einzelne negative Budgets sind als beobachtete Werte dokumentiert.
- Die Prüfung des Workspaces hat keine verschachtelte Vollabdeckung jeder einzelnen Dialog- und seltenen Spielzustandskombination erbracht. Die Liste der tatsächlich aufgerufenen Ansichten und Prüftiefen steht in [TESTS.md](TESTS.md).
