# Spielstand- und Paketmigration · 4.0.0 TEST

## Export und Kopieimport

Aus dem eingefrorenen Live-Code a2deab0 mit Appversion 2.3.3 wurden synthetische Karrieren lokal erstellt und über den echten Export als JSON gesichert. Chromium und WebKit haben die Kopien in 4000 geladen. Im Quellprofil blieben die Spielstanddaten erhalten. Der gleiche Export-/Importweg wurde separat für die Referenz 2.3.3 und die TEST-Builds 3602/3603 in Chromium geprüft. Verglichen wurden Spieler, Vereins-/Ligadaten, Taktik, Spielplan, Training, Kapitän, Finanzen, Mitarbeiter, Nachrichten, Kalender und Nationalzustand, soweit im Quellformat vorhanden. Für ältere Daten ohne Jugendspielplan ist die Initialisierung eines leeren Plans zulässig.

Der neue TEST-Slot trägt die Herkunft „Importierte Kopie“. Der Originalslot bleibt im Quellprofil erhalten. Die Kopie wird separat im Testprofil geöffnet. Beschädigtes JSON wurde kontrolliert zurückgewiesen. Exportzeitpunkte sind pro Zielplatz im TEST-Index gespeichert und ändern keine Karrieredaten.

## Probe eines späteren Vor-Ort-Updates

Ein isolierter lokaler Browser lud den originalen Live-Code, erstellte einen Testspielstand und installierte neutrale Datenbank-, Grafik- und Soundpakete. Anschließend wurde die 4.0.0-App in derselben lokalen Origin ausschließlich für die Prüfung mit den künftigen Live-Speichernamen betrieben. Für das Speicherexperiment waren Service Worker deaktiviert. Der unveränderte gespeicherte Spielstand wurde vor dem Öffnen überprüft. Nach Wiederaufnahme wurden Spielerdaten, Spielplan, Verein, Saison, Aufstellung, Kader und vorhandene Verwaltungsdaten erneut verglichen. Alle drei gespeicherten ZIP-Pakete stimmten bytegenau. Chromium und WebKit bestanden die Probe.

Die öffentliche 4000-PWA benutzt ausschließlich die TEST-Speicher. Ein späteres echtes Live-Worker-Update und die physische iPhone-Wiederaufnahme sind getrennte Abnahmeschritte. Persönliche Speicher wurden nicht benutzt.

[Quell- und Zielvergleich Live in Chromium](tests/migration-live.log) · [WebKit](tests/migration-live-webkit.log) · [Paketprobe mit drei Archiven](tests/live-rehearsal-chromium.log) · [3603/4000-Speicher- und Workertrennung](tests/isolation.log)
