# Testbericht – Sound & Data Edition 2.1.0

Geprüfter Spielstand der Entwicklung ist Commit [5066a03](https://github.com/rublmc/FCM-TEST/commit/5066a03069b08981e30d60d759a7e32a09deb6fb). Das öffentliche ZIP wurde über seinen [direkten Downloadlink](https://raw.githubusercontent.com/rublmc/FCM-TEST/5066a03069b08981e30d60d759a7e32a09deb6fb/backups/FC_Manager_27_v2.1.0.zip) erneut geladen und bytegenau bestätigt. Der [GitHub-Testlauf 50416873372](https://github.com/rublmc/FCM-TEST/actions/runs/50416873372) war in beiden Browserjobs erfolgreich. Die Einschränkung zur WebKit-Offlineemulation gilt weiterhin.

| Prüfung | Ergebnis |
| --- | --- |
| Erststart und fiktive Karriere | Chromium startet ohne Anforderung realer Daten oder Audiodateien. 37 Ligen geladen und ein vollständiger Ligaspieltag mit zehn Bankplätzen abgeschlossen |
| Drei ZIP-Pakettypen | Chromium und WebKit mit emuliertem iPhone-Viewport. Neue Karriere aus importierter Datenbank, lokale Grafik-IDs sowie unabhängige Installation, bytegleicher Paketexport und anschließender Wiederimport aller drei Typen bestätigt |
| Ungültige Pakete | Beschädigtes ZIP, ungültiges JSON, fehlende Referenz, doppelte Sound-ID und JSON-Schlüssel, inkompatible Version, unzulässiger Dateityp und fehlerhafter Pfad abgewiesen. Voriges Soundpaket erhalten. Auch beim erzwungenen Quota-Fehler blieb es installiert |
| Export | Ein manueller Download mit der bisherigen JSON-Dateinamenskonvention in Chromium und WebKit. Der Wiedereinspieltest vergleicht den vollständigen Spielstand bytegenau |
| Halbzeit | Tatsächliches Ende des neutralen WAV-Signals, Überspringen, ausgeschalteter Sound, Abbruch beim Ausschalten und Rückfall bei blockiertem Audio geprüft |
| Soundrouting | Heim- und Auswärtsfilter, Vereins-ID, Reaktion auf ein zu niedriges Angebot und Torereignis ohne Spielpause geprüft |
| Migration und Offline | Chromium-Update von 2.0.2 und weiterer Service-Worker-Wechsel mit drei installierten Paketen bestanden. Inaktiver Spielstand blieb bytegleich, aktiver Spielstand, Aufstellung, Layout und Pakete blieben erhalten. Offline-Neustart in Chromium bestanden |
| Private Altdaten | Lokales Exportwerkzeug mit dem Archiv 2.0.2 ausgeführt. 20 native Datenquellen, 37 Ligen, 670 Vereine und 18.396 eindeutige Spieler ausgegeben. Privates Ergebnis lokal testweise erneut importiert |
| Öffentliche ZIP-Ausgabe | 77 Dateien. JavaScript-Syntax, Cache-Manifest, CRC und Übereinstimmung mit den Spielressourcen geprüft. Keine originalen Medien- oder realen Datenpakete in der Ausgabe |

Bei der Linux-WebKit-Offlineemulation lieferte die Navigation einen internen Browserfehler. Der Online-Neustart mit allen lokalen Paketen funktionierte. Ein physisches iPhone stand für Safari, Homescreen-Installation und das native Teilen-Menü nicht zur Verfügung. Die privaten Originalaufnahmen und ihre konkreten Verzeichniszuordnungen waren nicht verfügbar. Langzeitsimulationen und eine vollständige Balanceregression wurden nicht ausgeführt.

- [Chromium-Pakete](packages-chromium.json) und [WebKit-Pakete](packages-webkit.json)
- [Chromium-Audio](audio-chromium.json) und [WebKit-Audio](audio-webkit.json)
- [Fiktiver Spieltag](fictional-match.json) und [Migration](migration.json)
- [Dateiliste und Prüfsumme](package.json)
- [Paketformat und JSON-Schemas](FORMAT.md), [Soundzuordnungen](SOUND.md), [Migrationsbericht](MIGRATION.md) und [Changelog](CHANGELOG.md)
