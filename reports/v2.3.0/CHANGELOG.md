# FC MANAGER 27 · v2.3.0

## Classic Redesign & PWA Fix

Ausgangsversion 2.2.1, Spielcode im Testzweig `dev/v2.3.0` von `rublmc/FCM-TEST`. Die Programmrevision `7b1a7e3` verwendet Asset-Version 66.2.

- Der Start zeigt den aktiven Spielstand mit Saison und Woche oder Spieltag wieder an. Die von drei Stellen aufgerufene Hilfsfunktion `describeSlotProgress` fehlte im Ausgangsstand. In der Spielstandliste wird der Text vor dem Einfügen in HTML maskiert.
- Start und Karriere melden fehlende Skripte und blockierte Speicherzugriffe mit einer Möglichkeit zum erneuten Start. Der Bereitschaftsstatus setzt die erfolgreiche Initialisierung voraus.
- Der Service Worker prüft die Integrität der Programmdateien. Ein vorgemerktes Update kann im freien Startmenü übernommen werden. In der Karriere muss die Speicherung vor dem Neustart bestätigt sein. Fremde Caches und Spielstände bleiben erhalten.
- Die Oberfläche verwendet ein lokales Stadionmotiv, lokale Schriften samt Lizenz, kontrastreiche Tabellen und rot markierte aktive Schaltflächen. Auf Smartphones gibt es sechs Hauptziele am unteren Bildschirmrand. Am PC steht die Navigation seitlich.
- Zentrale, Kader, Aufstellung, Trainingsplan, Transfers und Live-Spiel erhielten neue Anordnungen. Die übrigen Bereiche verwenden die gemeinsamen Komponenten. Kompaktansicht, bestehende Layouts, Vereinswappen, dynamische Trikots und die zehn Bankplätze bleiben erhalten.
- Kein neues Speicherformat, keine neuen Spieloptionen und keine Änderung der sportlichen Berechnungen. Im Archiv liegen ausschließlich neutrale Testmedien. Die privaten Pakete und Karrieren der Benutzer bleiben außerhalb des Archivs.

## Versionsfolge im Testzweig

| Stand | Inhalt |
| --- | --- |
| 6cc91a4 | geprüfte Basis aus v2.2.1 |
| f85df18 | PWA-Zwischenstand |
| ebb9b36 | gesicherter Classic-Arbeitsstand |
| 7b1a7e3 | korrigierter Start mit aktiver Karriere und Offline-Neustarttest |

Die persönliche Freigabe und der Test auf einem physischen iPhone stehen aus.
