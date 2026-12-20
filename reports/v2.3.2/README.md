# FC MANAGER 27 · 2.3.2

**Testkandidat zur persönlichen Abnahme.** Der Branch `dev/v2.3.2` betrifft nur FCM-TEST. Der Programmstand liegt in [candidates/v2.3.2-release](../../candidates/v2.3.2-release). Es gab keine Live-Veröffentlichung.

- [Vollständiges Programmarchiv](../../backups/FC_Manager_27_v2.3.2.zip) und [SHA-256](../../backups/FC_Manager_27_v2.3.2.zip.sha256)
- [300 Vergleichsbilder](BILDER.md) und [Designprüfung](DESIGN.md)
- [Änderungen](CHANGELOG.md), [Testbericht](TESTS.md) und [Messwerte](MESSWERTE.md)
- [Bereinigung](CODE.md), [Inventar](INVENTAR.md), [Befunde](BEFUNDE.md) und [Dateidifferenz](dateien.tsv)
- [Reproduktionsanleitung](../../tests/v2.3.2/README.md)

## Herkunft und Sicherung

Alle 79 Programmdateien des Ausgangsstands im Testzweig stimmten beim Abgleich mit den Git-Blobs von `rublmc/FCM` bei `70f18da57db99e75f4091e74c2228fdd75cf9bf2` überein. Testbasis `babb8d195d14cf6f3e6242f08a7a6e51707bdeee`. Erster Umbau `4eb8b12`, technischer Zwischenstand `e1812e1`, abschließender Programm- und Archivcommit `eb9aa7c8fe1d248c6d986cd6f57041af71c4974c`. Maßgeblich ist das ZIP des letzten Programmcommits. Spätere Änderungen betreffen Testmaterial und Dokumentation.

SHA-256 des ZIP mit 77 Dateien und 1.622.087 Byte

`3755aa131f3d7cc02c60044ace25071523f81b66c21546e47fbec1b935f0844e`

## Abnahme auf einem iPhone

Die persönliche Cloud-Vorschau ist zeitlich an die Umgebung gebunden. Zur Wiederherstellung den Inhalt des ZIP unter eigenem HTTPS-Testursprung im Pfad `/test-v2302/` bereitstellen. Auf der Startseite muss TEST stehen. Die eigene IndexedDB heißt `fcm27-test-2302`. Für die Abnahme ausschließlich einen fiktiven Teststand verwenden.

1. In Safari `start.html` öffnen, ein neues Testspiel beginnen, speichern und offline vorbereiten.
2. Zum Home-Bildschirm hinzufügen. Nach vollständigem Schließen über das Symbol starten und die Version 2.3.2 prüfen.
3. Im Flugmodus erneut starten, Spielstand laden, einen Spieltag öffnen und Ticker, Taktik, Spielerwechsel, Sound und Halbzeit prüfen.
4. App in den Hintergrund schicken und zurückkehren. Speichern und erneut laden. Auf Textgröße, Ränder und Bedienbarkeit im Hochformat achten.

Hardwareprüfung und persönliche Designfreigabe sind offen. Die Browserläufe ersetzen diese Prüfung nicht. Der Transfermarktaufbau war im Kurztest langsamer.
