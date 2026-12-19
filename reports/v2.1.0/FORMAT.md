# ZIP-Pakete · Schema 1

Jedes ZIP enthält `manifest.json` direkt im Wurzelverzeichnis. Die Dateinamen der ZIP-Dateien sind frei wählbar. Als Vorlage dienen die [neutralen Pakete](../../fixtures/v2.1.0/).

| Typ im Manifest | Einstiegspunkt | Nutzdaten |
| --- | --- | --- |
| `database` | `database.json` | `leagues` und `clubs` als Objekte nach ID, `players` als Liste. `referenceData` kann die bisherigen nationalen und vereinsbezogenen Zusatzdaten enthalten |
| `sound` | `soundmap.json` | Liste oder Objekt mit `sounds`. Medien in `audio/`, optionale Textzuordnungen in `original/` |
| `graphics` | `graphicsmap.json` | `clubs` und/oder `players` als ID-zu-Datei-Zuordnung unter `graphics/clubs/` bzw. `graphics/players/` |

[Manifest](schemas/manifest.schema.json) · [Datenbank](schemas/database.schema.json) · [Sound](schemas/soundmap.schema.json) · [Grafik](schemas/graphicsmap.schema.json)

`compatibleGameVersions` akzeptiert beispielsweise `["2.1.x"]`, `"2.1.0"`, `"^2.1.0"` oder `">=2.1.0 <3.0.0"`. Die Laufzeit prüft auch Beziehungen zwischen Feldern und Dateien. ZIPs unterstützen UTF-8-Dateinamen und die Methoden STORE und DEFLATE. Maximalgröße 192 MiB, entpackt zusammen 240 MiB, je Eintrag 40 MiB, je Grafik 2 MiB und maximal 4.000 Einträge. JPEG, PNG und WebP sowie WAV und MP3 werden akzeptiert. ZIP64, verschlüsselte Einträge, doppelte oder unsichere Pfade und Skripte werden abgelehnt. Bilder werden nur über lokale Blob-URLs geladen.

Datenbanken werden pro Paket-ID installiert und im Karrierestart ausgewählt. Sound und Grafik haben je ein aktives Paket und sind getrennt austauschbar. Der Export liefert die installierten ZIP-Bytes. Der Import ist eine eigene IndexedDB-Transaktion. Auswahl oder Entfernung einer Datenbank schreibt keine alten Karrieren um. Die Standardwelt bleibt im Karrierestart verfügbar.
