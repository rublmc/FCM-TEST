# Übergabe · FC MANAGER 27 v4.0.2 TEST

Ausgangspunkt dev/v4.0.1 bei 51be165. Unveränderter 4.0.1-Kandidat b3a16a7 und TEST-Pages-Ausgang 4d86ef5. Änderungen am isolierten Kandidaten unter candidates/v4.0.2 auf dev/v4.0.2. Build 4002 nutzt eigene Datenbank-, Paket-, Cache- und Manifest-Schlüssel.

Die technische Prüfung und ihre Grenzen sind im [Abnahmebericht](ABNAHME.md) zusammengefasst. Die Schaltflächen für Spielstand, Training und Match bleiben im vorhandenen Aufbau. Die Kandidatenarchitektur ist weiterhin die statische JavaScript-PWA mit kompaktem Spielstand und IndexedDB. Der 4.0.2-Kernel führt 4.0.1 mit den gezielten Änderungen weiter. Das Service-Worker-Manifest wird über cache.py erzeugt.

Wiederherstellung über den unveränderten Vorgängerkandidaten oder das versionsgebundene ZIP mit Prüfsumme. Ein persönlicher Spielstand wird als Kopie importiert. Private Anlagen und die detaillierte lokale Prüfliste gehören weder in den öffentlichen Branch noch in das ZIP. Die persönliche iPhone- und Originalsound-Abnahme steht aus.

Der öffentliche TEST-Kandidat ist festgeschrieben und geprüft. Als nächster Schritt folgt die persönliche Prüfung. [Geprüfte Auslieferung](AUSLIEFERUNG.md)
