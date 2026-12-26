# Technische Zwischenprüfung 4.1.0

## Geprüft

- Ausgangsbranch `dev/v4.0.2`, Auftragscommit `5b3b38225765341f3e537a7c9a33cd77a1048e24` und unveränderter Kandidat bei `2abe28efb46f82c319c6484799e099337ff87d97`.
- `identity-packages.cjs` mit der lokal verfügbaren Datenbank 2026/27 in Chromium und WebKit. 670 native Vereine, 18.396 eindeutige Spieler-IDs und 211 Registervereine. Das zweite Anwenden der Migration änderte das Vereinsregister und den laufenden Pokalstand nicht. Eine tatsächliche Freundschaftsspiel-ID blieb bis zur Begegnung erhalten. Direkter Trainerwechsel zu ROW wurde abgelehnt.
- Kontrollierte neue Auslosung in beiden Browsern. Die drei UEFA-Wettbewerbe enthielten keine doppelten Teilnehmer. Ein doppelter Celtic-Eintrag erschien einmal. Der ägyptische und der absichtlich unbekannte Eintrag blieben außen vor. FC Vaduz spielte in der Schweizer Liga und fehlte im neu ausgelosten Schweizer Pokal. Die beiden Athletic-Club-Identitäten in Brasilien und Spanien blieben getrennt. Der historische Barcelona-Alias löste auf den spanischen DB-Verein auf.
- Die neutrale Grafikprüfung nutzt ein lokales Testpaket, ein neutrales Soundpaket und die lokal verfügbare Datenbank. Fehlersimulation und Reload prüfen einen atomaren Austausch. Die ausgelieferte Version enthält keine privaten Testdateien.

- Lokaler Start und Offline-Wiederaufnahme bei gestopptem HTTP-Server in Chromium und WebKit, je 390 und 1440 px. Build- und Cache-Namensräume überprüft. [Ausgangsmessung](PERFORMANCE.md)

## Offen

Originalgrafik v1.4, vorheriges Paket v1.3.1 und aktuelles Backup 4.0.2 wurden angefordert. Die Zahlen des früheren privaten Audits sind in [QA Wappenpaket](QA_WAPPENPAKET_V1.3.md) festgehalten. Ein End-to-End-Nachweis mit genau diesen drei Originaleingaben steht aus. Vollständige Kader, Hintergrundsimulation, saisonale UEFA-Kontingente, Nationaleligibilität, Mehrsaisonprüfung und die technische Gesamtfreigabe sind offen. Die TEST-PWA wurde nicht veröffentlicht. Der Live-Stand wurde nicht berührt.

[Funktionsmatrix](FUNKTIONSMATRIX.md) · [Kaderstatus](KADERSTATUS.md) · [Übergabe](UEbergabe.md)
