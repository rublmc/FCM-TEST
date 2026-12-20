# FC MANAGER 27 · 3.1.0 TEST · Integration Phase 1

**Testbereit für die persönliche Prüfung.** Kein Spielzeitfortschritt und keine Live-Veröffentlichung. [Changelog](../../candidates/v3.1.0/README.md) · [Checkliste](../../candidates/v3.1.0/ZUORDNUNG.md) · [37 Browserbilder und Ausschnitte](screens/) · [ZIP](../../backups/FC_Manager_27_v3.1.0.zip)

## Ausgangsstände und Abhängigkeiten

GitHub und lokale Historie stimmten vor Beginn überein. 91237f87bc78733d275a53869bd4da5b0b0f0a34 enthält den Kern, d5ef12eb974cfb33a15cffadcf38ff695b04af48 den freigegebenen Prototyp samt Matrix, Berichten, Schriften, Bildern und ZIPs. ZIP-Integrität vor Beginn geprüft. Beide Verzeichnisse und Referenzarchive bleiben unverändert nebeneinander verfügbar. Änderungspfad ausschließlich candidates/v3.1.0, reports/v3.1.0 und zwei Backup-Dateien.

1. Das alte setup.js verband DOM-Auswahl, Slot-Erzeugung und Seitenwechsel. engine.startGameAfterStorage rief setupNavigation, renderHeader und switchToView auf. Diese Einstiege, alte CSS-Dateien und render-Funktionen fehlen bewusst. Der Start in 2.3.3 hatte kein eigenes Soundmodul. Das neue Menü spielt ebenfalls keinen erfundenen Startton.
2. extract.cjs folgt den freien Bezeichnern der benötigten Deklarationen mittels vorhandener Audit-Werkzeuge. Es übernimmt die benutzten Deklarationen in ursprünglicher Skriptreihenfolge ohne globale Start-Listener. kernel.js enthält Quellenmarkierungen für die übernommenen Module. Spielwelt, Liga, Pokale, KI, Training, Personal, Sponsoren, Nationalteams, Komprimierung und Datenbank werden über die bestehenden Abhängigkeiten initialisiert. Keine zweite Simulation. Dynamische Abhängigkeiten bei künftigem Ausbau erneut prüfen.
3. bridge.js bildet den Modulabschluss. GameState bleibt privat. Der Adapter liefert Projektionen, liest Pakete über PackageStore, verwendet buildFictionalDatabase oder die ausgewählte Datenbank und übernimmt resetCareerFields, Save-Codec, loadGame und initGameWorld. Anders als beim alten Seitenwechsel wird der Zustand vor dem Öffnen zurückgesetzt. Erst nach gültiger Initialisierung schreibt saveSlotAtomic Spielstand, Index und aktive Kennung zusammen. Bei einem Fehler bleibt die vorherige Karriere erhalten. Statusmeldungen sind Ereignisse. UI, Navigation und Vorschauzustand sind getrennt. Datenbank, Grafik und Sound akzeptieren weiterhin Pakete für 2.3.3. Alte Backups erhalten die vorhandene Ladelogik und keine Formatumstellung.
4. App- und Paketdatenbanken heißen fcm27-test-3100 und fcm27-test-3100-packages. Der Fallback verwendet fcm-test-3100: unabhängig vom URL-Pfad. Keine fremden Slots werden automatisch übernommen. Manuell ausgewählte Backups erhalten neue IDs. Unter reproduzierbar gleicher Uhrzeit und gleichem Zufall konnte die alte ID wiederkehren. Die Integration prüft deshalb vor dem Schreiben auf Kollision und ergänzt nur dann einen freien Suffix. Test mit zwei getrennten Slots bestanden. Autosave über den bisherigen 600-ms-Timer und bei Seitenwechsel in den Hintergrund, vor Slotwechsel und Export wird gewartet. Keine parallele Bearbeitung derselben Karriere in mehreren Browserfenstern empfohlen.
5. Service Worker mit eigenem Scope und 22 SHA-256-geprüften Ressourcen. Aktivierung nach Schließen alter Clients. Es werden nur Programm-Caches des eigenen 3100-Scopes aufgeräumt. Keine Live-Zugriffe.

## Abnahme Phase 1

|Prüfbereich|Ergebnis|
|---|---|
|Referenz, Zähler, Trennung, Adapter|Bestanden. 0 ohne Marke, 1, 3, 9, 10, 99 und 100 als 99+ geprüft. Tatsächlicher Wert im zugänglichen Namen. 44 px Mindestfläche.|
|Karriere|Bestanden. 37 Ligen, 670 Vereine, 15.410 Spieler. Manager, alle Länder, Top 5 oder eigene Auswahl, Land und Verein nach Liga. Automatisiert alle Länder und Vereinswahl in DE, zusätzlich kleinere Karriere und importierte Testliga. Nicht jede Auswahlkombination einzeln durchgespielt.|
|Vergleich|Gleicher Seed 3100 je Browser und feste Uhrzeit. Der 2.3.3-Start fand auf zwei Seiten statt. Im Referenztest ist der eine Zufallszug für die Slot-ID vor dem Spielstart berücksichtigt. Nur meta.coreVersion wich beim Vergleich der gespeicherten Felder ab. Keine Aussagen zu späteren Spielsimulationen.|
|Speichern, Laden und Übernahme|Bestanden. JSON-Download im bisherigen Backupformat, Neuladen und Import eines im Browser erzeugten 2.3.3-Teststandes als eigene Kopie. Gleiche Hashes für Spieler, Vereine, Ligen, Spielpläne, Finanzen, Taktik, Pokale, Vorbereitung, Personal, Sponsoren, Training und internationale Welt. Lesestatus über Neustart erhalten. Fehlerhaftes JSON abgewiesen. Keine persönlichen Daten verwendet.|
|Zentrale B, Nachrichten, Stadion|Vereins-, Budget-, Tabellen-, Aufgaben-, Termin- und Begegnungsdaten aus dem Kern. Lesestatus einzeln und gesammelt mit unmittelbarer Anzeige. Stadionname einschließlich Namensrechten, Paketbild nach Vereins-ID oder SVG mit den Schwellen aus stadium3d.js. Geprüfte Kapazitäten 40.500 und 14.580. Keine erfundene Anstoßzeit bei fehlenden Angaben.|
|Pakete und Optionen|Neutrale Datenbank-, Grafik- und Sound-ZIPs erfolgreich installiert und nach Reload vorhanden. Karriere mit Neutralstadt 1 erstellt. Sound-Schalter und Reihenfolge gespeichert. Keine Prüfung privater Medien, laufender Spielsounds oder aller Löschvorgänge.|
|Darstellung|Chromium und WebKit mit 320, 375, 390, 430, 480, 1280×720, 1440×900, 1920×1080. Je acht Routen pro Größe plus Karriere- und Slotdialoge. Kein Seitenüberlauf, keine erfassten JS-Fehler oder HTTP-Fehler. Manuelle Sichtkontrolle repräsentativer Aufnahmen gegen die 3.0.0-Galerie, keine pixelgenaue Identitätsbehauptung.|
|Offline und ZIP|Chromium auch mit Playwright offline. WebKit-Offline-Schalter und Request-Blockierung verhinderten die Navigation im Testtreiber. Ersetzt durch echten Serverstopp nach Cache-Aufbau. Beide Browser konnten aus der entpackten Kopie ohne Server im neuen Tab starten und die Karriere öffnen. Kein Test eines physischen iPhones, keiner tatsächlichen Homescreen-Installation oder eines Betriebssystem-Neustarts.|
|Testzugang|Persönliche Cloud-Vorschau unter /test-v3100/ auf Port 3000. Verfügbarkeit an die Umgebung gebunden. Keine öffentliche Bereitstellung.|
|Archiv|25 Dateien, 1.149.949 Bytes. CRC, Dateiliste und byteweiser Vergleich erfolgreich. SHA-256 e02852fbb146a487fdd7538ffbd34d1fb6d69fba3303c4c6341d6431654a758c.|

## Design und offene Punkte

Unveränderte Grundgestaltung, Navigation, Schriften und Variante B. Notwendige Anpassungen betreffen TEST-Kennung, Badge, variable Namen, schmale Duelle, Stadionbeschriftung, reale Dialogfelder und den Vorschauhinweis. Die vierte Kennzahl verwendet das echte Datum anstelle des Beispiel-Vereinswerts. Kurze Titelvorschau in der Zentrale, vollständige Texte im Dialog. Die Vergleichsbilder verwenden denselben Prototypstil, aber unterschiedliche Vereinsdaten.

[Start](screens/initial-390.png) · [Karriere](screens/manager-390.png) · [Vereine](screens/clubs-390.png) · [Speicherplätze](screens/slots-390.png) · [Zentrale](screens/home-390.png) · [PC](screens/home-1280.png) · [Postfach](screens/office-390.png) · [kleineres Stadion](screens/stadium-small.png) · [Vorschau](screens/tactics-390.png)

Noch nicht angebunden sind Mannschaft, Aufstellung, Transfers, Training, Spieltag, Live-Spiel und Halbzeit-Audio, Auswertung, Wettbewerbsverwaltung, Finanzen, Sponsoren, Stadionausbau, Jugend, Scouting, Kalender, weitere Büroaktionen einschließlich Vertrags- und Nationalteamentscheidungen sowie weitere Einstellungen. Die entsprechenden Entwürfe bleiben getrennte Beispieldaten. Erst nach Freigabe mit einem lesenden Kaderadapter beginnen. Zehn Bankplätze, Trikots, keine Porträts, kein Tickerfeld oder Chancenmodell, Audiopause und Statistikbalken weiterhin als Integrationsbedingungen führen.

## Reproduktion

Vom Repository-Stamm mit den vorhandenen Audit-Werkzeugen acorn und eslint-scope bei Bedarf node reports/v3.1.0/extract.cjs und danach python3 reports/v3.1.0/cache.py ausführen. Für check.cjs Testserver mit test-v2303/ und test-v3100/ als getrennten Pfaden beider Kandidaten verwenden. BASE auf den Ursprung mit abschließendem Schrägstrich setzen. Playwright und Chromium unter /usr/bin/chromium sowie WebKit erforderlich.

    node reports/v3.1.0/check.cjs chromium
    node reports/v3.1.0/check.cjs webkit
    node reports/v3.1.0/badge.cjs
    CANDIDATE=/pfad/zum/entpackten/zip node reports/v3.1.0/disconnect.cjs

[Chromium](chromium.json) · [WebKit](webkit.json) · [Serverstopp](offline.txt)
