# Geprüfte TEST-Auslieferung · FC Manager 27 v4.1.0

| Referenz | Wert |
| --- | --- |
| Entwicklungsbranch | `dev/v4.1.0` |
| Build | `4100` |
| Gepinnter Kandidat und Backup | `3ca56e71ef5f67be0a91b918673a51a7f241d59f` |
| FCM-TEST Pages-Commit | `e2dcc05bc6cc622d9718c29173a1e33a20b9fed1` |
| TEST-PWA | [FC Manager 27 TEST 4.1.0](https://rublmc.github.io/FCM-TEST/test-v4100/) |
| Workflow | [GitHub Actions 52089419970](https://github.com/rublmc/FCM-TEST/actions/runs/52089419970) |
| Spielcode-Backup | [FC_Manager_27_v4.1.0.zip](https://raw.githubusercontent.com/rublmc/FCM-TEST/3ca56e71ef5f67be0a91b918673a51a7f241d59f/backups/FC_Manager_27_v4.1.0.zip) |
| Größe | 1.517.198 Byte |
| SHA-256 | `56e8a5e3016ccc2974fbcab7231c1f8acc9b0ff03b359a98947aa851d17fe901` |

Die öffentliche URL antwortete mit HTTP 200. Die Startseite und alle 36 Kandidatendateien stimmen über HTTPS byteweise überein. Chromium und WebKit legten eine lokale TEST-Karriere an und öffneten denselben Spielstand anschließend ohne Netzwerk. Beide Browser bestätigten den Service-Worker-Scope und die getrennten Datenbanken `fcm27-test-4100` und `fcm27-test-4100-packages`. Chromium meldete im normalen temporären Profil keine Manifest- oder Installierbarkeitsfehler. Der Cache-Präfix lautet `fcm-test-4100`.

Das öffentlich heruntergeladene ZIP ist bytegleich mit dem geprüften lokalen Archiv. Integrität, SHA-256, Dateisatz und offline spielbare Wiederherstellung aus einer separat entpackten Kopie sind bestätigt. Bei der Wiederherstellung blieben das neutrale Testpaket und dessen 5.407 Spieler in Chromium und WebKit erhalten.

Der erste Pages-Lauf stellte den Kandidaten bereit. Eine spätere Workflow-Prüfung erhielt am bestehenden Pfad für 4.0.0 einen vorübergehenden HTTP 503. Die direkte Nachprüfung bestätigte auch dort wieder die Startseite und sämtliche 34 Kandidatendateien. Der Wiederholungslauf verwendete dasselbe geprüfte Artefakt und bestand einschließlich des HTTPS-Dateivergleichs für 4.1.0.

Der veröffentlichte Stand ist ein **TEST-Kandidat**. Die Prüfung L mit dem echten kombinierten Datenbankpaket und die persönliche Abnahme auf einem iPhone stehen aus. Die Auslieferung umfasst ausschließlich den Spielcode. [Technische Abnahme und persönliche Checkliste](ABNAHME.md)
