# Start und Aktualisierung

Der Start erfolgt relativ über ./start.html im unveränderten Manifest-Scope ./. Die Testvorschau nutzt test-v2300 mit fcm27-test-2300, eigener Paketdatenbank und eigenen Schlüsseln. Die Updateprüfung verwendet einen separaten, flüchtigen Browserkontext auf einem eigenen lokalen Ursprung und dieselben Schlüssel vor und nach dem Wechsel. Sie greift auf keinen produktiven Browser zu.

## Reproduktion vor der Änderung

- tests/startup.cjs mit BEFORE=1, simuliertem navigator.standalone, ausgeschaltetem Worker und einem blockierten Öffnungsereignis der Paketdatenbank. In Chromium und WebKit blieb die Startansicht leer. Die alte Promise.all-Kette besaß weder onblocked noch einen Zeitablauf. Der Test lässt den blockierten Request absichtlich offen.
- Derselbe Befund nach gezieltem Abbruch von setup.js. Auf der Karriereseite setzte bereits das Ende von club.js das Bereitschaftssignal, vor Speicherinitialisierung, Ereignisbindung und sogar vor layout.js. Die frühere Fehlerprüfung konnte diese Fälle übersehen.
- Der bisherige Worker vertraute allein einem vorhandenen Cache-Schlüssel. Der Client ließ eine installierte Version bis zur manuellen Bestätigung oder dem Schließen aller Fenster warten. Das erklärt mögliche veraltete Ansichten bei lange im Hintergrund offenen Apps. Auf einem Gerät konnte die Zuordnung zum gemeldeten Einzelfall nicht bewiesen werden. Kein belastbarer Nachweis für eine bestimmte unsichtbare Sperrfläche auf iOS.

## Abhilfe und Grenzen

Beide Einstiegspunkte überwachen externe Dateien, Versionsstand und Initialisierung. Verzögert ausgeführte Skripte behalten ihre Reihenfolge. Speicherblockade, Lade- oder Startfehler sowie 18 Sekunden Wartezeit führen in einen sichtbaren Dialog mit Neuversuch. Späte Rückmeldungen starten das Spiel nach einem Fehler nicht. Bei fehlender IndexedDB bleibt der lokale Ersatz erhalten. Ein fehlgeschlagener Lesevorgang in der Datenbank wird nicht als leere Karriere interpretiert.

Die Installation prüft die komplette Dateiliste mit SHA-256. Der Worker prüft Treffer und ersetzt defekte Einträge ausschließlich durch passende Netzantworten mit begrenzter Wartezeit. Die Bereinigung akzeptiert nur den eigenen Scope und das bekannte Versionsmuster. Spielstände, lokale Pakete und fremde Cache-Namen bleiben bestehen. Die automatische Aktivierung ist auf das freie Startmenü begrenzt. Keine Aktivierung mitten in der Einrichtung oder im Live-Spiel. In der Karriere gilt weiterhin die bestätigte Sicherung vor der manuellen Aktualisierung. Bei einem zweiten geöffneten Fenster wird die Aktivierung verweigert. Eine 2.2.1-Instanz führt noch den alten Client aus. Gegebenenfalls dort einmal über App & Offline aktualisieren oder alle Fenster schließen und erneut starten.

Die Cache-Probe überschreibt gezielt einen Programmeintrag im geschachtelten Testpfad, prüft die Reparatur, eine neu installierte Revision, fremde Caches, lokale Daten und einen erneuten Offline-Start. Im alten Migrationstest konnte der zweite Reload vor der Aktivierung beginnen, weil bereits ein angelegter Cache als Wechsel gewertet wurde. Die Prüfung wartet jetzt auf die wirkliche Hauptfensternavigation und prüft anschließend erneut offline.
