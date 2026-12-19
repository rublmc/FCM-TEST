# Grafikpakete in FC MANAGER 27 v2.2.1

`schemaVersion: 1` bleibt gültig. Ein Grafikpaket enthält `manifest.json`, `graphicsmap.json` und die Dateien zu den angegebenen Zuordnungen. Alte Pakete mit `clubs` bleiben importierbar. Der Import akzeptiert auch die frühere optionale Gruppe `players` aus Kompatibilitätsgründen. Das Spiel rendert keine Spielerporträts.

```json
{
  "schemaVersion": 1,
  "packageType": "graphics",
  "packageId": "vereinsgrafiken",
  "name": "Meine Vereinsgrafiken",
  "version": "1.1.0",
  "compatibleGameVersions": ["2.2.x"],
  "entryPoint": "graphicsmap.json"
}
```

```json
{
  "clubs": {
    "fiction-bl1-1": "graphics/clubs/heim.png"
  },
  "stadiums": {
    "fiction-bl1-1": "graphics/stadiums/gemeinsam.webp",
    "fiction-bl1-2": "graphics/stadiums/gemeinsam.webp"
  },
  "clubColors": {
    "fiction-bl1-1": {
      "primary": "#C71932",
      "secondary": "#FFFFFF",
      "away": "#F4F6F8",
      "goalkeeper": "#F9CA48"
    }
  },
  "sources": {
    "graphics/stadiums/gemeinsam.webp": {
      "author": "Autorin oder Autor",
      "license": "Lizenzname",
      "url": "https://example.invalid/quellnachweis"
    }
  }
}
```

Die Zuordnungen verwenden dieselben Vereins-IDs wie der Spielstand. Eine einzelne Bilddatei darf mehreren Vereinen zugeordnet werden. Die Felder `stadiums`, `clubColors` und `sources` sind optional. Bei einem Farbeintrag ist `primary` erforderlich. Farben verwenden sechsstellige Hexwerte. Quellen sind optionale Metadaten und werden weder geladen noch ausgewertet.

Für Stadionbilder werden PNG, JPEG und WebP unterstützt. Empfohlen sind 960 × 540 Pixel und 60–150 KB. Die Obergrenzen sind 2 MiB pro Bild und 4096 Pixel pro Achse. Der Import prüft Pfade, unterstützte Formate, Bildabmessungen und Dekodierbarkeit. Bestehende ZIP- und JSON-Grenzen gelten ebenfalls.

Beim Ersetzen eines Grafikpakets bleiben bisher installierte Wappen erhalten, wenn die neue Datei für diese Vereins-IDs keinen Ersatz liefert. Ein Export der aktiven Grafikdaten enthält diese übernommenen Wappen. Stadion- und Farbangaben stammen aus dem neu installierten Paket. Die bestehende Migration separat gespeicherter Vereinswappen bleibt erhalten. Der Browser speichert alle importierten Daten lokal in IndexedDB. Zentrale, Stadionansicht und Spielvorbereitung verwenden das dem Austragungsort zugeordnete Foto oder die mitgelieferte neutrale Illustration.
