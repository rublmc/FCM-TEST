# Prüfung des Testkandidaten 2.3.3

Die Playwright-Skripte und Wiederholungsanleitung liegen unter [tests/v2.3.3](../../tests/v2.3.3/README.md). Die Ergebnisse sind als JSON neben diesem Bericht abgelegt. Verwendet wurden fiktive Teams und neutrale lokale Paketdateien. Es gab keinen Zugriff auf produktive Spielstände. Der Hauptlauf erfolgte mit dem Stand 669a9af. Nach dem Kalenderbefund wurden die betroffenen Geometrie-, Browser-, PWA-, Archiv- und Bildprüfungen auf c4f2a1d wiederholt. Beide Stände unterscheiden sich ausschließlich im Kalender-CSS und der Cache-Integritätsliste.

## Ergebnisse

| Prüfung | Beobachtung |
|---|---|
| Syntax und Paket | Node prüfte 61 JavaScript-Dateien. Referenzierte lokale HTML-Assets, 26 verwendete SVG-Symbolkennungen, Manifest-Icons und 77 Einträge des Worker-Caches geprüft. ZIP mit 78 Dateien, CRC und bytegleicher Extraktion. |
| Browser | Chromium und WebKit haben eine neue fiktive Karriere angelegt, die Vereinsauswahl durchlaufen, alle sechs Hauptziele, Zurück, Menü und App-Dialog bedient. Der Konsolenlauf meldete keine JavaScript- oder Browserkonsolenfehler. |
| Bildschirmmatrix | Je Engine 832 Ansichtsprüfungen mit 32 Navigationszielen in Hell und Dunkel auf 13 Größen. Geprüft wurden Seiteninhalt, Dokument- und Navigationsbreite. Ergänzend 182 Geometrieprüfungen je Engine für 13 Bereiche auf 14 Größen inklusive Querformat. |
| Aufstellung | Touch- und Mauswechsel, Torwartfarbe, Nummern, gemeinsam verschobener Aufstellungsblock, Speichern und Zurücksetzen des Layouts. Je Engine 507 Prüfgruppen für elf Spieler, zehn Bankplätze und Bedienelemente in den Formationen. |
| Saison und Spielbetrieb | Echte Tick-Funktionen bis Abpfiff, zehnter Ersatzspieler, fünf erlaubte Wechsel im Testspiel, Taktik bei gesperrter Navigation, Spieltagwechsel, Speichern und erneutes Laden. Beschleunigung per Testtreiber, keine Änderung der Produktivsimulation. Die Halbzeit wurde zusätzlich mit Auswahl und Audio separat geprüft. |
| Transfers und Verwaltung | Spielersuche, Filter, Profil, Transferangebot und Reaktion, Vertragsdialog, manuelle Trainingsauswahl und Rückkehr zum Co-Trainer, Interview, Finanzen, Stadionsteuerung und Einstellungen. Das Öffnen eines Menüs belegt nicht jeden Vertrags- oder Karriereverlauf. |
| Sonderzustände | Monat und 14-Tage-Kalender an acht Größen je Engine einschließlich 320 × 568. Zusätzlich Tagesablauf und Titeldialog mit isolierten Testdaten geöffnet und geschlossen. Der Titeldialog ist ein gezielt gesetzter Testzustand, kein simulierter Titelgewinn. |
| Pakete | Datenbank-, Grafik- und Soundimport, Medienexport und Wiedereinlesen, Stadionbildzuordnung, defekte Grafik, bestehendes Wappen und altes Schema. Ungültiges JSON, fehlende Dateien, doppelte IDs, Version, Schlüssel, Typ, Pfad und simuliertes Platzproblem durften ein bestehendes Paket nicht ersetzen. |
| Audio | Neutrale Testsignale für 242, Auswahlwechsel, Vereins- und Heimbezug, Überblendung, Ende, Überspringen, deaktivierten oder blockierten Sound und Stummschalten während der Ansprache. Offline-MP3 und WAV erreichten in beiden Browsern das Wiedergabeende. Keine Beurteilung einer privaten Originalaufnahme. |
| Spielstände | Update aus 2.3.1 und 2.3.2 mit Chromium. Inaktiver Spielstand bytegleich. Aktiver Spielstand nach Ausklammern der Metadaten coreVersion und databaseId inhaltlich gleich. Datenbankkennung separat geprüft. Startelf, Bank, Kompaktlayout, Paketbestand und Wappenmigration geprüft. Der manuelle Export lieferte genau eine JSON-Datei. Restore in separatem Slot bytegleich. |
| PWA | Getrennter Speicher fcm27-test-2303. Startfehler bei blockierter Speicherung oder fehlendem Skript, Wiederholung und Touchbedienung geprüft. Beschädigter Cache wiederhergestellt, Update im Leerlauf, fremder Cache erhalten. Beide Browser starteten die entpackte Version nach Serverstopp zweimal in neuen Tabs mit drei Paketen, speicherten und luden erneut. Standalone wurde simuliert. |
| Simulation | Seed 220001. Je eine Ligasaison von 2026/27 nach 2027/28 in 2.3.2 und 2.3.3. Je 37 Ligen, 670 Vereine, 11.764 Spiele, 31.136 Tore. Trainingsvergleich, Spielplan- und Entwicklungshashes sowie erfasste Saisonwerte gleich. Keine doppelten Spieler, ungültigen Referenzen oder ungültigen Budgets im Prüfsnapshot. Dies ist keine Langzeit-Balanceprüfung. |
| Bilder | 75 Zustände pro Version auf je drei Größen, 450 Chromium-Screenshots mit Messdaten. Keine gemeldeten Überstände oder abgeschnittenen Elemente der Messauswahl. Für den Sichtprüfungsumfang siehe DESIGN.md. |

Auflösungen in CSS-Pixeln für die Ansichtsprüfung waren 320 × 568, 375 × 667, 390 × 844, 393 × 852, 402 × 874, 430 × 932, 480 × 960, 768 × 1024, 1024 × 768, 1280 × 720, 1366 × 768, 1440 × 900 und 1920 × 1080. Die Geometrieprüfung ergänzte 844 × 390. Die Details stehen in surfaces-, geometry-, formations- und states-Dateien.

## Befunde und Grenzen

* Der erste Paketdurchlauf wartete in Chromium erfolglos auf den Service Worker. Die Wiederholungen am Vorschaupfad und auf einem separaten Testserver bestanden. Die genaue Ursache des ersten Timeouts ist unbestätigt.
* Beide Browser meldeten im Hauptlauf zu schmale Tagesfelder bei 320 Pixeln. Nach Korrektur des Kalenderrands bestanden die vollständigen Geometrieprüfungen und der neue Tagesfeldtest. Die kleinste gemessene Seite eines Tagesfelds betrug 44 CSS-Pixel.
* Die separate Stadionkontrolle zählte die sechs Einrichtungsansichten je Größe doppelt. Der Galerie-Test übernimmt nun nur fehlende Messpaare und prüft die vorherigen Ergebnisse auf Fehler. Er bestätigte danach genau 225 Messpaare je Stand.
* WebKit meldete beim künstlichen Umschalten des Netzwerks in packages.cjs einen internen Navigationsfehler. Dieser Teilschritt bleibt fehlgeschlagen. Die unabhängigen Tests offline.cjs und restart.cjs mit tatsächlich gestopptem Server bestanden. Die separaten Rohberichte bleiben erhalten.
* Keine physische iPhone-Prüfung. Insbesondere Homescreen-Aktualisierung, Tastatur, Safe Areas, Audio nach Gerätesperre und Touch-Bedienung bei eigener Schriftvergrößerung bleiben auf dem Gerät zu prüfen. Es wurde keine vollständige Abdeckung aller möglichen Kombinationen von Meldungen, Modalzuständen, Importdaten, Vereinsnamen, persönlichen Layouts oder mehrjähriger Karrieren nachgewiesen. Die statisch gefundenen 127 Dialogaufrufstellen sind keine 127 individuell ausgelösten Tests.

## Persönliche Abnahme

1. Testlink in Safari öffnen. TEST und 2.3.3 kontrollieren, fiktive Karriere anlegen und als Kopie sichern.
2. Karriere laden, Spieler tauschen, das Aufstellungsmodul verschieben, in der Spielersuche die Tastatur nutzen und die Kalenderansichten wechseln.
3. Unter App & Offline die Offline-Bereitschaft prüfen und über Safari zum Home-Bildschirm hinzufügen. Online einmal starten, schließen, anschließend im Flugmodus erneut öffnen.
4. Eine Begegnung mit eingeschaltetem Sound starten, die Kabinenansprache anhören oder überspringen, wechseln, speichern und nach Neustart kontrollieren. Zur Produktivfreigabe wäre zusätzlich ein echtes Update in derselben installierten Testumgebung nötig.
