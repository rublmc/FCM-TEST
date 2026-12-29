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
