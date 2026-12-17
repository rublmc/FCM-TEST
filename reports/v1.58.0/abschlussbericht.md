# Abschlussbericht · FC MANAGER 27 v1.58.0

**Version 1.58.0 „Mein Manager-Layout“** basiert auf dem veröffentlichten 1.57.1-Commit `dba0f513366d6afde36cebb582fef84bf0915df8`. Der Release-Kandidat und die Prüfdateien liegen auf dem separaten FCM-TEST-Branch `dev/v1.58.0`. Die Live-Version bleibt 1.57.1. Die Liste der geänderten Dateien und die Build-Anleitung stehen im [Entwicklungsbericht](../../roadmaps/v1.58.0.md).

[Persönliche Test-App öffnen](https://691630ca90d88191b94f261cf5bad4db--3000--preview.chatgpt.site/test-v158/start.html). Der gelbe Hinweis „TESTVERSION 1.58.0“ kennzeichnet den eigenen Spielstandspeicher. Die App hat unter diesem Pfad einen separaten Service Worker, Cache und IndexedDB-Namen.

## Bedienung und Abdeckung

„Layout bearbeiten“ öffnet die Layout-Steuerung. Elemente lassen sich am Griff verschieben, per Pfeil-Schaltfläche oder mit Pfeil hoch und runter am fokussierten Griff. „Speichern“ übernimmt die Reihenfolge. „Abbrechen“ und Escape stellen den Ausgangszustand wieder her. „Standardlayout“ bereitet die Vorgabe vor und wird mit „Speichern“ übernommen. Das Auf- und Zuklappen ist in der normalen Ansicht möglich und wird direkt auf dem Gerät gespeichert.

| Ansicht | Beispiele bearbeitbarer Blöcke |
| --- | --- |
| Manager-Büro | Kennzahlen, Ergebnisse, Termine und Vereinsinformationen |
| Taktik | Formation, Ausrichtung, Pressing, Spielphilosophie, Ansagen und Rollen, Vorlagen, Standards und Kapitän. Spielfeld, Ersatzbank und Tribüne bleiben gemeinsam. |
| Kader und Training | Sortierung, Kaderliste, Trainingssteuerung und Wochenplanung |
| Transfers und Nachwuchs | Suche und Ergebnisse, Transferliste, Leihen, vereinbarte Transfers, Talentsichtung, Jugendliga und Jugendkader |
| Finanzen und Stadion | Kennzahlen, Prognosen, Buchungen, Eintrittspreise, Kapazität und Ausbau |
| Vereinsverwaltung | Spieleinstellungen, App und Offline, Backup und Datenbank |
| Statistikzentrum | Gemeinsam verwendete Länder- und Ligaauswahl und Ergebnisbereich in Ewigen Tabellen, Saisonarchiv und Vereinsrekorden |
| Hauptmenü | Gruppenreihenfolge und Kachelreihenfolge. Das Gruppenfeld verschiebt eine Kachel zwischen Menügruppen. |

Unter Einstellungen → Mein Manager-Layout lässt sich die Darstellungsgröße setzen und eine einzelne Ansicht oder die Standardanordnung aller Ansichten wiederherstellen. Der Gesamtrücksatz umfasst das Menü und die Schnellzugriffe. Menü und Büro sind feste Ziele. Die Auswahl Normal oder Kompakt lässt sich unabhängig davon ändern. Die Blöcke werden bei einer späteren Erweiterung über stabile IDs bei den passenden Standardnachbarn eingefügt.

## Bestätigte Prüfungen

| Prüfung | Beobachtung | Nachweis |
| --- | --- | --- |
| Chromium 156 und Playwright-WebKit 26.0 (WPE/Linux) | Je 336 Geometrieprüfungen in zwölf Ansichten mit beiden Designs und Größen. Breiten 320, 375, 390, 430, 768, 844 im Querformat und 1440 CSS-Pixel. Keine gemessenen horizontalen Überstände in den abgefragten Blöcken oder Viewports. | [Chromium](layout-chromium.json), [WebKit](layout-webkit.json) |
| Personalisierung | Maus, Tastatur, alternatives Verschieben, Rand-Scrollen und Ablagehinweis in beiden Engines. Synthetische Touch-Gesten zusätzlich in Chromium. Speichern, Abbrechen, Zurücksetzen, Klappzustand nach Neuladen, Menüwechsel, Schnellnavigation nach Neuladen sowie ungültige und neue Layout-IDs geprüft. | [Chromium](layout-chromium.json), [WebKit](layout-webkit.json) |
| Taktik, Aufstellung und laufendes Spiel | Reale Aufstellung vor und nach Layout-Bearbeitung verglichen. Spieler per Tippgeste getauscht und zurückgetauscht. Ein zusätzlicher Chromium-Test bestätigte den nativen Zug zwischen Spielfeld und Bank sowie zwischen Tribüne und Bank nach gespeicherter Layout-Änderung. Formationseditor, Taktikvorlagen, Rollen, Nationalteam, Live-Spiel und Spielanalyse geprüft. Der bestehende Zusatztest erreichte ein Auswärtsspiel über 90 Minuten und ein Pokalspiel über 120 Minuten mit Elfmeterschießen. | [Taktik und Spielanalyse](tactics-match.json), [Spielregression](match-regression-chromium.json) |
| Darstellung | Dark-Auswahlreiter bei 390 CSS-Pixeln von 16 auf 14 px gemessen (−12,5 %). Der geprüfte Reiter blieb 49 CSS-Pixel hoch. Niedrigster gemessener Kontrast der analysierten Karten- und Tabellentexte lag bei 11,54:1 in Classic Retro und 14,24:1 in Modern Dark Clean. | [Schriftgrößen](pwa-chromium.json), [Kontrast](tactics-match.json) |
| Navigation und Spielwelt | Bestehende Navigation, Untermenüs, Transferfilter, Designwechsel und Zurück-Navigation nachgespielt. Vollständige Spielwelt mit 20 Original-Länderpaketen und 37 geladenen Ligen. | [Navigationsregression](baseline-navigation.json), [Paketprüfung](package.json) |
| Spielstände | Speichern, Laden, Backup-Export und -Import, ungültige Backups, unterbrochene Schreibtransaktionen und Rückfall auf den zuletzt gültigen Stand geprüft. | [Speicherregression](storage-chromium.json) |
| PWA-Update und Offline-Spiel | Chromium legte Spielstände in der veröffentlichten 1.57.1 an und aktualisierte über „App & Offline“. Der neue Worker aktivierte erst nach Schließen eines zweiten Tabs. Der aktive Spielstand war unmittelbar nach dem Update mit Ausnahme der Versionsmetadaten identisch. Der inaktive Spielstand blieb bytegleich. Offline-Start, Layout-Speicherung, Fortschritt um eine Vorbereitungswoche und erneutes Laden waren erfolgreich. Test-App und Datenbank wurden zusätzlich getrennt im selben Browserkontext geprüft. | [PWA-Bericht](pwa-chromium.json) |
| Audio | Alle neun MP3-Dateien und der Audiocode sind bytegleich zur Baseline. Offline-Lesen des Stadion-MP3 per HTTP Range und Offline-Dekodierung der vollständigen 60 Sekunden Stereoaufnahme bestätigt. | [PWA-Bericht](pwa-chromium.json), [Paketprüfung](package.json) |
| Release-Paket | Syntax aller Spiel-JavaScript-Dateien und der Regressionen geprüft. 96 SHA-256-Einträge des Service Workers geprüft. Alle 97 ZIP-Dateien per CRC und Bytevergleich verifiziert. Produktionsmanifest und PWA-Identität entsprechen 1.57.1. | [Paketprüfung](package.json) |

## GitHub Actions

Der Prüfworkflow lief für den GitHub-Stand `58f178632b8d9687497ae4712b84b04690fa10f3` auf Ubuntu 24.04 in Chromium und WebKit erfolgreich durch. Der erste Lauf auf dem Ubuntu-Standardrunner scheiterte beim Installieren der Browser. Die Korrektur betrifft die Runner-Version. [Bestätigter GitHub-Actions-Lauf](https://github.com/rublmc/FCM-TEST/actions/runs/50102854394).

## Ausstehende Geräteprüfungen

Ein physisches iPhone stand für die Prüfung nicht zur Verfügung. Ausstehend sind der Home-Bildschirm-Installationsablauf und ein Update in einer bereits installierten iOS-Web-App mit isoliertem Spielstand, Safe Areas und dynamische Browserleiste in beiden Ausrichtungen, Drag-and-drop mit dem Finger sowie die tatsächlich hörbare Wiedergabe von Stadion-Audio und Sprachansagen unter iOS. Der Offline-Update- und Wiederanlauftest lief in Chromium. WebKit deckte die Browser- und Layout-Matrix ab. Die Textereignisse des Stadionsprechers und die Sprachmodule wurden aus 1.57.1 übernommen.

## Dateien

- [FC_Manager_27_v1.58.0.zip](../../backups/FC_Manager_27_v1.58.0.zip) enthält 97 Spieldateien und umfasst 3.667.248 Bytes. SHA-256 `65e08ddbc4a7be3a2a0cfa5ba5f329f0e87a6a6640df13f0da55289e5b5e1e28`.
- [Browser-Screenshots](FC_Manager_27_v1.58.0_Browser-Screenshots.zip) umfasst 46 PNG-Aufnahmen vom laufenden Kandidaten. Enthalten sind Hauptmenü, Büro, Taktik, Finanzen, Einstellungen, Layout-Bearbeitung, Live-Ticker und Spielanalyse. SHA-256 `34b0ba0af10e30ac7cd5635fcbedfbedd4283b6d8fe5a6bbe5b8a9ea2771fcba`.
- Der Workflow `release-158.yml` wiederholt die Prüfungen im Test-Repository. Das Spiel-ZIP enthält ausschließlich die Offline-Spieldateien und den Service Worker.
