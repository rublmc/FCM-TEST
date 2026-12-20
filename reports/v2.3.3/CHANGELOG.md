# FC MANAGER 27 · 2.3.3

Ausgangspunkt ist der unveränderte Kandidat 2.3.2 aus FCM-TEST bei 3a1323facad2f3a483c21057f9c7983ddf649538. Auf dem eigenen Branch dev/v2.3.3 entstand ein neues Verzeichnis candidates/v2.3.3-release. Ältere Releases und FCM blieben unangetastet.

* 5520dfd führt die neue Präsentationsschicht Tribune ein. Einstieg, Kopfzeile, Spieltagsbereich und Taktik haben neue Inhaltsgruppen. Das Spielfeld bleibt für individuelle Layouts mit Bank und Tribüne verbunden. Auf dem PC stehen die Reserven neben dem Feld. Der Ticker hat einen separaten Steuerungsbereich und eine gemeinsame Statistikdarstellung mit dem Spielbericht.
* 669a9af führt die Statusdarstellung für Verletzungen, Platzverweise, Finanzen, Turniere und Verhandlungen zusammen. Stadionsteuerung, Kalender, Tagesablauf und Titelfeier verwenden die zentralen Komponenten. Die technische Zuordnung von Daten und Audio bleibt erhalten.
* c4f2a1d korrigiert die Touchflächen der Tagesfelder auf 320 Pixeln. Am PC stehen Spielkalender und Termine nebeneinander.
* Spielversion 2.3.3, Assetkennung 66.5, integritätsgeprüfter Cache für die jeweilige Scope-URL. Alte Paketfreigabe für 2.3.2 bleibt zulässig. Keine Formatänderung für Karrieren. Für die Testvorschau gilt der eigene Pfad test-v2303 mit Datenbank fcm27-test-2303. Die Testversion liest keine LIVE-Spielstände ein. Im Browserprofil der Vorschau muss ein älterer Stand bei Bedarf als JSON-Kopie importiert werden.

Das ZIP enthält das eigenständige Spiel. Für den Testbetrieb über HTTPS im Unterordner test-v2303 oder unter FCM-TEST ausliefern und start.html aufrufen. Das direkte Öffnen per file:// unterstützt keinen Service Worker. Keine Originalsounds, privaten Paketdateien, Testkarrieren oder Testskripte im ZIP.
