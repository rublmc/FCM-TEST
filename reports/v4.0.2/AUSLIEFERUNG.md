# Geprüfte TEST-Auslieferung · FC Manager 27 v4.0.2

| Referenz | Wert |
| --- | --- |
| Branch | dev/v4.0.2 |
| Build und Kandidatencommit | 4002 · 2abe28efb46f82c319c6484799e099337ff87d97 |
| TEST-Pages-Commit | 3afc791b906dd17bd3f3639d0f528d0f2ce24215 |
| Workflow | [GitHub Actions 51912916121](https://github.com/rublmc/FCM-TEST/actions/runs/51912916121) |
| Spielbare Adresse | [FC Manager 27 TEST · 4.0.2](https://rublmc.github.io/FCM-TEST/test-v4002/) |
| Backup | [FC_Manager_27_v4.0.2.zip](../../backups/FC_Manager_27_v4.0.2.zip) |
| SHA-256 | [864056798a53e372b018b3b89d44672207925b3958e613fb3f054551ebc5b9bf](../../backups/FC_Manager_27_v4.0.2.zip.sha256) |

Die Startseite und alle 34 Kandidatendateien stimmen über HTTPS byteweise mit dem gepinnten Kandidaten überein. Für 4.0.1 wurden ebenfalls Startseite und 34 Dateien überprüft. Der TEST-Workflow erhält die bisherigen Kandidaten. [4.0.2-Dateivergleich](tests/pages-bytes.log) · [4.0.1-Dateivergleich](tests/pages-old-bytes.log)

Eine synthetische Karriere konnte auf der öffentlichen Adresse in Chromium und WebKit angelegt und ohne Netzwerk erneut geöffnet werden. Beide Browser meldeten dieselben getrennten Datenbanken fcm27-test-4002 und fcm27-test-4002-packages und den eigenen Cache für den öffentlichen Service-Worker-Scope. Die Installierbarkeitsprüfung in einem regulären, temporären Chromium-Profil meldete keine Fehler. [Chromium](tests/pages-chromium.log) · [WebKit](tests/pages-webkit.log) · [Installierbarkeit](tests/pages-install.log)

Das ZIP wurde mit SHA-256 geprüft, entpackt und byteweise mit dem Kandidaten verglichen. Beide Browser luden aus dem entpackten Verzeichnis eine Karriere ohne laufenden Server erneut. Roadmap und KI-Übergabe sind in der Kandidatenfassung im ZIP enthalten. [ZIP-Wiederherstellung](tests/backup-offline.log)

Der Remote-Live-Stand bleibt a2deab0c8cd2971b8c1eb5341f933078d1542b42. Die sechs geprüften öffentlichen Live-Dateien stimmen weiterhin byteweise mit diesem Stand überein. Keine Live-Veröffentlichung. Persönliche iPhone- und Originalsound-Abnahme sind offen. [Live-Lesevergleich](tests/live-head.log)
