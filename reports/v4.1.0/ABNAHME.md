# Technische Zwischenprüfung 4.1.0

## Geprüft

- Ausgangsbranch `dev/v4.0.2`, Auftragscommit `5b3b38225765341f3e537a7c9a33cd77a1048e24` und unveränderter Kandidat bei `2abe28efb46f82c319c6484799e099337ff87d97`.
- `identity-packages.cjs` mit der lokal verfügbaren Datenbank 2026/27 in Chromium und WebKit. 670 native Vereine, 18.396 eindeutige Spieler-IDs und 211 Registervereine. Das zweite Anwenden der Migration änderte das Vereinsregister und den laufenden Pokalstand nicht. Eine tatsächliche Freundschaftsspiel-ID blieb bis zur Begegnung erhalten. Direkter Trainerwechsel zu ROW wurde abgelehnt.
- Kontrollierte neue Auslosung in beiden Browsern. Die drei UEFA-Wettbewerbe enthielten keine doppelten Teilnehmer. Ein doppelter Celtic-Eintrag erschien einmal. Der ägyptische und der absichtlich unbekannte Eintrag blieben außen vor. FC Vaduz spielte in der Schweizer Liga und fehlte im neu ausgelosten Schweizer Pokal. Die beiden Athletic-Club-Identitäten in Brasilien und Spanien blieben getrennt. Der historische Barcelona-Alias löste auf den spanischen DB-Verein auf.
- Die neutrale Grafikprüfung nutzt ein lokales Testpaket, ein neutrales Soundpaket und die lokal verfügbare Datenbank. Fehlersimulation und Reload prüfen einen atomaren Austausch. Die ausgelieferte Version enthält keine privaten Testdateien.

- Lokaler Start und Offline-Wiederaufnahme bei gestopptem HTTP-Server in Chromium und WebKit, je 390 und 1440 px. Build- und Cache-Namensräume überprüft. [Ausgangsmessung](PERFORMANCE.md)
- 4.0.2-Spielstand exportiert und als unabhängige Kopie in 4.1.0 zweimal geöffnet, in beiden Browsern. Der Vergleich umfasste Ligaspielplan, Pokalspielplan, Spieler-IDs, Vereinszugehörigkeit und Stärke. [Migrationsnachweis](MIGRATION.md)
- Bei zehn CSV-Pokalgegnern den erwarteten historischen Schlüssel separat nachgebildet. Zehn reale Identitäten waren auflösbar und zehn ausdrücklich generierte Gegenproben blieben neutral. Die CSV-Prüfung umfasst keine Originalbilddateien.
- Bestehenden Nationaltrainerpfad mit kontrolliertem Angebot erneut geprüft. Chromium und WebKit bestätigten Annahme, Aufstellung, tatsächliches Länderspiel, Rückkehr zum Vereinsjob und Wiederherstellung nach Reload. Neue Nationaleligibilität war kein Bestandteil dieses Tests.
- Chromium meldet für das lokale 4.1.0-Manifest im Installierbarkeitstest keine Fehler. Reale Geräteinstallation bleibt offen.
- Der bestehende Backup-Regressionslauf mit echtem Download, Abbruch, Bestätigung, Reload und erneut fünf Spielen bestand in Chromium 156 und WebKit 26.0. Das Verfahren ist in [Migrationsnachweis](MIGRATION.md) dokumentiert.

## Offen

Der Frischimport von Originalgrafik v1.4 mit dem bereitgestellten 4.0.2-Backup bestand in Chromium und WebKit einschließlich 39/39 ladbarer externer Wappen. Der Upgrade-Test mit dem fehlenden Originalarchiv v1.3.1 bleibt offen. [Originalprüfung](ORIGINALPRUEFUNG.md) Vollständige Kader, Hintergrundsimulation, saisonale UEFA-Kontingente, Nationaleligibilität, Mehrsaisonprüfung und die technische Gesamtfreigabe sind offen. Die TEST-PWA wurde nicht veröffentlicht. Der Live-Stand wurde nicht berührt.

[Funktionsmatrix](FUNKTIONSMATRIX.md) · [Kaderstatus](KADERSTATUS.md) · [Übergabe](UEbergabe.md)

## Ergänzung · erweiterter Datenbankimport

`row-game.cjs` bestand in Chromium und WebKit. Dieselben 211 Identitäten und 5.275 neutralen Spieler wurden importiert. 37 Ligen, 670 native Vereine und 18.396 native Spieler blieben im Paket erhalten. Je ein ROW-Gegner hatte elf verschiedene Starter und zehn weitere Bankspieler. Import mit doppelter ID scheiterte. Neuanlage, Reload und derselbe gespeicherte Kader funktionierten. Der Nationalitätstest unterschied einen separat belegten Testcode von einem unbelegten Spieler. Der Test mit dem endgültigen Datenbankpaket bleibt offen.

## Ergänzung · Hintergrundbetrieb, Transfer und Wettbewerb

Der neutrale Vierwochen-Test erreichte in Chromium und WebKit alle 211 ROW-Vereine und speicherte das Tabellenregister. Form, Verletzung, endliche Etats und Schutz gegen doppelten Kalender- sowie Finanzlauf sind geprüft. Kontrollierte Kaufabschlüsse bestätigen vier Wechselrichtungen und behalten nach Reload die Vereinszuordnung. Eine Leihe belastet den Käufer und schreibt dem Besitzer dieselbe Gebühr gut. Ihr Rückkehrpfad stellt den Stammverein wieder her.

Der kontrollierte Wettbewerbstest in WebKit bestätigt drei Gruppen mit je 36 eindeutigen Teilnehmern, ausschließlich UEFA-ROW-Vereine, den vorgegebenen Liechtensteiner Sieger im Conference-League-Pfad und einen internationalen Freundschaftsspielgegner mit derselben kanonischen ID bei Anzeige und Buchung.

Die Nominierungsprobe mit gleicher Fitness und Stärke beider Testspieler bestätigte in Chromium die Annahme eines vorhandenen Nationaltrainerangebots, die Nominierung des dokumentiert berechtigten ROW-Spielers und den Ausschluss des unbelegten Kontrollspielers. Bei Verletzung fehlte der berechtigte Spieler in der Auswahl. Vereinsjob und Nationalkader wurden gemeinsam wieder geladen. Die Prüfung eines tatsächlichen Länderspiels verwendet `row-national.cjs` und wird separat bewertet.

Die Breitenprüfungen in Chromium und WebKit umfassten je 19 Ansichten in acht Größen ohne horizontale Dokumentüberbreite. Ein weiterer Browserablauf prüfte den Offline-Neustart aus dem Service-Worker-Cache, ohne aus der Testumgebung heraus einen öffentlichen Pages-Stand zu veröffentlichen.

Die ROW-Jahresabrechnung verteilt das anteilige Leihgehalt zwischen Stamm- und Leihverein. Eine isolierte Prüfung des tatsächlichen Abrechnungspfads bestätigte eine 75/25-Aufteilung und dieselbe Bilanz nach einem zweiten Aufruf für dieselbe Saison. Die vorher begonnenen Langzeitläufe verwenden den jeweils beim Start geladenen Stand.

Der vollständige Chromium-Nationaltrainerpfad mit neutralem ROW-Kader bestätigte Angebotsannahme, Aufstellung, parallel bestehenden Vereinsjob, zwei Freundschaftsspielergebnisse und Wiederaufnahme nach Browserneustart. Die Pflichtentscheidung für die Nominierung enthielt den berechtigten Testspieler. Ein Turnierverlauf mit eigener Nationalmannschaft bleibt separat zu prüfen.

Die Offline-Probe mit einem ausschließlich im Testspeicher erzeugten neutralen Erweiterungspaket bestand in Chromium und WebKit. Nach ausgeschaltetem Server wurden derselbe Verein, das Paket und alle 5.407 Spieler wieder geladen. Die lokale Chromium-Prüfung meldete außerdem keine Installierbarkeits- oder Manifestfehler für Build 4100. Ein physisches iPhone wurde noch nicht geprüft.

## Persönliche Abnahme nach TEST-Bereitstellung

- In Safari auf dem iPhone die Kennung `TEST · 4.1.0` prüfen, zum Home-Bildschirm hinzufügen und die installierte Web-App erneut öffnen.
- Eine neue Testkarriere mit den eigenen separat importierten Paketen starten. Einen 4.0.2-Spielstand ausschließlich über eine exportierte Kopie prüfen und nach Neustart wieder öffnen.
- Nach Verfügbarkeit des Gesamtpakets je einen ROW-Gegner in Vorbereitung und Spiel prüfen. Wappen, Aufstellung, Bank und Torschützen mit dem erwarteten Kader abgleichen. Einen Kauf oder eine Leihe samt erneutem Speichern prüfen.
- Flugmodus und Wiederaufnahme in der installierten App sowie das Zusammenspiel der Originalsounds während einer Partie prüfen.

Die gesonderte Regression `node reports/v4.1.0/row-finance.cjs` bestätigt den gleichen gemeinsamen Lohnindex für beide Partner einer Leihe mit ROW-Beteiligung. Eine 75/25-Leihe und zwei grenzüberschreitende Wechselrichtungen ergeben zusammen genau die vereinbarten Gehaltsanteile. Die bestehende Verbuchung bei ausschließlich nativen Vereinen bleibt dieselbe. Das zusätzliche Prüfszenario verwendet `FCM_SEASONS=1` mit regulärem Saisonabschluss.

## Technischer Abschluss des neutralen Testkandidaten

- H · Chromium mit Seed 4003 und WebKit mit Seed 4004 bestätigten je fünf Spielzeiten bis 2031/32. Der zusätzliche Saisonwechsel nach der Gehaltskorrektur bestand. [Langzeitbericht](LANGZEIT.md)
- I/J · Je 152 Breiten- und Routenprüfungen, Offline-Wiederaufnahme bei gestopptem Server und lokale Chromium-Installierbarkeit bestanden. Mit dem echten Originaldatenpaket und dessen Performance bleibt L offen.
- Das Spielcode-Backup enthält 36 geprüfte Kandidatendateien ohne private Datenpakete. SHA-256 `56e8a5e3016ccc2974fbcab7231c1f8acc9b0ff03b359a98947aa851d17fe901`. Die separat entpackte Kopie öffnete in beiden Browsern eine Karriere mit 5.407 neutralen Spielern online und offline.

Der öffentliche Build 4100 ist erreichbar. Beide Browser haben auf GitHub Pages eine Testkarriere angelegt und dieselbe Karriere offline wieder geöffnet. Das Backup wurde öffentlich heruntergeladen und erneut auf identische Bytes und SHA-256 geprüft. [Auslieferungsnachweis und Download](AUSLIEFERUNG.md)
