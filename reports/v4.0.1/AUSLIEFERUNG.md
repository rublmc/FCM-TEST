## 4.0.1 TEST · Auslieferung erfolgreich geprüft · 25.12.2026

[Spielbare TEST-PWA](https://rublmc.github.io/FCM-TEST/test-v4001/) · Kandidat `b3a16a74a2a55173bb41325e45f20637664a45ab` · TEST-Pages-Commit `4d86ef5b38219b03157af6371c519cdb8521cbe4` · [Workflow 51829920515](https://github.com/rublmc/FCM-TEST/actions/runs/51829920515) erfolgreich.

Chromium 151 und WebKit 26.5 haben echte eigene und gegnerische Treffer im aktuellen Ticker, vollständigen Verlauf und archivierten Bericht geprüft. Mobile 320/375/390/430 und PC 1280 px bestanden. Beide Browser starteten die öffentliche Adresse mit Build 4001 und legten getrennte Testkarrieren an. 34/34 Kandidatendateien plus Startseite stimmen über HTTPS byteweise überein; 4000 ebenfalls 34/34 unverändert. Chromium offline erfolgreich; WebKit mit echter Server-Nichtverfügbarkeit (503) erfolgreich, Playwright-Offline-Emulation hatte einen internen Navigationsfehler. Keine Änderung der Audio-/Simulationsfunktionen. Persönlicher Originalsound- und iPhone-Test offen. Live-Repository weiterhin `a2deab0c8cd2971b8c1eb5341f933078d1542b42`; keine Live-Freigabe.

Backup [ZIP](backups/FC_Manager_27_v4.0.1.zip) mit SHA-256 `ea31e10146c560ac95f584166942f15a3e50ef1b8bbaa408f9237e8b9437c919`, CRC und vollständiger Byte-Wiederherstellung geprüft. Die im ZIP enthaltene Kandidaten-Dokumentation wurde vor Pages-Veröffentlichung fixiert; das aktuelle Auslieferungsprotokoll steht im Entwicklungsbranch.

[Abnahme](reports/v4.0.1/ABNAHME.md) · [Auslieferung](reports/v4.0.1/AUSLIEFERUNG.md). Nächster Schritt: Michis persönliche Abnahme, kein eigenständiger Folgeauftrag oder Live-Release.

Chromium zusätzlich mit 4000 und 4001 in demselben temporären Browserprofil geprüft: getrennte Karrieren, IndexedDB und Cache.

```text
PASS isolated 4000 and 4001 careers, databases and caches {"db":["fcm27-test-4000","fcm27-test-4000-packages","fcm27-test-4001","fcm27-test-4001-packages"],"cache":["fcm-test-4000:http://127.0.0.1:8768/test-v4000/:13d69af793d475b9","fcm-test-4001:http://127.0.0.1:8768/test-v4001/:8ae40e8aad611cc2"]}
https://rublmc.github.io/FCM-TEST/test-v4001/ 34 files + start page byte-identical
https://rublmc.github.io/FCM-TEST/test-v4000/ 34 files + start page byte-identical
chromium 151.0.7922.34 public HTTP 200, start, 4001 manifest, career created SV Darenhain DE
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.
webkit 26.5 public HTTP 200, start, 4001 manifest, career created SV Darenhain DE
```
