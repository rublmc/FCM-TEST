# Prüfplan vor dem Piloten
Referenz 98bb990, Kandidat unverändert aus fb7cb1e. Kontrollprobe ohne Befund erwartet. A Syntaxprüfung und gezielte feste Positionsfälle, B ESLint no-undef/no-unreachable zusätzlich und fast-check mit Seed 4504. Nur im Arbeitsspeicher je ein Fehler (unbekannter Name, unerreichbarer Rückgabewert, doppelter Positionsabzug bei einem nicht vom festen Fall erfassten Wert). Eine Methode besteht pro Fehler, wenn sie ihn auf der Kopie meldet und die Kontrolle akzeptiert. Drei warme Wiederholungen, Min/Median/Max. Kein Produktivitätsvergleich bei anderer Abdeckung. Nur bei zusätzlicher Erkennung beibehalten.

## Reproduktion für Dizzy Dot · 30.12.2026
A und B lesen denselben unveränderten Stand candidates/v4.5.3/kernel.js aus 98bb9908b029619c574d433a49492bb9dc0e4e7b. Plan in ae94af2, Ausführung und Nachweise in 70bc587. Keine Abhängigkeit im Spiel. Node 24.22.3, Linux, zwei CPU-Kerne, kein Browser im Pilot. Aus dem Projektstamm in einem isolierten temporären Verzeichnis ohne globale Installation ausführen.

```sh
R=reports/v4.5.4
tools=$(mktemp -d)
npm install --prefix "$tools" --registry=https://registry.npmjs.org --ignore-scripts --no-audit --no-fund --save-exact fast-check@5.0.1 eslint@10.17.0
export NODE_PATH="$tools/node_modules"
node "$R/pilot.cjs"
node "$R/static.cjs"
```

Offizielle Projekte [fast-check 5.0.1](https://github.com/dubzzz/fast-check) und [ESLint 10.17.0](https://github.com/eslint/eslint), beide MIT. npm nur zum Bezug, keine Hooks, keine Konten. Tests lesen lokale JS-Dateien und schreiben stdout, ohne externe Analyse. Installation gemeinsam 11,399 s, 79 Pakete. Keine genaue Erfassung der Entwicklungszeit oder des Verbrauchs, Credits und Tokens nicht messbar. Vergleich der Regelabdeckung, kein Geschwindigkeitsversprechen.

[pilot.cjs](pilot.cjs) baut die neutrale Probe aus Positionsgruppen, SECONDARY_POS_PENALTY, positionFitKind, applyPositionPenalty und prepSlotRating mit vereinfachtem playsPosition auf. SHA-256 501bddfc37836c6ffef77f319c64a901681ddab05a1d7d75fea99e4b16f9e4cc. Eine Aufwärmung und drei warme Wiederholungen, Min/Median/Max in ms, Rohwerte je Fehler in [pilot.json](pilot.json). Mutationen ausschließlich flüchtig. Seed 4504. Erwartet wird Übereinstimmung mit der KI-Rechnung ohne Skillbonus, auch beim Rückwechsel, mit unveränderlichen Eingabedaten.

|Probe|A bisher|B zusätzlich|Befund und Entscheidung|
|---|---|---|---|
|Kontrolle Syntax|vm.Script 0,004/0,004/0,010|ESLint 14,286/16,129/26,696|beide sauber|
|Unbekannter Name rUnknown|übersehen|no-undef|ESLint beibehalten|
|Rückgabe nach return|übersehen|no-unreachable|ESLint beibehalten|
|Kontrolle Position|5 feste Slots bei Stärke 7, 0,042/0,046/0,163|400 Kombinationen 4,188/7,654/18,102|beide sauber|
|Nebenabzug doppelt oberhalb 8|übersehen|Fall 97, Replay 96:3, minimiert 9 IV ST ST|fast-check bei Regeländerungen beibehalten|

Die Lint-Probe erkennt den syntaktisch korrekten Doppelabzug ebenfalls nicht. Tippfehler und toter Code wurden nicht als fachliche Eigenschaft geprüft. Keine echten neuen Spielfehler aus diesen Kontrollen. [static.cjs](static.cjs) prüft sieben tatsächlich berührte Module. Anfangs zwei Konfigurationsfehlalarme für die geprüfte Browser-API SpeechSynthesisUtterance und pako aus index.html, beide als Globals ergänzt. Keine pauschalen Fixes. Vollständige Positionskette separat in positions.cjs.

## Vorhandene und ausgelassene Werkzeuge
Versionen und Originalquellen der bestehenden Umgebung siehe [Werkzeugnachweis 4.5.1](../v4.5.1/ENTWICKLUNGSWERKZEUGE.md). Keine erneute Installation. Alle Browserläufe mit eigenen Kontexten und lokalen Daten, externe Veröffentlichungstests nur mit neutralen Daten.
- Ponytail c0184881, MIT, AGENTS.md beibehalten. Keine Ausgabe-Hooks.
- Playwright 1.57.0 Apache 2.0 mit Chromium 156.0.8078.79 und WebKit Revision 2227 beibehalten. DOM, IDB, Cache und echte Rendergeometrie statt reiner Syntaxprüfung. Eigene Browserprozesse, Testbefehle in TESTBERICHT.
- CDP über Chromium bei Bedarf für Garbage Collection und Heap in bench.cjs. Lighthouse 13.9.1 Apache 2.0 bei Bedarf lokal, kein externer Dienst. Resolver auf Loopback, Sync und Hintergrundnetz aus. Keine Aussage über Akkulaufzeit.
- Gitleaks 8.30.1 MIT beibehalten, ausschließlich redigierter lokaler Scan. Keine Garantie für manuell falsch abgelegte private Medien, daher zusätzlicher Archivvergleich.
- [Ajv](https://github.com/ajv-validator/ajv) MIT überspringen. Kein Schemawechsel, reale Export-/Importkontrolle prüft auch Werte und Paketbestand. Ein zweites Teilschema würde die Wiederherstellung nicht prüfen.
- [FFprobe](https://ffmpeg.org/ffprobe.html) überspringen. Keine Audioänderung und keine offene Codecdiagnose in diesem Auftrag. Der frühere WebKit-WAV-Fall bleibt offen.
- [axe-core](https://github.com/dequelabs/axe-core) MPL 2.0 überspringen. Lighthouse-Snapshots und gezielte Dialogtests, keine zweite parallele Prüfumgebung. Keine vollständige Barrierefreiheitszertifizierung.
- SkillSpector überspringen. Kein fremder Skill integriert. Für ausgelassene Kandidaten keine Installation, Versionsfestlegung, Ausführung oder A/B-Zeiten.
