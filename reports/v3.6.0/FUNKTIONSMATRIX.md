# Zuordnung 2.3.3 → 3.6.0

| Bestand in 2.3.3 | Status der Integration | Nachweis oder offener Punkt |
| --- | --- | --- |
| Start, Datenbank-, Länder-/Ligenauswahl, Verein und neue Karriere | Integriert und getestet | Bestehende Karrieretests und unabhängige Browserläufe. |
| Lokale Speicherplätze, Löschen, Fortsetzen, unabhängiger JSON-Import und -Export | Integriert und getestet | Eigenes TEST-Profil 3500. Versionskopien und PWA stehen im Testbericht. |
| Datenbank-, Grafik- und separate Soundpakete | Integriert und getestet | Bestehende Importstruktur. Älterer Länderpaketimport, Speichermetadaten und drei neutrale ZIP-Pakettypen geprüft. |
| Managerzentrale, Aufgaben, Spieltag, Finanzen, Wappen, dynamisches Stadionbild | Integriert und getestet | Variante B, bisherige Positions- und Wappendaten. Die vollständige Ligatabelle liefert weitere Spalten. |
| Kader, Filter, Status, Vertragsübersicht, Profile, persönliche Gespräche, Training | Integriert und getestet | Gemeinsames Tabellenlayout und vorhandene Spielerdaten. |
| Startelf, Bank, Tribüne, Rollen, Taktik, Standards, Kapitän, Reihenfolge | Integriert und getestet | Bestehende logische Auswahl, zehn Bankplätze. |
| Eigene Formation | Integriert und getestet | Ein gespeicherter Platz entsprechend 2.3.3, optionaler Name, großer Editor mit Abbruch. |
| Spielvorbereitung, Vorschau, Rotation, Co-Trainer, Kalender und Tagesfortschritt | Integriert | Terminfenster, Doppelbelegung, Saisonbeschränkung und Absage bei Budgetmangel geprüft. |
| Live-Ticker, Spielsteuerung, Halbzeit, Kräfte/Noten, Live-Taktik, Wechsel, Spielbericht | Integriert und getestet | Vergleich mit ursprünglichem Spielkern. Kein Spielfeld im Ticker. |
| Statistikbalken, Torschützen, Karten, Sperren, Verletzungen, Verlängerung und Elfmeterschießen | Integriert | Vergleich und Saisonlauf. Bestimmte seltene Kombinationen bedürfen weiterer Detailtests. |
| Zusätzliches Chancenmodell | Bewusst entfernt | Weiterhin nicht enthalten. |
| Ligatabellen, Spieltage, Pokal, internationale Vereinswettbewerbe, Saisonfortschritt | Integriert und getestet | Spielkernvergleich und Langzeitsimulation dokumentiert. |
| Wettbewerbsarchive und historische Spezialstatistiken | Integriert und getestet | Neue Statistikroute mit sieben Ansichten. Jahresfilter, Pokalsieger, Spielervergleich und Taktikbilanz geprüft. Nationale Gruppenresultate bleiben beim Wiederladen im Archiv. |
| Nationaltrainerangebote, Nominierung, Taktik und Rücktritt | Integriert | Vorhandene Funktionen; kontrollierter Browsertest des Angebots und der Nominierung. |
| Nationalteams, Freundschaft, Qualifikation, Rangliste und Turniere | Integriert, Detailtests offen | EM-Finale live, Archiv, Vereinsrückkehr, Wiederladen und vollständige EM/WM-Turnierberechnung in beiden Browsern geprüft. |
| Berichtsarchiv und Trainerprofil, Trainervertrag, neue Vereinsangebote | Integriert, Detailtests offen | Originale Vertragsverhandlung und reale Vereinsangebote. Serientests des Vertragsabschlusses bei Sonderzielen fehlen. |
| Präsidium, Kabinenentscheidungen, Pflichtnachrichten und Presse | Teilweise integriert | Vorstands- und Mannschaftsentscheidungen angebunden. Presse und Zeitungsausgabe aus echten Spielstanddaten, Büroaktionen und Vereinschronik in beiden Browsern geprüft. |
| Transferliste, Suche, Kauf, Verkauf, Verhandlungen, Leihe, Bieterverfahren, Verträge | Integriert | Persönlich in 3.4.0 abgenommen; Fensterstart mit ausreichendem bzw. um 1 € zu kleinem Budget geprüft. Auswahl von Konkurrenzgeboten in beiden Browsern geprüft. |
| Finanzen, Kredite, Personalverträge, Sponsoren, Nachwuchs, Scouting | Integriert | Repräsentative Buchungen, Saisonentscheidungen und Wiederherstellung. Kreditaufnahme, Doppelantrag, Monatsrate und Sondertilgung in Chromium geprüft. Kündigungen und NLZ-Fertigstellung in beiden Browsern geprüft. |
| Stadion, Baustelle, Infrastruktur, Eintritt, Kapazität und Gesamtansicht | Integriert | Originaler drehbarer Canvas, Saisonlauf mit Ausbau. Alle Stufen wurden nicht auf einem physischen Gerät geprüft. |
| Sound, Halbzeitpause, Import, 242 und Crossfade | Integriert und technisch getestet | Original-MP3 und neutrale Ereignissignale. Persönliche akustische Prüfung offen. |
| Einstellungen und Administration | Teilweise integriert | Audio, Bildschirm-Wake-Lock, Schwierigkeit, Wochen-/Spielplanung, Dramaturgie und Datenpakete. Altes Administrationswerkzeug und bestimmte Spezialdialoge offen. |
| Visuelle Varianten und Spielerporträts | Bewusst nicht übernommen | Freigegebenes Design 3.0.0, ohne Porträts. |
| Installation, Caches und Offline-Wiederaufnahme | Technisch geprüft | Browsernachweise. Installierter iOS-Start und Gerätegesten sind persönliche Prüfpunkte. |
