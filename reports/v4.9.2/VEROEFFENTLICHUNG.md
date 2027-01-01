# TEST 4.9.2 · Build 4902

[Spiel](https://rublmc.github.io/FCM-TEST/test-v4902/) · [ZIP](https://raw.githubusercontent.com/rublmc/FCM-TEST/c103b107d6a1d8a156f8374f420ebb11e878822a/backups/FC_Manager_27_v4.9.2.zip) · [KI-Übergabe](../../FCM_KI_UEBERGABE.md) · [Pages-Lauf](https://github.com/rublmc/FCM-TEST/actions/runs/53217542199)

- Nur rublmc/FCM-TEST, Branch dev/v4.9.2. Spielcode 7a548fc4ba0ed7dbc6c1e53caf63bf7509d328dc. Archiv und Pages-Quelle c103b107d6a1d8a156f8374f420ebb11e878822a. Pages-Konfiguration auf main 57242440ac5e35db7648332f741dd281603e43e3.
- FC_Manager_27_v4.9.2.zip mit 4.625.003 Bytes, SHA-256 `21390ab49cf117e642a3e872adaaf4e4080230c671eb9349954b008cf203c95a`. Öffentlicher Download bytegleich. archive.py prüfte CRC, Dateiliste, Manifest, Worker-Hashes und 187 wiederhergestellte Dateien einschließlich identischer KI-Übergabe. Nur Programm und Übergabe, keine privaten Pakete oder Spielstände.
- Der erste Stand ed45c41 wurde während der zusätzlichen Wechselprüfung ausgeliefert. Sein kernel.js wich beim Vergleich mit der lokalen Korrektur ab. Maßgeblich ist ausschließlich c103b10. Gleiche Versionsnummer und gleicher Build. Wer bereits während der Bereitstellung geöffnet hat, prüft im Handbuch unter Trainerkarriere den Hinweis „Nach einem Abschluss im Dezember“. Fehlt er, in einem frischen Browserprofil testen. Keine Browserdaten löschen. Das reguläre Updateangebot erfordert eine höhere Version oder Revision.
- 4901 bleibt getrennt. JSON exportieren und im separaten TEST einlesen, benötigte Pakete lokal importieren. Auslieferungsstand und internationale Fachabnahme sind getrennt zu bewerten. [Grenzen](SAISONPROFILE.md).

## Persönliche iPhone-Abnahme

1. TEST zum Home-Bildschirm hinzufügen, Offline-Bereitschaft abwarten, im Flugmodus erneut starten.
2. Lange Namen, mehrere Positionen und Fitness in schmaler Hochformatansicht lesen. Ersatzbank und Tribüne tauschen.
3. Im Live-Spiel und der Halbzeit Fitness, Wechsel, Note, Kapitän, Scrollposition und Reaktion auf Berührung prüfen.
4. Eine Spielstandkopie laden, Handbuch und Postfach prüfen, nach Neustart Zuordnung und Speicherstand vergleichen.

## Öffentliche Nachprüfung

verify-pages.py bestätigte die Startseite und alle 186 Kandidatendateien über HTTPS. public.cjs mit Chromium und WebKit bestätigte Status 200, eigenen Scope /FCM-TEST/test-v4902/, Datenbanken fcm27-test-4902 und fcm27-test-4902-packages, Cachekennung b17b2e92e05f5c00. Neutraler Spielstand offline erneut geöffnet und in beiden Browsern 140 Bilder mit 2.997.216 Bytes offline dekodiert. Chromium meldete keine Installierbarkeitsfehler. In WebKit wurde für die Offline-Gegenprobe die Verbindung zur Testadresse gezielt unterbrochen. Keine physische iPhone-Prüfung. Keine LIVE-Arbeiten.

Die GitHub-Prüfung stoppte im ersten Durchlauf beim Abruf von 4.9.0 mit HTTP 503. Die danach übersprungenen Vergleiche wurden separat durchgeführt. Direkter HTTPS-Vergleich gegen die festgeschriebenen Quellen einschließlich 2bf4ebf für 4900 ergab bytegleiche Startseiten und 184 Dateien für 4900, 186 für 4901 und 186 für 4902. Nur der fehlgeschlagene Job wurde erneut gestartet.
Auch der zweite Lauf brach bei einer früheren Ausgabe mit HTTP 503 ab, diesmal 3.6.2. Unabhängiger Abgleich nach erneuter Bereitstellung für 3602 gegen 91dbaa4 (37 Dateien) und 4902 gegen c103b10 (186 Dateien) inklusive Startseiten bestanden. Der übergreifende Workflow bleibt rot. Weitere vollständige Wiederholungen ohne neue Erkenntnisse zurückgestellt. Empfohlen sind begrenzte Wiederholungen bei temporären HTTP-Fehlern in der projektweiten Prüfkette. Keine historischen Prüfskripte verändert.
