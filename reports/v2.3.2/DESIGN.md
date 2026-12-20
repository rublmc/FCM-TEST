# Visuelle Prüfung

[75 Vergleichspaare auf dem Smartphone und 75 auf dem PC](BILDER.md) aus zwei laufenden Testversionen. Mobil liegt die Hauptnavigation am unteren Rand, auf dem Desktop links. Der Kopf kombiniert Sporttypografie, Vereinswappen, Bereich und Stadionmotiv. Die übernommenen Schriften und das lokale Stadionmotiv bleiben offline verfügbar. Dunkle Flächen, rote Aktionszustände und grüne Werte prägen die Standardansicht. Der helle Modus verwendet dieselbe Struktur.

| Bereich | Geprüfte Elemente |
|---|---|
| Start und Verwaltung | Start, Datenwahl, Import, Länder, Vereinswahl, Spielstände, Einstellungen, Sound und Offline-Dialog |
| Zentrale und Kommunikation | Vereinskopf, nächste Begegnung, Tabellenstand, Aufgaben, Kalender, Postfach, Vereinsleben und Interview |
| Team | Kader, Suche und Spielerprofil, Trikots, Formation, Ersatzbank, Tribüne, Kapitän, Standards und Layoutbearbeitung |
| Training und Markt | Trainingsplan, Werte, Einheiten, Filter, Scouting, Leihen, Verträge und Verhandlungen |
| Wettbewerb | Ligatabelle, Spielplan, Pokale, Nationalmannschaft, Statistiken und klassische Spielberichte |
| Live | Vorbesprechung, kompakter Spielstand, Pause und Tempo, Druck, Tore, Ticker, Vergleichsbalken, Aufstellungen, Gegner, Noten, Wechsel, Halbzeit, Konferenz, Blitztabelle und Abpfiff |
| Verein | Finanzen, Mitarbeiter, Sponsoren, Nachwuchs, Stadion mit 3D-Dialog, Historie, Trainerlaufbahn, Angebote und Titel |

## Feststellungen und Nachprüfung

- Die alte Live-Bank zwang Wörter teilweise in einzelne Zeichen. Die neuen Zeilen zeigen Trikot und Spielerinformationen gemeinsam. Bei ausgewähltem Spieler bleibt die gesamte Wechselzeile antippbar.
- Die obere Steuerung steht direkt unter der Ergebniskarte. Der Ticker hat einen eigenen Scrollbereich, die Formationsansicht ein getrenntes Register. Die Ansicht zeigt keine xG-Daten.
- Bei 5‑3‑2 und 5‑4‑1 überschnitten sich Kacheln. Bei geringer Breite waren in WebKit auch andere Formationen betroffen. Die Feldhöhe, die Beschriftung und die Kartenbreite wurden angepasst. Die Positionskoordinaten der Engine blieben unverändert. Der Abschlusstest fand keine überlappenden Rechtecke in den 13 festen Formationen.
- Der 3D-Dialog war während des Einblendens zunächst durchsichtig. Die Animation entfiel und der Hinweis verwendet die Kontrastfarbe des aktiven Modus. Die Aufnahmen zeigen das geöffnete Fenster.
- Bei der ersten isolierten Wiederholung der Stadionbilder wurde das Messprotokoll des Bildlaufs verkürzt. Die Testhilfe schreibt bei Einzelwiederholungen erst nach Zusammenführung. Für beide Versionen wurden alle 150 Rechteckprüfungen erneut durchgeführt.

Die Bilder dokumentieren die typische Darstellung. Die automatisierte Prüfung erkennt ausgewählte Überstände und Kollisionen. Verschiedene Systemschriftgrößen, eigene extreme Formationen, lange importierte Namen, seltene Fehlerdialoge und alle möglichen Kombinationen dynamischer Ereignisse sind nicht lückenlos visuell abgenommen. Einzelne textgebundene Statuszeichen und Landesflaggen bleiben erhalten. Keine Aussage über die Abnahme auf einem echten iPhone.
