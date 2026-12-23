# Erste Veröffentlichung · FC Manager 27 3.6.3 TEST

Die spätere Auslieferung von 3603 und ihr aktualisiertes Backup sind in der [Nachprüfung](NACHPRUEFUNG.md#veröffentlichung-und-archiv) dokumentiert.

[TEST 3.6.3 öffnen](https://rublmc.github.io/FCM-TEST/test-v3603/)

| Artefakt | Referenz |
| --- | --- |
| Repository und Entwicklungsbranch | rublmc/FCM-TEST · dev/v3.6.3 |
| Fester Kandidat und Archiv | `d6fe4c77c63a5baaa4d535166c07ddca38e509f9` |
| TEST-Pages-Workflow | `1edea83c0e2681e8760888bdc3c04cd8303b6157` |
| Build und Manifest | 3603 · FC MANAGER 27 TEST 3.6.3 · `./test-3603` |
| ZIP und SHA-256 | [ZIP](../../backups/FC_Manager_27_v3.6.3.zip) · [Prüfsummendatei](../../backups/FC_Manager_27_v3.6.3.zip.sha256) |

```text
494962453e76d9c95ad0a56d1501f44e1d92e0dddd56140663ea29e4818b1d1e  FC_Manager_27_v3.6.3.zip
```

[GitHub-Actions-Lauf](https://github.com/rublmc/FCM-TEST/actions/runs/51432118386)

## Nachweise

- Startseite und 34 Dateien der öffentlichen 3603-PWA stimmen bytegenau mit dem lokal geprüften, festgeschriebenen Kandidaten überein. [HTTPS-Dateivergleich](tests/pages-bytecheck.log)
- Startseite und 37 Dateien von 3602 stimmen nach der TEST-Bereitstellung weiterhin mit der ausgelieferten Referenz überein. [Vergleich 3602](tests/pages-3602.log)
- Chromium und Playwright-WebKit öffneten die öffentliche Adresse mit HTTP 200, legten eine frische Karriere an, speicherten und setzten die Karriere nach dem Abschalten des Netzzugriffs fort. [Chromium](tests/pages-chromium.log) · [WebKit](tests/pages-webkit.log)
- Chromium meldete im frischen regulären Browserprofil für öffentliches Manifest und PWA-Installierbarkeit keine Fehler. [Installationsprüfung](tests/pages-install.log)
- Getrennte Datenbanken `fcm27-test-3603` und `fcm27-test-3603-packages` sowie eigener Worker-Scope und Cache nachgewiesen. Der Test auf derselben Origin mit 3602 und 3603 bestätigte getrennte Karrieren und Pakete, erhaltenen 3602-Cache und Offline-Wiederaufnahme nach 3603-Update. [Speicher- und Updatenachweis](tests/isolation.log)
- Archivprüfung, Entpacken und Datei-für-Datei-Vergleich bestanden. Die neue Karriere lief aus dem entpackten ZIP nach Abschalten des Servers in Chromium und WebKit weiter. Enthalten sind die beim Fixieren gültige vollständige KI-Übergabe und Roadmap. [Offline-Wiederherstellung](tests/zip-disconnect.log)

## Freigabestatus

Ausschließlich das TEST-Repository wurde bearbeitet. Auf dessen Main-Branch ergänzt ein einzelner Workflow-Commit den isolierten Testpfad. Die Referenz für 3602 und die vorhandenen Archive sind erhalten. Das Live-Repository wurde nicht verändert.

Die technische Abnahme und TEST-Bereitstellung sind abgeschlossen. Persönliche iPhone-Abnahme mit Originalsound und eine separate Live-Freigabe stehen aus. Die in der Funktionsmatrix abgegrenzten Altwerkzeuge und Sonderdialoge bleiben vor der Live-Entscheidung zu bewerten.
