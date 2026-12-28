# Rückfall · 4.2.1 LIVE

Der veröffentlichte Vorgänger 4.2.0 ist unter Commit `893dbdec33a1e569b6c49005a2698225d75aa1ea` und dem [Sicherungsbranch](https://github.com/rublmc/FCM/tree/backup/live-v4.2.0-before-v4.2.1) verfügbar. Das aus diesem Commit erstellte [Quellarchiv](../../backups/live/v4.2.0/FC_Manager_27_v4.2.0_LIVE.zip) wurde separat entpackt und mit dem gesicherten Quellstand verglichen.

Bei einem kritischen Fehler den einzelnen Release-Commit `a52c67084654731f224a7f83a49802cdee633a00` per `git revert` auf dem aktuellen `main` rückgängig machen, regulär pushen, Pages abwarten und `/FCM/start.html` sowie das Worker-Update erneut prüfen. Bei späteren Änderungen zuerst die Auswirkungen des Reverts auf den tatsächlichen Branchstand prüfen. Keine Git-Historie überschreiben und keine lokalen Speicher oder installierten Pakete löschen.

4.2.1 hat dasselbe Spielstandschema, dieselbe PWA-ID und dieselben Speicher wie 4.2.0. Der neue Worker ersetzt den Cache seiner bisherigen LIVE-Registrierung. Der Cache einer fremden Registrierung blieb in der lokalen Probe erhalten.
