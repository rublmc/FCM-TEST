# Veröffentlichung und Rückfall · 4.0.0

## TEST

Build 4000 liegt ausschließlich im TEST-Repository. Vorgesehen ist der eigene Pfad /FCM-TEST/test-v4000/ mit eigenem Worker-Scope, eigener Manifest-ID und den lokalen Datenbanken fcm27-test-4000 und fcm27-test-4000-packages. Der Veröffentlichungsworkflow muss einen einzigen geprüften Commit festschreiben. Die bisherigen Pfade bleiben in den bestehenden Pins erhalten.

Teststände migrieren nur durch einen ausdrücklich ausgelösten Kopieimport. Bei Rückfall verbleiben der Originalspielstand und die ursprünglichen Grafik-, Datenbank- und Soundpakete in ihrer Installation. Keine Datenbanken, Browserdaten oder Pakete für einen Rückfall pauschal löschen. Den vorgesehenen Eintrag für Build 4000 beim Rücksetzen der TEST-Pages-Auslieferung separat entfernen. Die bisherige PWA bleibt unter [3.6.3 TEST](https://rublmc.github.io/FCM-TEST/test-v3603/) nutzbar.

## Separate spätere Live-Freigabe

Ermittelter Live-Stand ist a2deab0c8cd2971b8c1eb5341f933078d1542b42 mit Version 2.3.3. Der vollständige Live-Quellstand ist als geprüftes lokales Archiv vorhanden. Die Archiv- und Variantenreferenzen stehen in der [Übergabe](UEBERGABE.md). Das Archiv enthält die Git-Dateien. Lokale Spielstände und installierte Pakete verbleiben bei den jeweiligen Nutzern und sind mit den vorhandenen Exportfunktionen separat rücksicherbar.

Vor einer später beauftragten Live-Übernahme:

1. Live-Referenz und unveränderte Domain erneut verifizieren. Quellarchiv und exportierte Testkopien für Wiederherstellung bereithalten.
2. Live-Konfiguration getrennt erzeugen und prüfen. Bestehende IndexedDB-Namen fcm27 und fcm27-packages, lokale Schlüssel und kompatible Startadresse /FCM/start.html erhalten. Die öffentliche TEST-Registrierung bleibt getrennt.
3. Das tatsächliche Zwei-Worker-Update auf einer lokalen Live-Nachbildung prüfen. Inhalt, Cache-Version, neu geöffnete App und lange offene App kontrollieren. Cache-Bereinigung auf die eigene Registrierung und bekannte Vorgängercaches begrenzen. Den lokalen Datenbestand weder neu anlegen noch leeren.
4. Eine neue, eine ältere und eine kopierte Karriere mit allen Paketen vergleichen. Physische iPhone-Installation, Flugmodus, Fortsetzen, Teilen/JSON und Originalton prüfen. Jeweilige Belege dokumentieren.
5. Veröffentlichte Dateien auf private Inhalte und Zugangsdaten prüfen. Erst nach allen Freigaben festgeschriebenen Commit übertragen und erneut verifizieren.
6. Bei Fehlern den zuvor gesicherten Quellcommit auf dem gleichen Live-Pfad bereitstellen und Worker aktualisieren. Die bestehenden Live-Datenbanken erhalten. Ein Rückimport eines in 4.0.0 weitergespielten Stands in ältere App-Versionen wird vor einer solchen Freigabe separat geprüft.

Der vorliegende Auftrag führt keine Live-Veröffentlichung aus. Ein synthetischer Test des Wiederöffnens mit den Live-Speichernamen belegt Datenkompatibilität. Die spätere Kombination aus realer Origin, altem installierten iOS-Client und Live-Worker bleibt Gegenstand der separaten Freigabe.

Der öffentlich ausgelieferte Live-Stand wurde auch über HTTPS gelesen. Startseite, Einstieg, Storage, Engine, PWA-Code und Manifest stimmen mit der Live-Referenz überein. [Vergleich](tests/live-http-readonly.log)
