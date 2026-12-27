# ROW-Datenbankimport · 4.1.0 TEST · Build 4100

Das Datenbankpaket verwendet das bestehende ZIP-Format mit `manifest.json` und `database.json`. Das Manifest behält `schemaVersion: 1`, `packageType: "database"` und `entryPoint: "database.json"`. `compatibleGameVersions` muss 4.1.0 zulassen.

| JSON-Feld | Vertrag |
| --- | --- |
| `leagues`, `clubs`, `players` | Unveränderter nativer Bestand im bisherigen Format. Native Spieler referenzieren einen nativen Verein oder `free`. |
| `worldClubs` | Objekt mit genau den 211 kanonischen IDs aus `VEREINSLISTE.csv`. Pro Schlüssel stimmen `id`, `name`, `country`, `association`, `confederation`, `playable:false` und `simulationMode:"background"` mit dem öffentlichen Register überein. Kein `leagueId`. |
| `worldRosters` | Objekt mit demselben Schlüsselsatz. Je Verein ein Array mit 1–25 Spielern. Spieler referenzieren den Schlüssel direkt in `clubId`. |
| ROW-Spieler | Globale eindeutige String-ID `rowp_[a-z0-9_-]{1,60}`, `name`, `pos`, Stärke `rating` von 0 bis 10, nichtnegatives ganzzahliges Jahresgehalt `salary` und ganzzahliges Vertragsendjahr `contractUntil`. Region und Identität stammen ausschließlich aus dem Register. |
| Optionale Spielerdaten | `age` als Ganzzahl von 14–60, `pos2` mit bis zu zwei belegten Feldspielerpositionen, `nat` als Zweibuchstabencode im bestehenden Spielsystem. Ohne `pos2` werden keine Nebenpositionen aus dem Import abgeleitet. |
| `research.nationalTeam` | Optionales Objekt mit unabhängig belegter Berechtigung `code` und HTTPS-Quellenangabe `source`. `nat` allein genügt nicht. Der Import prüft die Struktur. Die fachliche Prüfung der Belege bleibt Teil der Datenbankabnahme. |

Beide ROW-Felder fehlen in bisherigen Paketen und müssen in erweiterten Paketen gemeinsam vorliegen. Sämtliche JSON- und ID-Prüfungen laufen vor der atomaren IndexedDB-Transaktion. Die Grafikzuordnung verwendet weiter die kanonische Vereins-ID. Die beiden neuen Paketfelder werden bei einer neuen Karriere auf das bestehende Vereinsregister und die gemeinsame, speicherbare Spielerliste abgebildet. Der Import eines Pakets ändert laufende Karrieren oder bestehende Auslosungen nicht.

Die Positionscodes lauten `TW IV LV RV DM ZM OM LM RM LA RA ST`. Andere Recherchefelder können im Paket erhalten werden. Der Spielstand übernimmt nur verwendete Laufzeitfelder.

## Saisonmodell

ROW-Verbände teilen sich kompakte, kalendergebundene Hintergrundtabellen. Ein nationaler Vergleich umfasst die registrierten Vereine des Verbands. Bei einem einzelnen registrierten Verein vertritt ein abstrakter Gegner das übrige Feld. Der Spielstand speichert Ergebnisse als Summen statt als vollständige Live-Spielberichte. Er übernimmt die vorhandenen Regeln für Alter, Entwicklung, Stellenbedarf und Vertragsende. Die Ligaphasen verwenden die vorhandenen Modellkontingente für ROW-Verbände ohne native Liga. Das Modell bildet weder sämtliche offiziellen UEFA-Qualifikationsrunden noch wechselnde offizielle Verbandskontingente ab. Bei Vaduz wird der Liechtensteiner Pokalweg als Ergebnis gegen ein abstraktes Teilnehmerfeld berechnet. Der Verein bleibt in der Schweizer Liga und außerhalb des Schweizer Pokals.
