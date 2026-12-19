# Wiederherstellung von v2.3.0

Die Programmdateien befinden sich im ZIP auf oberster Ebene. `qa/` enthält die Tests, die Prüfkonfiguration, neutrale Testpakete und die unveränderte Vergleichsversion 2.2.1. Die Web-App lädt keine dieser Prüfdateien.

1. Prüfsumme mit der beim Backup gespeicherten SHA-256-Datei vergleichen. Das ZIP in ein neues leeres Verzeichnis `test-v2300/` entpacken. Keine bestehende Installation überschreiben.
2. Im Elternordner z. B. `python3 -m http.server 8765 --bind 127.0.0.1` ausführen. Für die eigene lokale Prüfung `http://127.0.0.1:8765/test-v2300/start.html` öffnen. Der Testpfad aktiviert die getrennte Datenbank `fcm27-test-2300`. Auf anderen Geräten ist für den Service Worker HTTPS erforderlich.
3. Auf den Hinweis TEST und die Version 2.3.0 achten. Für den Offline-Test auf den vollständigen Status unter App & Offline warten. Das Öffnen über `file://` unterstützt den Service Worker nicht.
4. Eine neue Testkarriere anlegen und über die Startseite fortsetzen. Die ZIP-Datei enthält keine persönlichen Spielstände. Deren Wiederherstellung erfolgt über ein separat exportiertes Backup im JSON-Format.

## Browserprüfung aus dem Archiv

Aus einem neuen Arbeitsverzeichnis mit dem entpackten Ordner `test-v2300` sind die folgenden Schritte möglich. Node.js, Python 3, Playwright 1.57.0 sowie die Browser Chromium und WebKit werden für diese Prüfungen benötigt. Die Anwendung selbst hat keine solche Anforderung.

```sh
mkdir -p source baseline reports/v2.3.0
cp -R test-v2300/qa/tests test-v2300/qa/fixtures-neutral .
unzip -q test-v2300/qa/baseline-v2.2.1.zip -d baseline
unzip -q FC_Manager_27_v2.3.0.zip -d source -x 'qa/*' CHANGELOG.md RESTORE.md
python3 tests/make-invalid.py
node tests/restart.cjs
FCM_BROWSER=webkit node tests/restart.cjs
node tests/cache.cjs
node tests/migration.cjs
FCM_COLD=1 node tests/migration.cjs
```

Die Tests mit eigenem Server verwenden flüchtige lokale Ports. Weitere Aufrufe und die Verzeichnisstruktur des Entwicklungsrepositorys stehen in `qa/release-230.yml`. Für die Verifikation des Repository-Backups vergleicht `package.py` die extrahierten Dateien mit den Originaldateien in FCM-TEST.
