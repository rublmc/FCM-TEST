# Bereinigungsbericht

[Dateien einschließlich Ressourcen](INVENTAR.md) · [statischer Ausgangsbefund](baseline-audit.json) · [Folgeprüfung](source-audit.json) · [Zuordnung der JavaScript-Funde](BEFUNDE.md) · [CSS-Protokoll](css-cleanup.json)

| Umfang | 2.3.1 | 2.3.2 |
|---|---:|---:|
| Programmdateien einschließlich Lizenzen | 79 | 77 |
| Bytes unkomprimiert | 3.285.250 | 3.237.481 |
| CSS-Dateien | 3 | 1 |
| CSS in Byte | 161.632 | 143.674 |
| Erkannte benannte Funktionsdeklarationen in obersten JS-Dateien | 1.447 | 1.439 |
| Statische JS-Hinweise nach Vorfilterung | 96 | 80 |
| Deklarationen mit `!important` | 15 | 15 |

52 Dateipfade des Kandidaten sind hinzugekommen, geändert oder entfallen. Der Vorher-Nachher-Vergleich gilt für die Programmverzeichnisse. Screenshots, Berichte, Testhilfen und früher veröffentlichte Kandidaten sind nicht eingerechnet.

## A · Entfernt

| Fund | Prüfung und Ersatz | Regression |
|---|---|---|
| `crowd.js` und Skripteintrag | Ausschließlich Deklaration von `CrowdSynth`, keine Verbraucher oder eigenständige Initialisierung. Die tatsächlich eingesetzte Synthese befindet sich in `sound.js`. Sounddateien und Wiedergabesteuerung bleiben erhalten. | Audio, Klangpakete und Offline-Start |
| `setup.js`, `countDbCountries` und `countDbClubs` | Keine Aufrufe in Skripten oder Templates. Die Länderauswahl verwendet ihre eigenen Bestandsdaten. | Karriere erstellen und Datenimport |
| `natlive.js`, `natCtxActive` und `life.js`, `traitBadgeHtml` | Ausschließlich Definitionen. Nationalteam-Kontext, Trait-Auswertung und Spielerprofil bleiben erhalten. | Aufruf von Nationalteam und Profil. Keine vollständige Nationaltrainerkarriere getestet |
| Lokale ungenutzte Variablen in `academy.js`, `club.js`, `interview.js` und `liveticker_ui.js`, ungenutzte Konstante `MOT_FLOOR` | Keine Verbraucher, keine Zuweisung mit Aufruf einer Spielfunktion entfernt. Konstante Falschbedingungen in `sponsors.js` auf den wirksamen Ausdruck reduziert. | Jugend, Büro, Interview, Live-Tabelle, Sponsorenansicht und Saisonvergleich |
| Verwaiste CSS-Regeln | 11 Vorlagenkennungen ohne Nutzer. 131 protokollierte Selektorteile aus alten Themen, Menü, Analyse, Porträts, Dashboard, Live-Zuständen und überholter Anordnung. Dynamische Zustandsklassen wurden konservativ behandelt. | Bildschirmmatrix, Formular- und Touchtests |

## B · Zusammengeführt

- `geometry.css`, `components.css` und `next.css` entfallen nur im neuen Kandidaten. Geometrie, Zustandsklassen, responsive Regeln und lokale Schriften sind in `classic.css` zusammengeführt. Beide Einstiegspunkte und der Worker referenzieren denselben Stand. 56 Farbaliase wurden auf gemeinsame Variablen zurückgeführt. 356 belegte statische Vorlagenstile wurden in kombinierbare `data-ui`-Eigenschaften übersetzt. Das CSS-Protokoll enthält die exakte Zuordnung und 119 zusätzliche Bereinigungen an Kaskade und Menüregeln.
- `renderMenuView`, `MENU_LABELS` und `navigationLabel` entfielen. Der aktive Menüpfad nutzt Suche, Bereichsnavigation und Drawer. `buildBackupReminderHtml` und `bindBackupReminder` entfielen einschließlich der leeren Bindung. Der aktuelle Hinweis läuft über Aufgaben und den bestehenden JSON-Export. Navigation, Layout und Backup wurden erneut geprüft.
- 26 Symbole liegen in `symbols.svg`. Vorhandene Vereinszeichen, Trikots und Spielflags wurden nicht durch neue Bilddaten ersetzt.
- Für die Gegneraufstellung wird mit einem lokal begrenzten Index über die tatsächlich gesuchten IDs gearbeitet. Doppelte Treffer behalten den ersten Datensatz. Druckanzeige und Schaltflächen vermeiden unveränderte DOM-Zuweisungen. Es gibt keinen neuen dauerhaften Daten-Cache.

## C · Erforderliche Kompatibilität

Frühere interne Namen, gespeicherte Layout- und Modusschlüssel, alte Importversionen, IndexedDB und lokaler Rückfall bleiben erhalten. Ebenso bleiben Backup- und Dateiprüfungen, die lokalen Schriften, Pako mit Lizenz, Audiokanäle und importierte Medien erhalten. Die beiden Skriptkontexte von `ASSET_VERSION` sind getrennt. Das vorübergehend entfernte `MATCH_CHANCE_LABEL` erwies sich als erforderlich für den Ereignistext in `liveticker_engine.js`. `matchmetrics.js` ist bytegleich mit dem Ausgangsstand. Für die Spielberechnung wurden keine neuen Annahmen eingeführt.

## D · Bewusst zurückgestellt

Die statische Prüfung findet auch indirekte Verweise, Formeln, Diagnosehilfen und Sonderfälle nur teilweise. Finanzprüfung, Kaderdiagnose, Fanveranstaltungen, seltene Karrierepfade und alte Speicherhelfer bleiben bei unklarer Nutzung erhalten. Mehrfach vorkommende CSS-Texte in unterschiedlichen Medienbedingungen wurden nicht pauschal gestrichen. Die verbliebenen Prioritätsregeln betreffen unter anderem Sichtbarkeit, reduzierte Bewegung, Trainingsfelder und Detailzustände. Ereignis-, Timer-, Speicher- und DOM-Stellen wurden dateiweise gezählt. Die Analyse beweist weder die Abwesenheit sämtlicher Speicherlecks noch die Erreichbarkeit jedes Zweigs. Die Messwerte inklusive der langsameren Marktansicht sind in [MESSWERTE.md](MESSWERTE.md) erfasst.
