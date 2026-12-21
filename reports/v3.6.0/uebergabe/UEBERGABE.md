# Technische Übergabe 3.6.0 TEST

Remote-Ref dev/v3.6.0 vergleichen, FORTSCHRITT und CHECKLISTE lesen. Die Anwendung liegt in candidates/v3.6.0; buildbare Extraktion und Browserwerkzeuge liegen in reports/v3.6.0. Nur auf isolierten TEST-Spielständen prüfen. Bereits dokumentierte Tests übernehmen. Erst nach vollständiger technischer Abnahme den vorhandenen Pages-Workflow im TEST-Repository um den festen Kandidaten-Commit erweitern.

Die neu belegten Fälle stehen in TESTERGEBNISSE. Als Nächstes die noch offenen Sonderfälle der Funktionsmatrix prüfen und anschließend die versionsbezogenen Prüfungen in F fortsetzen. Die neue WebKit-Ausführung benötigt zusätzlich zum Browser die in der Cloud fehlenden Systembibliotheken.

WebKit kann mit lokal geladenen Debian-Bibliotheken ausgeführt werden. Im Testarbeitsbereich liegen Browser und Bibliotheken unter `/workspace/scratch/pw` und `/workspace/scratch/apt/libs`. Die Chromium- und WebKit-Ergebnisse für die neuen Sonderfälle, Spielstandkopien und PWA-Offline-Wiederaufnahme stehen im Prüfprotokoll.

Die vorhandenen Spezialstatistiken aus 2.3.3 sind im Statistikzentrum zugänglich. Die Projektübersicht zur Abnahme steht in ABNAHME.md.


Technischer Abschluss: Kandidat `fc47539822bc467afa48bb0f537798a989e1f66f`, bereitgestellt ausschließlich als [FCM-TEST 3.6.0](https://rublmc.github.io/FCM-TEST/test-v3600/) über den bestehenden Pages-Workflow von FCM-TEST. [Workflow-Lauf 50900546795](https://github.com/rublmc/FCM-TEST/actions/runs/50900546795) bestanden. Der öffentliche Testpfad liefert die Startseite und alle 35 Kandidatendateien bytegenau aus. Ein separater Chromium-Kontext hat auf diesem Pfad eine Testkarriere angelegt, gespeichert und offline fortgesetzt.

Das geprüfte ZIP und die Prüfsumme liegen in `backups/FC_Manager_27_v3.6.0.zip` und `backups/FC_Manager_27_v3.6.0.zip.sha256`. Testspielstände in 3.6.0 liegen unter `fcm27-test-3600`. Die persönliche Abnahme von Audio 242 und Bedienung am physischen iPhone übernimmt der Auftraggeber.
