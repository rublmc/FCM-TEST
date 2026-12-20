# Testergebnisse 2.3.2

Die Testläufe verwendeten isolierte Browserkontexte, neutrale Testpakete und fiktive Karrieren. Die Ergebnisse beziehen sich auf die dokumentierten Fälle. Das Archiv mit dem letzten Stadionfix wurde neu erzeugt und entpackt. Nach dem letzten Darstellungsfix liefen insbesondere Konsolenprüfung, Messreihe, Bildgeometrie, Cache, Migration und Offline-Neustarts erneut. Vorher abgeschlossene Teilsuiten wurden bei unverändertem Funktionscode wiederverwendet.

| Prüfung | Beobachtung |
|---|---|
| Syntax und Ressourcen | 61 JS-Dateien einschließlich Worker und ZIP-Bibliothek mit `node --check`. Referenzen aus beiden HTML-Einstiegen, Manifest-Icons, SVG-Symbole sowie alle 76 Einträge des Worker-Verzeichnisses kontrolliert. |
| Browser | Chromium und WebKit, helle und dunkle Darstellung. 32 Ziele × 11 Größen × 2 Modi ergeben 704 Oberflächenprüfungen je Engine. Die separate Konsolenrunde über 39 Zielkennungen in beiden Modi fand keine JS- oder Konsolenfehler. |
| Geometrie | 156 zusätzliche Kombinationen je Browser einschließlich Querformat. Keine Treffer für die geprüften Navigations-, Breiten-, Zuschnitt- und Aufstellungsfehler. 300 Vergleichsbilder, 300 Messungen ohne erkannten Überstand im Prüfumfang. |
| Aufstellung | Touch und Maus, Trikots, Torwart, Bank und Gruppierung. Je Browser 13 Formationen × 11 Größen × 3 Gruppen. 429 Prüfungen für Elf, zehn Bankplätze und Bedienelemente ohne Kollisionen. Zehnter Ersatzspieler per Touch eingewechselt. |
| Funktionen | Neue Karriere, Vereinsauswahl, Suche, Spielerprofil, Trainingsplanung, Vertrags- und Ablöseangebot, Antwort, Interview, Live-Spiel und Spieltagwechsel, Halbzeit und Spielberichte. Die Tests für die Quick Fixes prüfen außerdem die sieben Tonregler, Ballbesitz vor Anpfiff und Blitztabelle. |
| Spielmechanik | Ein gepaarter Ligadurchlauf in Chromium mit Seed 220001. Je 37 Ligen, 670 Vereine, 11.764 Spiele, 31.136 Tore, 2.894 Remis. Identische Trainingsausgabe sowie Ergebnis-, Entwicklungs- und Budgetdaten im Vergleich. Nach Saisonwechsel 16.417 Spieler. Keine doppelten IDs, ungültigen Referenzen oder ungültigen Budgets im Prüfpunkt. Die Beschleunigung ruft die vorhandene Ligaberechnung auf. Keine vollständige tägliche Simulation aller Zusatzwettbewerbe. |
| Pakete und Spielstände | Import fiktiver Vereine und Spieler sowie neutraler Grafik- und Klangpakete. Ablehnung fehlerhafter JSON-, Pfad-, ID-, Versions- und Dateifälle, Erhalt bei simuliertem Speichermangel. Genau ein JSON-Download und bytegleiche Wiederherstellung im Test. |
| Ton | Sound 242 und konfigurierter Ersatz, Auswahlwechsel, Zuordnungen, Übergang und Ende, Halbzeit, Überspringen, Stummschalten und blockiertes Audio. Offline mit neutralen MP3- und WAV-Dateien. |
| Aktualisierung | Chromium übernahm getrennte Testkarrieren aus 2.3.0 und 2.3.1. Aktive Karrieredaten im normalisierten Vergleich gleich. Inaktiver Spielstand bytegleich. Layout, Aufstellung, Bank, drei Paketarten und Altwappen geprüft. Beschädigter Cache repariert, fremder Cache erhalten. |
| Offline | Beide Engines öffneten das entpackte Spiel nach Abschalten des Testservers in je zwei neuen Tabs. Spielstand gespeichert und neu geladen. Erwartete Verbindungsfehler bei absichtlich ausgeschaltetem Server in WebKit. Keine ungefangenen JS-Ausnahmen im Neustarttest. |
| ZIP | [Dateiliste und Prüfergebnis](zip.json). CRC, Einzelhashes, Vollständigkeit und bytegleiche Extraktion bestanden. Kein Testmaterial im ZIP. |

Getestete Breiten in CSS-Pixeln waren 320, 375, 390, 393, 402, 430, 768, 1024, 1280, 1366 und 1920. Browserergebnisse stehen in den JSON-Dateien mit den Endungen `-chromium` und `-webkit`, zusätzlich in [simulation.json](simulation.json), [migration.json](migration.json), [migration-2300.json](migration-2300.json), [cache.json](cache.json) und [performance.json](performance.json).

## Zwischenfehler

Der erste Cache-Test verlor beim Wechsel des Controllers den Seitenkontext. Die automatische Aktivierung verlangt nun einen bereits aktiven Worker. Fehlerhafte Erstinstallation und fehlende Startdatei wurden außerdem mit dem Wiederholen-Dialog getestet. Bei der Zeitmessung wartete eine Runde vergeblich auf die Worker-Kontrolle nach dem Seitenwechsel. Der wiederholte Vergleich wartet bei beiden Versionen bereits nach der Startmessung auf den Controller.

Das Entfernen einer modulübergreifend benötigten Textkonstante löste einen Fehler im Spiel aus. Nach Wiederherstellung bestanden Spielablauf und Vergleich. Fehlende Abstände bei Formationen und der 3D-Dialog sind im [Designbericht](DESIGN.md) beschrieben. Beim WebKit-Touchtest war bereits ein Wechsel verbucht. Die Prüfung kontrolliert nun genau einen zusätzlichen Wechsel, die Identität des eingewechselten Spielers und sein Entfernen von der Bank. Der Abschlusslauf ging in Chromium von 0 auf 1 und in WebKit von 1 auf 2.

## Offen

Kein physisches iPhone, keine reale Homescreen-Installation, keine Prüfung mit privaten Originalpaketen oder persönlichen Spielständen. Der Standalone-Modus wurde simuliert. Keine Garantie für beliebige Sonderereignisse, externe Daten, abweichende Bedienungshilfen oder jahrelange Karrieren. Keine lückenlose Kontrastmessung aller möglichen Farbkombinationen. [Leistungsvergleich](MESSWERTE.md) mit langsamerem Transfermarkt. Die persönliche Freigabe steht aus.
