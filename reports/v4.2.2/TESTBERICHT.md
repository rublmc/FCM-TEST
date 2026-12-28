# Prüfbericht · 4.2.2 TEST

Die gezielte Updateprobe `update.cjs` bestand in Chromium und WebKit mit 390 CSS-Pixeln. Sie nutzte einen lokalen HTTP-Server, den aus LIVE abgeleiteten 4.2.1-Startstand in einem isolierten TEST-Speicher und ein neutrales Folgeupdate am gleichen Pfad. Beim Anlegen des 4.2.1-Datenbestands wurde dessen Worker im Prüfserver unterdrückt. Das eigentliche Aktivierungs- und Neuladeprotokoll wurde anschließend mit dem Worker von 4.2.2 ausgeführt.

| Prüfung | Chromium und WebKit |
| --- | --- |
| 4.2.1-Bestand in 4.2.2 öffnen | Karriere und vier neutrale Pakettypen erhalten. Verglichen wurden fachliche Spielstandfelder, Paketmetadaten und gespeicherte Paketdaten beziehungsweise die vorhandenen Archivbytes. |
| Update suchen | Aktuellen Stand und bereitstehendes Update erkannt. |
| Offline-Dateien reparieren | Fehlende Datei erneut geladen und im aktiven Cache gefunden. |
| Beschädigte Update-Dateien | Der Worker mit abweichender Prüfsumme ließ sich nicht installieren. |
| Erzwungener Schreibfehler | Aktivierung blieb gesperrt. Erneuter Versuch war nach Behebung möglich. |
| Zweites Spielfenster | Aktivierung blieb gesperrt, bis das zweite Fenster geschlossen war. |
| Erfolgreiches Update | Neue Oberfläche per Versionsmerkmal bestätigt. Alter Cache desselben TEST-Pfads ersetzt, fremder Cache erhalten. Karriere und alle vier Pakete erneut gleich. |
| Offline-Neustart | Bei unterbrochenen HTTP-Antworten neu geöffnet und dieselbe Karriere fortgesetzt. |

Das TEST-ZIP wurde entpackt und jede Datei mit dem Kandidaten verglichen. CRC und SHA-256 stimmen. Keine privaten Datenpakete, Spielstände, Stadionbilder oder Sounds enthalten. Der Spielcode der Vereinsauswahl und die dazugehörigen Styles stammen aus dem Live-Stand 4.2.1. Die vollständige Vereinsauswahlprüfung wurde nicht wiederholt.

Physisches iPhone und Upgrade im tatsächlichen LIVE-Speicher waren kein Teil dieses TEST-Laufs. Die vier Pakettypen wurden mit neutralen Fixtures geprüft. Der öffentliche TEST-Pfad ist von LIVE und bestehenden TEST-Pfaden getrennt.

## Öffentliche Bereitstellung

Die öffentliche Startseite und alle 36 Kandidatendateien stimmen über HTTPS bytegenau mit `017228f4e59e353b9a2b2853ccdd546a223531ab` überein. Chromium bestätigte den isolierten Worker-Scope, die Anzeige „Offline verfügbar“ und die Updatesuche auf der öffentlichen Seite. Das heruntergeladene ZIP entspricht dem entpackten und geprüften Backup. Live-Commit `a52c67084654731f224a7f83a49802cdee633a00` und die öffentliche Live-Version 4.2.1 blieben unverändert. [TEST-PWA](https://rublmc.github.io/FCM-TEST/test-v4202/) · [Pages-Lauf](https://github.com/rublmc/FCM-TEST/actions/runs/52288897832)
