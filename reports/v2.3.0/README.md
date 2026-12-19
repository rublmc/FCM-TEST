# FC MANAGER 27 · Classic Redesign & PWA Fix

**Prüfstand 2.3.0 im Zweig `dev/v2.3.0` von FCM-TEST**  
Die persönliche Freigabe und der Test auf einem echten iPhone stehen aus. Das Produktiv-Repository und der Hauptzweig der bisherigen Testseite wurden nicht verändert.

[Geprüftes ZIP](https://raw.githubusercontent.com/rublmc/FCM-TEST/bf35a39c58093e56bf618ed8324ffcf44e8f7218/backups/FC_Manager_27_v2.3.0.zip) · [Wiederherstellung](RESTORE.md) · [Änderungen](CHANGELOG.md) · [Dateiliste](FILES.txt) · [Vorher und nachher](BILDER.md) · [Funktionsmatrix](MATRIX.md)

## Fortsetzung im erhaltenen Arbeitsordner

Die Ausgangsversion 2.2.1 entsprach bei der Bestandsaufnahme dem Stand `39ddfc53bf69140efa06facdb0482dda2729f907`. Der Testzweig ging von `6cc91a4` aus. Beim Wiederaufnehmen lag der PWA-Zwischenstand `f85df18` bereits auf GitHub. Die Classic-Dateien stimmten mit der lokalen Vorschau überein. Sie wurden vor den letzten Tests als `ebb9b36` gesichert. Die Arbeiten an der Spiellogik wurden nicht wieder aufgenommen.

- `7b1a7e3` enthält den reparierten Start und die endgültigen 79 Programmdateien unter [candidates/v2.3.0-release](../../candidates/v2.3.0-release/). 22 Dateien unterscheiden sich von v2.2.1, vier kamen hinzu. Keine Laufzeitdatei entfiel.
- `ac19b35` sichert das Archiv, Browseraufnahmen und Prüfprotokolle. `bf35a39` enthält den Prüfworkflow. [GitHub Actions](https://github.com/rublmc/FCM-TEST/actions/runs/50521418460) hat beide Jobs für Chromium und WebKit erfolgreich abgeschlossen. Beim Push wurden gezielt Start und Wiederherstellung geprüft. Die umfangreicheren, bereits lokal ausgeführten Prüfungen sind zusätzlich im Workflow hinterlegt.
- [Vorher](before.json) und [nachher](after.json) wurden 61 JavaScript-Dateien erfasst. Alle 1.441 statisch erkannten Funktionsnamen sind in ihren bisherigen Modulen vorhanden. 1.447 Namen im neuen Stand. Der Vergleich allein beweist keine vollständige Funktionsgleichheit.
- Die geschützte persönliche Cloud-Vorschau verwendet `/test-v2300/start.html`. Alle 79 HTTP-Antworten wurden lokal mit dem Git-Stand abgeglichen. Der Link steht im persönlichen Chat. Die frühere GitHub-Pages-Startseite liefert eine andere Version.

## Befund beim Wiederöffnen

Mit einer aktiven Karriere rief 2.2.1 beim Aufbau der Startseite `describeSlotProgress` auf. Die Funktion fehlte. Das ließ sich mit einer isolierten Testkarriere reproduzieren. Auch der wiedergefundene Classic-Stand scheiterte in Chromium und WebKit, bevor der Fortsetzen-Knopf erschien. Die frühere Formatierung wurde anhand der vorhandenen Slot-Metadaten wiederhergestellt. Eine Änderung am Speicherformat war nicht erforderlich.

Im [Update-Test](cold-update.json) trat der ursprüngliche Fehler mit einer echten 2.2.1-Testkarriere auf. Ein sofortiger Neustart nach dem Schließen konnte noch den alten Worker verwenden. Im erfolgreichen Durchlauf wurde die Versionsprüfung ausgelöst, das alte Fenster geschlossen und die tatsächliche Aktivierung des neuen Workers abgewartet. Das dauerte lokal 1.025 ms. Danach startete 2.3.0 mit zwei bytegleichen Speicherständen. Fortsetzen und erneutes Speichern gelangen. Dies ist keine Zeitgarantie für iOS.

[Weitere Start- und Cachebefunde](PWA.md) umfassen die blockierte Paketdatenbank, abgebrochene Skripte und die verzögerte Aktivierung. Diese Befunde erklären mögliche Ursachen. Die genaue Ursache auf dem gemeldeten iPhone wurde noch nicht am Gerät nachgewiesen.

## Abschlussprüfungen

| Prüfung | Beobachtung |
| --- | --- |
| [PWA-Update](migration.json) | Chromium übernahm 2.2.1 mit aktiver Karriere, identischer Aufstellung, zehn Bankplätzen, Kompaktlayout, drei neutralen Paketen und altem Wappen. Vergleich der aktiven Daten ohne Versions- und Datenbankkennung, Datenbank separat geprüft. Der inaktive Slot blieb bytegleich. Zweite Cache-Aktualisierung und Offline-Laden bestanden. |
| [Cache](cache.json) | Beschädigte Programmdatei repariert, Aktualisierung im unbenutzten Startmenü, fremder Cache und Testdaten erhalten. |
| [Chromium](startup-chromium.json) und [WebKit](startup-webkit.json) | Simulierter Standalone-Start mit blockierter Paketdatenbank und abgebrochenem Skript. Wiederholen und Touch-Bedienung erfolgreich. |
| [Wiederherstellung aus dem ZIP](restore-check.json) | Server nach vollständigem Laden abgeschaltet. Pro Browser zwei neue Tabs im gleichen Browserprofil, einmal Fortsetzen, einmal Laden über die Liste. Aufstellung, Verein, Budget, Slot und alle drei neutralen Pakete blieben erhalten. Taktik öffnen und speichern gelang jeweils. Keine JavaScript-Ausnahme. |
| [Archiv](package.json) | Syntaxprüfung für 61 JS-Dateien, 78 Hashes im Service Worker, vollständiges Entpacken, CRC und Bytevergleich aller 107 Dateien bestanden. Von GitHub zurückgeladen und nochmals verglichen. |

## Erhaltene Ergebnisse des Classic-Standes

Die folgenden Prüfungen wurden vor der letzten Korrektur der Startseite ausgeführt. Die betroffenen Start-, Speicher- und Updatewege wurden anschließend gezielt erneut geprüft.

- [Chromium](surfaces-chromium.json) und [WebKit](surfaces-webkit.json) prüften jeweils 32 Ziele in zwei Farbmodi und elf Größen. Alle 704 Aufrufe je Browser hatten Inhalt und keinen gemessenen Überstand von Seite oder Navigation. Hinzu kamen Live-Spiel, Halbzeit, 3D-Stadion und Untermenüs. [Geometrie Chromium](geometry-chromium.json) und [Geometrie WebKit](geometry-webkit.json) umfassen je 156 Stichproben einschließlich Querformat. Keine Treffer für die geprüften Kollisionen, Beschneidungen und zu kleinen Bedienelemente. Tabellen dürfen intern scrollen.
- [Ablauf Chromium](classic-chromium.json) und [Ablauf WebKit](classic-webkit.json) decken Vereinswahl, Touch-Navigation, Trainingsplanung, Vertragsgespräch, Transferangebot, Interview, Ligaspiel, Wechsel vom zehnten Bankplatz, Spieltagwechsel, Speichern und Laden ab. [Weitere Prüfungen](redesign-webkit.json) betrafen Maus und Touch auf dem Feld, Layout, Filter, Trikots, Grafikpakete, Halbzeit und JSON-Backup.
- [Pakete Chromium](packages-chromium.json) und [Pakete WebKit](packages-webkit.json) bestätigten den Erhalt bisheriger Daten bei sieben ungültigen Importen und simuliertem Speichermangel. Ein JSON-Download wurde bytegleich in einen zweiten Slot importiert. WebKits künstliche Netzabschaltung über `setOffline` scheiterte mit einem internen Browserfehler. Dieser Versuch bleibt als fehlgeschlagen dokumentiert. Die unabhängigen Tests mit wirklich abgeschaltetem HTTP-Server bestanden in beiden Browsern.
- [Audio Chromium](audio-chromium.json) und [Audio WebKit](audio-webkit.json) testeten mit neutralen Medien u. a. Sound 242, Auswahlregeln, Überspringen und Stummschalten. Offline endeten MP3 und WAV regulär. Private Originalpakete wurden nicht geprüft.
- [Saisonvergleich](simulation.json) mit Seed 220001 und gleicher Uhrzeit. Je Version ein beschleunigter Ligadurchlauf bis 2027/28, 37 Ligen, 670 Vereine, 11.764 Spiele, 31.136 Tore. Identische Prüfsummen aller Paarungen und Ergebnisse sowie der verglichenen Entwicklungswerte von 16.417 Spielern. Auch die Vereinsbudgets und die Trainingsstichprobe stimmten überein. Der Lauf simuliert keine vollständige manuelle Karriere mit täglichen Aktionen und deckt nicht jedes Sonderereignis ab.

## Messwerte

[Chromium-Messung](performance.json) mit drei lokalen Durchläufen je Version im iPhone-Viewport, Median in Millisekunden. Die Ansichtszeiten messen den synchronen Aufbau des DOM ohne Bildschirmzeichnung.

| Vorgang | 2.2.1 | 2.3.0 |
| --- | ---: | ---: |
| Start bis Neues Spiel | 384 | 271 |
| Vereinswahl bis aktive Karriere | 1.207 | 1.077 |
| Karriere neu laden | 1.040 | 1.079 |
| Kader | 13,9 | 13,5 |
| Aufstellung | 14,2 | 12,2 |
| Transfermarkt | 26,3 | 37,7 |
| Suche im Spielermarkt | 4,6 | 4,5 |

Der erneute Ladevorgang dauerte im Median 39 ms länger. Der Transfermarkt benötigte 11,4 ms mehr für den Aufbau, die Suche selbst blieb ähnlich. Die kleine Stichprobe erlaubt keine allgemeine Geschwindigkeitsaussage.

## Sicherung

`backups/FC_Manager_27_v2.3.0.zip` enthält 3.142.679 Bytes. SHA-256

```text
70e0e133216d33993a3d99fa61490a56df410e06e4cf3c3ae641bec89ff0e125
```

Die 79 Laufzeitdateien liegen auf der obersten Ebene einschließlich ihrer Ressourcenordner. Die Vergleichsbasis, Neutralsignale, Testskripte und Prüfkonfiguration liegen unter `qa/`. Changelog und Wiederherstellungshinweise sind enthalten. Keine persönlichen Karrieren, Originalaufnahmen oder privaten Grafikpakete.

## Pflichtprüfung auf dem iPhone

1. Persönlichen Testlink in Safari öffnen. TEST und 2.3.0 prüfen. Keine echten Karrieren importieren. Eine Testkarriere anlegen und unter App & Offline auf die bestätigte Offlinebereitschaft warten.
2. Den Testpfad über Teilen zum Home-Bildschirm hinzufügen. Das bestehende Live-Symbol unangetastet lassen. Falls Safari und die installierte Test-App über getrennten Speicher verfügen, eine Testkarriere in der Test-App anlegen. Einmal online öffnen und den Offline-Status dort bestätigen.
3. Verein, Budget, Spieltag und Bank notieren. App in den Hintergrund schicken, Bildschirm sperren und zurückkehren. Menü, Aufstellung, Verschieben, Dialoge und Sound bedienen. Auf Ränder, Tastatur und Home-Indikator achten.
4. App vollständig schließen, Flugmodus aktivieren und vom Testsymbol öffnen. Fortsetzen, speichern, erneut schließen und über Spielstände verwalten laden. Notierte Werte vergleichen. Anschließend wieder online gehen.
5. Der tatsächliche Wechsel von einer installierten 2.2.1 erfordert dieselbe Testadresse und denselben Scope. Zwei verschiedene Testpfade bilden diesen Wechsel nicht nach. Bei einem wartenden Update alle Fenster der alten Testversion schließen und die Aktivierung abwarten. Keine Neuinstallation oder Datenlöschung vornehmen.

**Abnahmeempfehlung**  
Der Stand eignet sich zur persönlichen Prüfung. Die echte iPhone-Installation, der Wechsel auf demselben iOS-Scope und die Designfreigabe durch Michi sind offen. Keine Freigabe für LIVE.
