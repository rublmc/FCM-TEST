# TEST 4.9.3 · Build 4903 · 02.01.2027

[Spiel](https://rublmc.github.io/FCM-TEST/test-v4903/) · [Archiv](https://raw.githubusercontent.com/rublmc/FCM-TEST/99daac7af17cabbdd22fc3781076460568e4e36f/backups/FC_Manager_27_v4.9.3.zip) · [Übergabe](../../FCM_KI_UEBERGABE.md) · [Prüfbericht](TESTBERICHT.md) · [Kalender](KALENDER.md)

Nur rublmc/FCM-TEST, Zweig dev/v4.9.3. Spielcode a10fbce4fd0a40b116375f920cf9d24a8e2dac4f, Archiv und Kandidat 99daac7af17cabbdd22fc3781076460568e4e36f. Pages-Konfiguration auf main 40b1b726e5648e7bde27d32ebb1575690a6afca2. Kein LIVE-Eingriff.

## Auslieferungsnachweise
- FC_Manager_27_v4.9.3.zip mit 4.627.228 Bytes. SHA-256 `953f583ee069956c8458308fac63822716656ff241251463394b32cc48a52457`. Download vom festgeschriebenen Commit bytegleich. CRC, Wiederherstellung, vollständige Dateiliste und Dateiidentität aller 187 Dateien einschließlich aktueller KI-Übergabe geprüft. Keine privaten Daten oder Importpakete enthalten.
- [Erster Lauf](https://github.com/rublmc/FCM-TEST/actions/runs/53229142958) bestand den HTTPS-Vergleich für 4903 und scheiterte danach bei 4800. [Nachfolgender Lauf](https://github.com/rublmc/FCM-TEST/actions/runs/53260930588) auf demselben Commit vollständig erfolgreich. Zusätzlich direkt geprüft mit python3 reports/v4.3.0/verify-pages.py https://rublmc.github.io/FCM-TEST/ candidates/v4.9.3 --build 4903. Startseite und 186 Dateien stimmten überein.
- node reports/v4.9.3/public.cjs jeweils mit chromium und webkit. HTTP 200, neutraler Spielstand offline erneut geöffnet, 140 WebP mit 2.997.216 Bytes in beiden Engines offline geladen und dekodiert. WebKit mit gezielt getrennter Verbindung. Chromium meldete keine Installationsfehler. Scope /FCM-TEST/test-v4903/, Worker-Revision 85568c24c1776380, Datenbanken fcm27-test-4903 und fcm27-test-4903-packages. Der frühere TEST bleibt getrennt. JSON-Kopie und Pakete bei Bedarf separat importieren.
- Gitleaks lokal redigiert ohne Befund. Keine physische iPhone-Prüfung. Keine vollständige internationale Neubeurteilung oder Langzeitsimulation.

## Persönliche Abnahme
1. Auf dem iPhone zum Home-Bildschirm hinzufügen, Offline-Bereitschaft abwarten und im Flugmodus erneut öffnen.
2. In der Woche drei Zeitfenster prüfen, Abendtermin buchen, verschieben und absagen. Zentrale und Erinnerung vergleichen.
3. Sprachkurs mit Abendpräsenz sowie ein Spiel mit und ohne hinterlegte Uhrzeit prüfen.
4. Eine JSON-Kopie nach erneutem Laden vergleichen. Fitness bei Wechsel und Halbzeit sowie Darstellung von Bank und Tribüne kontrollieren.
