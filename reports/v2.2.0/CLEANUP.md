# Bereinigung

| Entfernt, ersetzt oder zusammengeführt | Abhängigkeiten geprüft | Ersatz |
|---|---|---|
| style.css, interface.css, clean.css, fresh.css, layout.css, matchreport.css, pwa.css | HTML-Einstiegspunkte und offline Manifest neu aufgebaut. Alte Theme-Selektoren, Layout-Geometrie, Hover-Zustände, Medienregeln, dynamische Selektoren und Statusgeometrie berücksichtigt | geometry.css, components.css und next.css |
| Eigenständiger Standards-Einstieg in der Hauptnavigation | Bestehende Anker und Sprungziele in Taktik überprüft. Alt-Schlüssel bleiben auflösbar | Standards im Taktikmodul |
| Mehrere primäre Ziele für Transfermarkt, Spielersuche und Scouting | Scout-Qualität, Auftrag, Wartezeit, Spielerberichte, Filter und Aktionen weiterverwendet | Spielersuche und Scouting als gemeinsamer Bereich |
| Doppelte klassische Live-Spielstatistik und Aufklappzustand | Geringere Zahl von Renderpfaden. Historische Spielberichte, Wettbewerbsstatistiken und Spielernoten erhalten | Statistik-Reiter im Live-Spiel |
| Eigene Wappen-JSON-Bedienelemente | Validierte 2.1-Wappen in separatem lokalen Grafikarchiv nachprüfbar. Fallback auf Altleser bei nicht sicherer Migration | Zentrale Grafikpaketverwaltung |
| Spielerporträt-Renderer der Profile | Paket-Dateien und stabile Spieler-IDs bleiben validierbar, installierbar und exportierbar | Spielerprofil ohne Foto |
| Doppelte Startaktion in der Halbzeit | Aufruf aus normaler Spielsteuerung im Halbzeit-Markup entfernt. Spieldaten und bestehender Motor bleiben erhalten | Genau eine Halbzeit-Startschaltfläche |

Laufzeitabhängigkeiten und Altversionen der Dokumentation wurden nicht allein aus Altersgründen gelöscht. Kein Versionssprung über 2.2.0 und keine Änderung der sportlichen Formeln. [Browsernachweis](TESTS.md)
