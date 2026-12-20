# Wiederholung im isolierten Testordner

Vorausgesetzt sind Node 24, Playwright 1.57 mit Chromium und WebKit, Python 3 sowie ESLint 9 und PostCSS 8 für die statische Prüfung. Die Bibliotheken sind Testwerkzeuge, die Spielversion lädt keine zusätzlichen Abhängigkeiten. Bei eigenem Chromium den Pfad über `CHROMIUM_PATH` setzen. Playwright und die Auditmodule müssen im Node-Suchpfad verfügbar sein.

In einem leeren Testordner mit dem Checkout des Testbranchs unter `repo` vorbereiten. Generierte Dateien bleiben dort vom Originalstand getrennt. Für `pack.py` am besten eine eigenständige Testkopie des Checkouts verwenden, da die Datei im Unterverzeichnis `repo/backups` neu geschrieben wird.

```bash
cp -R repo/tests/v2.3.3 tests
mkdir -p reports/v2.3.3 site
ln -s repo/candidates/v2.3.3-release source
ln -s repo/candidates/v2.3.2-release baseline
ln -s repo/candidates/v2.3.1-release legacy
ln -s repo/fixtures/v2.3.0 fixtures-neutral
ln -s ../source site/test-v2303
ln -s ../baseline site/test-v2302
python3 tests/make-invalid.py
python3 -m http.server 3000 --bind 127.0.0.1 --directory site
```

In einem zweiten Terminal aus dem gleichen Ordner ausführen. Für Portabweichungen `FCM_URL` und `FCM_BEFORE` auf die entsprechenden lokalen Pfade ohne abschließenden Schrägstrich setzen. Niemals eine produktive URL benutzen.

```bash
set -e
node tests/audit.cjs baseline
node tests/audit.cjs source
python3 tests/inventory.py
python3 tests/inventory.py final
python3 tests/pack.py
for browser in chromium webkit
do
  for suite in startup console smoke classic quick states redesign packages audio offline surfaces formations
  do
    FCM_CODECS=fixtures-neutral/neutral-codecs.zip FCM_BROWSER="$browser" node "tests/$suite.cjs"
  done
  FCM_BROWSER="$browser" FCM_RESTORED=restored node tests/restart.cjs
done
node tests/cache.cjs
LEGACY=1 node tests/migration.cjs
node tests/migration.cjs
node tests/simulation.cjs
node tests/measure.cjs
BEFORE=1 node tests/views.cjs
node tests/views.cjs
STADIUM=1 node tests/views.cjs
python3 tests/gallery.py
```

`views.cjs` steuert das laufende Spiel mit einer fiktiven Karriere. Für reine Nachmessung vorhandener Aufnahmen gibt es `MEASURE_ONLY=1`. Die Aufnahmen zeigen dynamische Testdaten und sind nicht als Pixel-Hash-Referenz gedacht. Der Modus `STADIUM=1` setzt eine vorhandene Galerie voraus. Der Vergleich der Spielberechnung überprüft mit Seed 220001 eine Ligasaison je Programmstand. Die Vorlagen für ungültige Pakete werden ausschließlich lokal erzeugt.
