# FC MANAGER 27 · TEST 4.5.0 · Build 4500

## Methode und Grenzen
Basis f75c31b, isolierter Kandidat 1059a5d, Änderung der Transfersuche 15c40a5. In FCM-TEST sind keine privaten Rohdaten Teil des Kandidaten. Build 4500 hat die eigenen Stores fcm27-test-4500 und fcm27-test-4500-packages, Manifest-ID ./test-4500 und scopegebundenen Cache fcm-test-4500. Die lokale TEST-Karriere muss als unabhängige Kopie importiert werden. Programm-ZIP und JSON-Karrieresicherung sind getrennt.

## Regressionsprüfung mit Chromium und WebKit
- reports/v4.5.0/qa.sh nutzt vorhandene Prüfungen. Erfolgreicher Import der Datenbank 2.0.3. Neue Testkarrieren aus 4.4.0 und 4.3.2 separat geladen und gespeichert. Vergleich der serialisierten Spieler, Clubs, Spielpläne, Finanzhistorie, Taktiken, Sponsoren, Personal, aktiven Vereins-ID, offenen Transfers, ROW, Karriere, Nationalmannschaft und Förderverwaltung. Keine Abweichung in den verglichenen Feldern. JSON-Export per Download, Import in neuen Slot und Wiederaufnahme bestanden. Keine Aussage zu jeder individuellen Altkarriere.
- fault.cjs prüfte abgeschnittenes JSON, leeres Objekt, beschädigten Backupinhalt, simulierte Speicherknappheit und Abbruch der IndexedDB-Transaktion nach put. Slotindex blieb gleich und der Slot ließ sich nach Schließen wieder öffnen. Mehrfensterkonflikt abgewiesen, nach Laden erneuter Versuch erfolgreich. Keine Browserdaten gelöscht.
- Kauf, Verkauf, Vertragsverlängerung, Leihe, Doppelklick und Wiederladen bestanden. Liveversuche mit DB 2.0.3 jeweils ohne und mit Grafikpaket 1.4. Namens- und Positionsvergleich, zehn Bankplätze, zwei Wechsel, Konferenz, Klappzustände und unveränderte offizielle Tabelle bestanden. Wettbewerbsfälle inklusive Nachholspiel, Pokal, internationale Gruppen, Qualifikation und K.-o. geprüft.
- Updateprüfung mit neutralen Zusatzpaketen und DB 2.0.3 auf lokalem Testserver. Manuelle Suche, fehlende Cache-Datei reparieren, unvollständiges Update verwerfen, fehlgeschlagene Speicherung und zweites Fenster als Aktivierungssperren, erfolgreiches Update, vier Pakete und Offline-Wiederaufnahme bestanden. Kein privates Stadion- oder Soundpaket verwendet.
- audio.cjs mit neutraler Audiodatei. Web-Audio-Schleife, Ereignisse, Unterbrechung, Fortsetzung, Halbzeit und Anspracheabbruch geprüft. Erzwungener Decoderfehler in Chromium mit WAV erfolgreich. WebKit erreichte mit kurzer WAV im Medienersatzpfad zweimal trotz readyState 4 keinen messbaren Zeitfortschritt. Mit zwölf Sekunden neutralem MP3-Rauschen tatsächlicher Wiedergabefortschritt bestätigt. WAV-Sonderfall offen. Kein Hörtest mit Originaldateien.
- bench.cjs öffnete Zentrale, Kader, Taktik, Training, Jugend, Vorbereitung, Wettbewerbe, Statistiken, Kalender, Markt, Büro, Finanzen, Sponsoren, Stadion und Einstellungen bei 375, 390, 430 und 1280 CSS-Pixeln ohne horizontalen Seitenüberlauf und ohne erfasste Seitenfehler. Das ist keine Prüfung jeder Beschriftung, aller Dialoge oder aller möglichen Transaktionen.
- Offene persönliche Prüfung auf dem physischen iPhone. Installation zum Home-Bildschirm, echte Speicherknappheit, App-Wechsel, Audio und lange Bedienfolgen sind durch den Browserlauf nicht vollständig abgedeckt.

## Messaufbau
Alle Zeitwerte sind Browsermessungen auf einem geteilten Linux-System mit zwei CPU-Kernen. Die Karriere läuft parallel. Die isolierte Marktprüfung wechselt die Reihenfolge der beiden Versionen ab. Nach einem Aufwärmdurchgang werden neun Werte je Fall gemessen und der Median gebildet. Sämtliche Spieler-IDs und ihre Reihenfolge wurden vor der Zeitmessung verglichen. An der Berechnung von Preisen, Spielerwerten und Ergebnissen wurde nichts geändert. Ohne Preisfilter und Preissortierung entfallen die Ablöseberechnung für die gesamte Trefferliste und die temporären Preisobjekte. Die deutsche Namenssortierung nutzt einen wiederverwendeten Intl.Collator.

## Gemessene Performance in Millisekunden
Ruhigerer Wiederholungslauf mit parallel laufender Hauptkarriere, jeweils 4.4.0 → 4.5.0. Im ersten Durchlauf unter höherer Last zeigten einzelne Preisabfragen gegenläufige Ausschläge. Daher keine pauschale Beschleunigung ableiten.

| Suche und Trefferzahl | Chromium | WebKit |
|---|---:|---:|
| Stärke 15.387 |25,5 → 13,1|28 → 16|
| Alter 15.387 |28,3 → 9,5|36 → 16|
| Ablöse 15.387 |20,7 → 24|40 → 31|
| Name „an“ 8.074 |25,4 → 39,3|1.419 → 38|
| Stärke mit Preislimit 6.508 |24,8 → 22,8|21 → 29|
| Name „er“ mit Preislimit 2.179 |17,1 → 26,4|333 → 33|

Die Namenssuche profitiert in WebKit besonders. Chromium war hier im zweiten Lauf langsamer, im ersten schneller. Der Ablauf mit Preislimit benötigt weiterhin die Preisberechnung. Keine Änderungen an der Preisformel.

### Saisonpaar, Chromium
Seed 4502, Strategie balanced, Profil 4. Zwei frische Karrieren divergierten trotz gleichen Seeds. Deshalb zusätzlicher Kontrollversuch ab demselben gespeicherten Stand aus 4.4.0 mit RNG 2843190851, Saison 2027/28. 33 Fortschritte über sieben Tage im Median 2.128,9 → 2.279,8 ms. 35 Zyklen mit Spiel bis Abschluss 4.414,5 → 4.506,0 ms. Darin Live-Ticker-Projektion inklusive Konferenz und Livetabelle 1,1 → 2,1 ms und Aufstellungsprojektion 0,4 → 0,5 ms. Ein Saisonwechsel 17.495,8 → 16.192,8 ms. Kein isolierter Einzeltag in dieser Stichprobe. Server und Testskripte ausschließlich lokal.

Ab der siebten Begegnung unterschieden sich auch hier die Ergebnisse. Je 11.764 Ligapartien, 30.338 bzw. 30.269 Tore. Die Vergleichszeiten sind daher orientierend. Der Kernel-Diff umfasst nur Build, Versionsnummer, getMarketFilteredPlayers und marketProjection einschließlich Sortierhilfe. Der Simulationsablauf ruft die geänderte Suche nicht direkt auf. Keine erzwungene Angleichung. Die Ursache der fehlenden exakten Reproduzierbarkeit bleibt offen. Keine Garantie identischer Saisonverläufe oder unveränderter Balance aus einem Einzelprofil.

Kaltstart bis Karriereschaltfläche Chromium 2.418 → 1.787, WebKit 910 → 3.858. Speichern/Laden Chromium 409/476 → 174/517, WebKit 276/693 → 1.268/2.604. Einzelwerte bei stark unterschiedlicher Auslastung. Kein belastbarer Geschwindigkeitsgewinn beim Laden oder Speichern. Browsermessungen enthalten weder Bedienzeiten noch eine native iPhone-Messung.
