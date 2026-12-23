# Übergabe · FC Manager 27 3.6.3 TEST

## Stand

- Repository rublmc/FCM-TEST, Branch dev/v3.6.3 und Kandidat candidates/v3.6.3, Build 3603.
- Ausgangsbranch dev/v3.6.2 bei `18a8c84fc47274a1b089afb51302e9cae7c1d2c4`.
- Gelieferte Rückfallreferenz 3.6.2 `91dbaa496462a32a120851d2996999185e8cda14`. Deren öffentliche Startseite und 37 Dateien wurden gegen den Kandidaten geprüft.
- Statisches JavaScript, CSS, Manifest und Service Worker. Der Kernel wird über `extract.cjs` aus Referenz 2.3.3 und Adaptern dieser Version erzeugt. Laufzeit-Abhängigkeit ist das lokal enthaltene pako. Testabhängigkeiten sind Playwright, Chromium/WebKit, Acorn und eslint-scope.
- Kandidat nutzt `fcm27-test-3603` und `fcm27-test-3603-packages`. Worker und Caches sind an den 3603-Pfad gebunden.
- Geprüfter [TEST-Pfad](https://rublmc.github.io/FCM-TEST/test-v3603/). Fester Kandidat `d6fe4c77c63a5baaa4d535166c07ddca38e509f9`. [Bereitstellungs- und Backupprotokoll](VEROEFFENTLICHUNG.md).

## Fortschritt und Prüfpunkte

| Stand | Commit | Inhalt |
| --- | --- | --- |
| A | `2bca35c` | Aufgabenlinks, separater Seitenzustand, Zuständigkeit für Verhandlungen und Vorbereitung |
| B | `fa9e2cb` | Wettbewerbsregister, eindeutige Staffelbezeichnungen, Vereins- und Spielberichte |
| C–E | `3bf1b45` | Oberflächenbereinigung, Darstellung, Live- und Listenprojektionen |
| F Zwischenprüfung | `86d3ec0` | Duale Browserinventur, Spielstandmigration, Offline-Aktualisierung, Audio und Wappen |
| F Funktionsregression | `8bcd615` | Trainervertrag, Kredit, Transfers, seltene Spielabläufe, Performance, P56 |
| F Einsatz aus der Zentrale | `78230d6` | P57 und Leih-/Sponsorenregression |

P58 erhält den nicht abgesendeten Kreditantrag bei Navigation im aktiven Testspielstand. P59 sichert neue generierte Spieler-IDs gegen einen bereits existierenden Wert. Der erste Lauf mit Seed 3302 brach beim letzten Wechsel nach 2031/32 mit doppelter ID ab. Seed 3303 erreichte 2031/32. Die erzwungene Wiederholung mit fixierter Testuhr reproduziert die doppelte ID in 3602. Chromium und WebKit bestätigen getrennte IDs und erneutes Laden mit 3603. Der Langzeitlauf mit Seed 3302 erreichte nach der Korrektur ebenfalls 2031/32. Beide JSON-Protokolle liegen unter tests. P60 führt den Zugang zur Beobachtungsliste im Scouting über einen direkten Link.

[Einzelstatus P01–P54 und neue Befunde](ABNAHME.md), [Funktionsmatrix](FUNKTIONSMATRIX.md), [Testergebnisse](TESTERGEBNISSE.md), [Update-/Rückfallplan](UPDATE-RUECKFALL.md), [Bildvergleiche](screens) und [Rohprotokolle](tests).

## Nächster Schritt und Freigabe

Technische Langzeitregression und Wiederherstellung sind abgeschlossen. Die öffentliche TEST-PWA ist mit dem festen Kandidaten abgeglichen. Nächster Schritt ist Michis persönliche iPhone-Abnahme mit der verlinkten Checkliste. Persönliche iPhone-Abnahme und separate Live-Freigabe stehen aus. Die ursprüngliche Roadmap und ihre Ausnahmen bleiben in den [zentralen Projektdokumenten](../../FCM_KI_UEBERGABE.md).
