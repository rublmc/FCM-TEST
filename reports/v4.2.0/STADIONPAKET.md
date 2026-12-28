# Stadionpaket · Format 1

Das Paket ist ein separates ZIP. Komprimierung mit Store oder Deflate. Die beiden JSON-Dateien liegen im ZIP-Wurzelverzeichnis. Die Bilder bleiben im Paket und werden beim Start nicht dekodiert.

```json
{
  "schemaVersion": 1,
  "packageType": "stadiums",
  "packageId": "fcm27-stadiums",
  "name": "FCM27 Stadionpaket – Bundesliga",
  "version": "1.0.0",
  "entryPoint": "stadiums.json",
  "compatibleGameVersions": ">=4.2.0 <5.0.0"
}
```

`name` ist optional. Das Original verwendet `["4.2.0"]`, was in 4.2.0 ebenfalls unterstützt wird. Für spätere Pakete empfiehlt sich der gezeigte kompatible Versionsbereich. Die Paketversion wird unabhängig von der Spielversion erhöht.

```json
{
  "stadiums": {
    "fcb": {
      "path": "stadiums/fcb.webp",
      "sha256": "<64 Hexzeichen des unveränderten WebP-Dateiinhalts>",
      "width": 744,
      "height": 317
    }
  }
}
```

Die Schlüssel sind die genauen stabilen Werte aus dem Vereinsregister der Datenbank. Die Struktur erlaubt weitere Vereine und Ligen. Eine unbekannte, syntaktisch zulässige ID wird gespeichert und in keiner Karriere ohne diese ID angezeigt. Vereins- und Stadionnamen sowie Namensrechte entscheiden nie über das Bild. Mehrere IDs dürfen denselben Pfad mit identischer Prüfsumme und identischen Maßen referenzieren.

## Grenzen und Speicherung

- Je Bild höchstens 4 MiB und 4096 × 4096 Pixel, zusammen höchstens 128 MiB an eindeutig referenzierten Bilddateien. Es gelten zusätzlich die allgemeinen ZIP-Grenzen des Importers.
- Nur tatsächlich dekodierbare WebP-Dateien unter `stadiums/`. Der Import prüft CRC, SHA-256 und Maße. Doppelte JSON-Schlüssel, doppelte IDs auch mit abweichender Großschreibung, nicht referenzierte Dateien und widersprüchliche Angaben zum selben Bild werden abgelehnt.
- Der Import dekodiert jede eindeutige Bilddatei einmal zur Prüfung. IndexedDB übernimmt das Original-ZIP und die Zuordnungen erst nach erfolgreicher Prüfung. Bei einem Fehler bleibt das bisherige Stadionpaket bestehen.
- Bei Navigation wird nur das Bild des aktuellen Vereins entpackt, sofern die Ansicht es darstellt. Seine Blob-URL wird wiederverwendet und beim Wechsel der Ansicht, des Bildes oder des Pakets freigegeben. Keine Bilddaten im JSON-Spielstand.

## Kumulative Pakete erstellen

1. Originaldateien und Arbeitsdateien außerhalb des Repositorys ablegen.
2. Vereins-IDs im primären Vereinsregister anhand `leagueId` auswählen. Die tatsächlichen IDs aus der Datenbank 2.0.3 verwenden. Groß- und Kleinschreibung beibehalten.
3. Bilder als WebP in `stadiums/` schreiben. Breite und Höhe aus der fertigen Datei auslesen. SHA-256 beispielsweise mit `sha256sum stadiums/datei.webp` bestimmen. Die Hashwerte nach jeder Bildänderung neu berechnen.
4. Vorhandene Zuordnungen der Vorgängerversion übernehmen, neue IDs ergänzen und bei gemeinsam genutzten Stadien denselben Pfad referenzieren. Unbenutzte Bilddateien aus dem Paket entfernen.
5. Die Paketversion im Manifest erhöhen. Mit `zip -r FCM27_Stadionpaket_v1.1.zip manifest.json stadiums.json stadiums` packen, mit `unzip -t` prüfen und in TEST importieren. Versions-, Datei- und Zuordnungsanzahl vergleichen und ein gemeinsames Stadion stichprobenartig in beiden Vereinen öffnen.
6. Das ZIP separat privat weitergeben. Der Import ersetzt das vorherige Stadionpaket vollständig.

| Paket | Neu | Kumulierte Zuordnungen |
| --- | --- | ---: |
| 1.0 | Bundesliga `bl1` | 18 |
| 1.1 | Premier League `en1` | 38 |
| 1.2 | La Liga `es1` | 58 |
| 1.3 | Serie A `it1` | 78 |
| 1.4 | Ligue 1 `fr1` | 96 |

Verbindlicher Grafikstil für künftige private Stadionpakete ist **Variante 2**. Die Bilder zeigen realistische KI-Interpretationen der Stadien mit Vereinsfarben, Abendstimmung und Flutlicht. Stadionnamen und Sponsorenlogos werden im Bild ausgespart. Die Anzeige des dynamischen Namens bleibt Aufgabe des Spiels.
