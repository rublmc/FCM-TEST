# Wiederaufnahme

Remote-Ref dev/v3.6.0 vergleichen, FORTSCHRITT und CHECKLISTE lesen. Die Anwendung liegt in candidates/v3.6.0; buildbare Extraktion und Browserwerkzeuge liegen in reports/v3.6.0. Nur auf isolierten TEST-Spielständen prüfen. Bereits dokumentierte Tests übernehmen. Erst nach vollständiger technischer Abnahme den vorhandenen Pages-Workflow im TEST-Repository um den festen Kandidaten-Commit erweitern.

Die neu belegten Fälle stehen in TESTERGEBNISSE. Als Nächstes die noch offenen Sonderfälle der Funktionsmatrix prüfen und anschließend die versionsbezogenen Prüfungen in F fortsetzen. Die neue WebKit-Ausführung benötigt zusätzlich zum Browser die in der Cloud fehlenden Systembibliotheken.

WebKit kann mit lokal geladenen Debian-Bibliotheken ausgeführt werden. Im Testarbeitsbereich liegen Browser und Bibliotheken unter `/workspace/scratch/pw` und `/workspace/scratch/apt/libs`. Die Chromium- und WebKit-Ergebnisse für die neuen Sonderfälle, Spielstandkopien und PWA-Offline-Wiederaufnahme stehen im Prüfprotokoll. Die technische Endabnahme bleibt offen.

Die vorhandenen Spezialstatistiken aus 2.3.3 sind im Statistikzentrum zugänglich. Die Projektübersicht zur Abnahme steht in ABNAHME.md. Aktuelle Arbeitsfolge: Bilder der geänderten Ansichten prüfen, den finalen Kandidaten aus dem versionierten ZIP wiederherstellen und die PWA dieses ZIP-Stands prüfen, danach den isolierten Pages-Pfad veröffentlichen und öffentlich verifizieren.
