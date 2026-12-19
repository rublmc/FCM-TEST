# Ergänzender Offline- und Audioformat-Test

Der Test beendet den HTTP-Dateiserver nach vollständigem Service-Worker-Precache. Danach lädt er die Karriere aus dem Offline-Cache und spielt zwei neutrale Testsignale aus IndexedDB. Das MP3 wurde mit FFmpeg aus dem synthetischen Test-WAV erzeugt.

Für eine lokale Wiederholung den Kandidaten als Ordner source bereitstellen, neutral-database.zip und neutral-graphics.zip aus fixtures/v2.2.0 sowie neutral-codecs.zip aus diesem Ordner in fixtures-neutral kopieren und webkit-offline.cjs über Playwright ausführen. FCM_BROWSER wählt chromium oder webkit. Für ein bereits installiertes Chromium kann CHROMIUM_PATH gesetzt werden.
