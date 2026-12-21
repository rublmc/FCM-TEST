# Fortschritt 3.5.0 TEST

Ausgangspunkt ist FCM-TEST `dev/v3.4.0`, Commit `e470875a29f5db9fbb30891c1607bda6fd3b03e3`. Vorgänger-IDs stehen in der Versionshistorie. Der neue Kandidat nutzt `fcm27-test-3500`.

## A – Formationseditor

Der bisherige verschachtelte Editor ließ die native Pointer-Standardaktion zu, las beim Loslassen das möglicherweise verschobene Spielfeld erneut und aktualisierte weder Symbol noch Rolle während des Ziehens. Der große Dialog bindet die Geste an das ausgewählte Element, hält die Spielfeldgeometrie stabil und zeigt die bestehende Rolle aus 2.3.3 unmittelbar. Der Entwurf bleibt lokal, bis er bestätigt wird. Der vorhandene Torwart und die ursprünglichen Feldgrenzen bleiben erhalten. Die ursprüngliche Implementierung speichert eine eigene Formation und besitzt keinen separaten Löschvorgang.

Dateien: `formation-editor.js`, `team-actions.js`, `team.js`, `design.css`, `team-bridge.js`. Testergebnisse unter `editor.txt`.

Nächster Schritt: Die ursprüngliche Stadionprojektion im neuen Dialog anbinden. Physisches iPhone steht für die persönliche Prüfung aus.

## B – Stadionansicht

Die Canvas-Projektion aus 2.3.3 wird mit dem tatsächlichen Verein und Bauzustand aufgebaut. Drehung per Pointer, Tasten und zuschaltbarer Automatik, Dachvorschau und Stopp beim Schließen sind verfügbar. Die Zentrale bleibt bei ihrer vorhandenen Darstellung. Browsernachweise unter `stadion.txt` und `screens/`. Nächster Schritt: Tabellen und Nationalitätsanzeige.

## C – Nationalitäten und Tabellen

Nationalitätsanzeige liest das gespeicherte Länderfeld und nutzt die originalen Flaggen einschließlich der britischen Fußballverbände. Fehlende Codes erhalten einen neutralen Platzhalter. Allgemeine Datentabellen wechseln abhängig von der Kachelbreite in beschriftete Zeilendatensätze. Die Tabelle der Zentrale bleibt kompakt; Torverhältnis ist in der vollständigen Tabelle sichtbar. Tests: `phase-a-*.json` und `club-*.json`. Nächster Schritt: Originalsound 242 testen und Schleifeninstanzen wiederverwenden.

## D – Sound 242

Commit `a47125b`. Die Original-MP3 wurde unverändert lokal getestet. Chromium und WebKit haben jeweils zwei Überblendungen mit 2 wiederverwendeten Playern und 0 aktiven Playern nach Stopp gemessen. Siehe `SOUND.md`. Offener externer Prüfschritt: persönlicher Hörtest auf dem iPhone.

## E – Restintegration

Nationaltrainerangebote, Nominierung, Nationalkader, Nationaltaktik, Rücktritt, Trainervertragsgespräche, Präsidium und Kabinenentscheidungen verwenden Funktionen aus 2.3.3. Einstellungen ergänzen die ursprünglichen Planungs-, Ticker- und Anzeigeoptionen. Die ursprünglichen Saison- und Wertungsregeln bleiben in der Extraktion erhalten. Weitere seltene Sonderdialoge und Einzelprüfungen stehen in der Funktionsmatrix.

## F – Performance

Die Vertrags- und Personalansichten lösen keine globale Transfermarktsuche mehr aus. Die technische Messreihe steht in `PERFORMANCE.md`; der tatsächliche Zugewinn ist auf die gemessene Projektion begrenzt. Nächster Schritt: Langzeit-, Browser-, Auslieferungs- und Offline-Nachweise vervollständigen.

## G – Qualitätssicherung und Sicherung

- Fünf Spielzeiten bis zum Start 2031/32 mit 236 eigenen Begegnungen, Saisonwechseln und wiederholtem Laden abgeschlossen. [Nachweis](LANGZEIT.md)
- Seed-Vergleich mit dem ursprünglichen Spielkern in Chromium und WebKit, Kapitel 4 Vorbereitungswochen plus Match und Buchungen.
- Nach Browserbefund korrigierte die Kachelüberschrift ihre intrinsische Mindestbreite. Die erneute Breitenmatrix meldet 0 Überläufe und 0 JavaScript-Fehler in beiden Browsern.
- Importkopien aus fünf Vorgängerversionen geprüft. Erhalt offener Nationaltrainerposten bei der Spielstandaktivierung korrigiert.
- Versionierter Kandidat, Prüfsumme, Browser-Screenshots und Wiederherstellung aus dem separat entpackten ZIP geprüft.

Betroffene Produktionsdateien: `design.css`, `kernel.js`, `sw.js`, `README.md`, `ZUORDNUNG.md`. Offene Sonderfunktionen und noch nicht geprüfte Fälle stehen in der Funktionsmatrix und dem Prüfbericht. Der Hash des abschließenden G-Commits ist über die Git-Historie dieses Dokuments abrufbar. Die Paketstände davor sind A `35744c2`, B `d05825d`, C `8313b53`, D `a47125b`, E `6372995` und F `89efae4`.
