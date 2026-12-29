# TEST-Auslieferung · 4.3.1 / 4301

| Freigabepunkt | Aktueller Stand |
| --- | --- |
| Finanzlogik, Projektbindung und Mehrfensterschutz | Gezielte Fälle in Chromium und WebKit bestanden. Langzeitnachweise folgen. |
| Datenbank, Spielstand, PWA und Update | Neutrale Migration mit Originaldatenbank, Update mit vier neutralen Pakettypen und Offline-Wiederaufnahme in Chromium und WebKit bestanden. |
| Paarvergleich und Langzeitfolgen | Acht Drei-Saison-Paare und die verlängerten Läufe abschließen. Förderhäufigkeit, KI-Finanzen und Ausreißer bewerten. |
| Backup und öffentlicher Zugriff | Nach der Abnahme erstellen und über HTTPS prüfen. |
| Physisches iPhone | Persönliche Prüfung durch Michi steht aus. |

Nach technischer Abnahme Kandidatencommit fixieren. Programm-ZIP `backups/FC_Manager_27_v4.3.1.zip` erzeugen, vollständig entpacken und bytegleich prüfen. SHA-256 und tatsächlichen Download abgleichen. Nur öffentliche Kandidatendateien verpacken.

In FCM-TEST Pages ausschließlich den separaten Pfad `test-v4301/` ergänzen. Unter der öffentlichen HTTPS-Adresse Version, Build, TEST-Kennung, Dateigleichheit, Spielstand- und Paketdatenbanken, Cache, Service-Worker-Scope, Installierbarkeit, Offline-Wiederaufnahme und Update prüfen. 4300 bleibt verfügbar. LIVE-Veröffentlichung erfordert eine separate Freigabe.

Ein lokaler Verpackungstest am Pin `8d271c5` prüfte 38 Programmdateien. ZIP-Integrität und vollständiger Dateivergleich nach Entpacken bestanden. Der neu berechnete Worker war bytegleich mit dem gepinnten Worker. Das temporäre Testarchiv wurde nach der Prüfung entfernt. Der bisherige Pages-Lauf auf `41b7024` verwendet einen separat ausgecheckten Kandidatencommit mit Prüfsumme, einen eigenen Pfad und anschließenden HTTPS-Dateiabgleich. Dieselbe Abfolge ist nach der Finanzabnahme für 4301 vorgesehen.

Der Finanzvergleich ist vollständig abgeschlossen. Der geprüfte Spielbaum ist bytegleich mit Code-Pin `8d271c56ac2f6b20804eff644fd05b32c9f7876f`. Das endgültige Programm-ZIP hat 1.462.024 Bytes. Integrität, vollständiges Entpacken, Dateivergleich und bytegleiche Neuberechnung des Workers sind geprüft. SHA-256 `7f2e6f3f26e45787fafc6c604fe9f75bd7d3eac62c1e68524a1e6e14cd1908e0`. TEST-Pages und Browserprüfung über HTTPS folgen.

## Öffentlicher Nachweis

Kandidatencommit `b43b5a887c38c494099d99bc56d300c587b63b5a`. Pages-Commit `b978ef71cc22accd0ca2439d48f0c530a804ffd3`. Der [Pages-Workflow](https://github.com/rublmc/FCM-TEST/actions/runs/52595606146) und der separate Dateiabgleich bestätigen HTTP 200 und alle 38 unveränderten Dateien. Die Browserprobe hat TEST 4.3.1 und den isolierten Build 4301 bestätigt. Chromium und WebKit legten eine Testkarriere an, kontrollierten Aufgaben, Posteingang und die manuelle Updatesuche und öffneten dieselbe Karriere offline erneut. Chromium meldete keine Installierbarkeitsfehler. Manifest-ID, Worker-Scope, Cache und beide Datenbanken sind isoliert. Der ZIP-Download stimmt bytegleich mit dem geprüften Archiv überein. Die physische iPhone-Abnahme steht aus. [TEST-PWA](https://rublmc.github.io/FCM-TEST/test-v4301/) · [ZIP](https://raw.githubusercontent.com/rublmc/FCM-TEST/b43b5a887c38c494099d99bc56d300c587b63b5a/backups/FC_Manager_27_v4.3.1.zip)
