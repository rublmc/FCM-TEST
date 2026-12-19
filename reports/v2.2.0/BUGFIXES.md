# Bestätigte Fehler und Korrekturen

| Befund | Korrektur | Nachweis |
|---|---|---|
| Sticky-Spielstand überdeckt die Halbzeit beim Scrollen | Spielstandkarte im normalen Dokumentfluss, Steuerung direkt darunter | Responsive Live- und Halbzeitprüfungen |
| Zwei Startwege zur zweiten Halbzeit und unklarer Zustand während Audio | Kein Pauseknopf in der Halbzeit. Ein Startknopf ist bis zum Ende, Fehler oder Überspringen der gewählten Ansprache deaktiviert | Browser und neutrales WAV |
| Helle Schaltflächen mit textlich aus altem Farbsystem übernommenen Zuständen | Gemeinsame Farb-Tokens für Standard, Aktiv, Warnung und Gesperrt | Sichtprüfung und Kontrastmessung |
| Mobile Taktikkarten überlagern andere Karten durch geerbte Schriftgrößen | Karten und Positionszeilen nutzen eigene 12-Pixel-Grundgröße mit flexibler Textgeometrie und höherer Spielfläche | Browser-Screenshots bei schmaler Breite |
| Testbanner meldete 2.0.0 bei höherer Spielversion | Testbanner, Spiel-, Asset- und SW-Version konsistent auf 2.2.0 | Startseite und Paketprüfung |
| Alte Wappenverwaltung neben Grafikpaketen | Lokale verlustfreie ZIP-Migration mit Rückfall auf Altleser beim Fehler | 2.1.0-PWA-Migration aus gespeichertem PNG |
| Prioritätsmaximum schließt weitere passende Audioaufnahmen dauerhaft aus | Gewichtung, Ereignis-/Kontextbeutel und Schutz vor direkter Wiederholung | Drei Kandidaten mit unterschiedlichen Prioritäten in Chromium und WebKit |
| Markttext-Abfrage lief nach dem Verlassen weiter | Verzögerten Filter beim Modulwechsel abbrechen, Filterwerte zuvor sichern | Navigation und weiterverwendete Suche |
| 3D-Autoanimation lief in verborgenem Dokument weiter | RAF beim Verlassen, Schließen und bei Sichtbarkeitswechsel zuverlässig stoppen | Browsernavigation mit aktiviertem Drehen |
