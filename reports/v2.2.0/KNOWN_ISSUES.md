# Einschränkungen

- Das private Soundpaket v2 und Originalsound 242 standen für den Lauf nicht zur Verfügung. Klang und Schleifennaht der Originalaufnahme bleiben zu prüfen.
- Der Offline-Neustart in der Linux-WebKit-Emulation war bereits in 2.1.0 nicht bestätigt. Chromium bestätigt Cache-Update und Offline-Neustart. WebKit prüft Paketverwaltung, Backup, Ansprache und Oberfläche.
- Ein physisches iPhone stand für iOS-Safe-Area, Safari-Homescreen, App-Wechsel unter laufendem Audio und Bildschirmabschaltung nicht zur Verfügung.
- Belastbare Langzeitbilanz für tägliche Nutzeraktionen, Training unter Sonderbedingungen und einzelne Transfers wurde nicht separat erstellt. Die Langzeittests verwenden reale Produktionsberechnung mit beschleunigtem Ablauf. Hohe Gesamtbudgets und einzelne negative Budgets sind als beobachtete Werte dokumentiert.
- Die Prüfung des Workspaces hat keine verschachtelte Vollabdeckung jeder einzelnen Dialog- und seltenen Spielzustandskombination erbracht. Die Liste der tatsächlich aufgerufenen Ansichten und Prüftiefen steht in [TESTS.md](TESTS.md).
