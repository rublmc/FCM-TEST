# Geprüfte TEST-Auslieferung · 4.0.0

| Referenz | Wert |
| --- | --- |
| Versionsbranch | dev/v4.0.0 |
| Build und Kandidatencommit | 4000 · 978ced283e8ad1b1e27c54f2fdc0c7fbcc304fe8 |
| Commit des TEST-Pages-Workflows | 92945b5e4da7c7a1e538f908f61fd67a6ce06273 |
| Workflow | [GitHub Actions 51700482757](https://github.com/rublmc/FCM-TEST/actions/runs/51700482757) |
| Spielbare Adresse | [FC Manager 27 TEST · 4.0.0](https://rublmc.github.io/FCM-TEST/test-v4000/) |
| Gesicherter Live-Quellstand | a2deab0c8cd2971b8c1eb5341f933078d1542b42 · 2.3.3 |
| Backup | [FC_Manager_27_v4.0.0.zip](../../backups/FC_Manager_27_v4.0.0.zip) |
| SHA-256 | [417b22bc21f6fcb3b74c2ccae9c29ad35d7150332a58c72928b314bf4b9853d5](../../backups/FC_Manager_27_v4.0.0.zip.sha256) |

Die Startseite und alle 34 Dateien der öffentlichen TEST-PWA wurden mit dem festgeschriebenen Kandidaten über HTTPS byteweise verglichen. Auch der bestehende 3.6.3-Pfad wurde vor und nach der Auslieferung mit seinen 34 Dateien verglichen. Die Test-Pages-Pins der anderen Versionen wurden bei der Bereitstellung erhalten. Der bestehende Workflow verifizierte die allgemeinen Vorschauartefakte sowie die Kandidaten 3.6.0 bis 3.6.3 erneut. [Build 4000](tests/pages-bytes.log) · [Build 3603](tests/pages-old-bytes.log) · [Workflow](https://github.com/rublmc/FCM-TEST/actions/runs/51700482757)

Chromium und WebKit haben eine neue Karriere über die öffentliche Adresse angelegt und ohne Netzwerk erneut geladen. Beide meldeten die ausschließlich für 4000 erstellten IndexedDB-Namen und den eigenen Cache für den öffentlichen Worker-Scope. Die eigenständige Manifest-ID lautet /FCM-TEST/test-v4000/test-4000. Die Installierbarkeitsprüfung in einem regulären, temporären Chromium-Profil meldete keine Fehler. Das Incognito-Profil des getrennten Offline-Tests meldete den dafür erwarteten Installationsstatus. [Chromium](tests/pages-chromium.log) · [WebKit](tests/pages-webkit.log) · [Installierbarkeit](tests/pages-install.log)

Das ZIP wurde mit SHA-256 validiert, vollständig entpackt und byteweise mit dem Kandidaten verglichen. Aus dem entpackten Verzeichnis wurde eine Karriere in Chromium und WebKit offline erneut geöffnet. Roadmap und KI-Übergabe sind in der Kandidatenfassung im ZIP enthalten. Die nach der Bereitstellung erhobenen Nachweise stehen zusätzlich im Entwicklungsbranch. [Wiederherstellung](tests/backup-offline.log)

Die öffentlich ausgelieferten Live-Kerndateien und der Remote-Stand von rublmc/FCM stimmen nach der TEST-Veröffentlichung weiterhin mit a2deab0 überein. Persönliche Abnahme, Originalsound-Hörtest und die separate Live-Freigabe stehen aus. [Reiner Lesevergleich](tests/pages-live-http.log) · [iPhone-Abnahme](IPHONE-ABNAHME.md)
