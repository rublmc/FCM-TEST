# Bestandsaufnahme vor den Änderungen

FCM main 39ddfc53bf69140efa06facdb0482dda2729f907 entspricht dem Verzeichnis candidates/v2.2.1-release im Entwicklungszweig dev/v2.2.1 bei 6cc91a4. Main in FCM-TEST verweist auf die ältere Vorschau 1.57.1. Die Ausgangssicherung FC_Manager_27_v2.2.1.zip in backups wurde vor dem Umbau entpackt und mit allen 75 Laufzeitdateien verglichen. SHA-256 5ab192e291095bd1c3a231570e0fd1adb39759845b2fda812261d763bf5f7094.

[Inventar vor dem Umbau](before.json) enthält pro JS-Datei deklarierte Funktionen, statisch erkennbare DOM-IDs, Datenattribute, Ereignisarten, Routen, Dialogaufrufe und durch Funktionsnamen ermittelte Modulbezüge. Dynamische Ziele prüft die Browser-Suite zusätzlich. Die Aufstellung ist eine Arbeitsmatrix, kein automatischer Beweis der vollständigen Funktionsgleichheit.

| Einstieg | Inhalte und Bedienung | Abhängigkeiten und Zustände |
| --- | --- | --- |
| Start | Fortsetzen, neue Karriere, Datenquelle, Namen, Welt, Land, Verein, Slots, JSON-Sicherung und Import | setup, storage, data, fictional, packages, zipdata, pako |
| Zentrale | Spielvorschau, Fortschritt, Aufgaben, Bericht, Termine, Fans, Präsidium | club, menu, gameflow, standard, layout, calendar, agenda |
| Kommunikation | Postfach, Filter, Zeitung, Angebote, Aufgaben, Interview, Teamevents und Privatleben | club, life, interview, motivation, texts, negotiation |
| Team | Kader, Suche und Sortierung, Profil, Aufstellung, Bank, Tribüne, Spielerwechsel, Editor, Standards, Kapitän, Rollen, Taktikvorlagen | squad, tactics, tactical, setpieces, captain, skills |
| Training | Wochenplan, automatische Planung, Spielerwerte, Einheiten | training, staff, matchplan |
| Transfers | Suche, Filter, Detailprofil, Scouting, Beobachtung, Aufträge, Verhandlungen, Leihen, Verträge | squad, academy, transfers, loans, negotiation |
| Spieltag | Kalender, Vorbereitung, Freundschaft, Liga, Pokal, Nationalelf, Live, Halbzeit, Auswechslung, Endstand | matchplan, league, cups, natlive, liveticker_engine, liveticker_ui, matchmetrics, matchreport, grades |
| Wettbewerb | Tabellen, Ergebnisse, Torjäger, Spielplan, Pokalbaum, Europapokale, internationale Spiele, Statistikfilter, Spielberichte | world, league, cups, intl, intl_data, international, statistics |
| Verein | Finanzen, Kredit, Budget, Stadion, 3D, Infrastruktur, Sponsoren, Personal, Nachwuchs, Chronik, Karriere, Verträge, Stellen und Titel | finance, stadium, stadium3d, sponsors, staff, academy, chronicle, trainer, coach |
| System | Darstellung, Schnellzugriffe, Layout, Audio, Spielstände, lokale Pakete, Installation und Aktualisierung | settings, sound, crowd, package_audio, storage, appearance, layout, pwa, sw |
| Navigation | Zurück, Kontextmenüs, Suchansicht, Header, Seitennavigation, Live-Sperren, Statusmeldungen | navigation, standard, engine, visual, utils |
| Dialoge | App-Dialog, Stadion, Titel, Buchungen, Angebote, Nachrichten, eigene sowie native Schutzabfragen | modal, Overlay, inline und browserseitig |
| Ressourcen | start.html und index.html, Manifest, App-Icons, Logo, lokales Stadion, drei CSS-Dateien | relative URLs, id und start_url ./start.html, scope ./, SHA-256-Precache des Programmstands |

Speicherpfad vor dem Umbau über IndexedDB mit getrenntem Paketspeicher, lokalem Fallback, Warteschlange und verzögertem Autosave. Der Worker liefert HTML aus dem Cache, prüft Hashes beim Abruf und verwirft veraltete Asset-Anfragen. Beobachtete Risiken sind der unbeschränkte Start über Promise.all, fehlende Startfehlerbehandlung, nur manuelle Aktivierung eines wartenden Workers und eine Präfixprüfung bei der Cachebereinigung. Die Selektoren der vorhandenen Tests für Navigation, Audiosteuerung, Pakete, Spieltag, PWA-Migration, Backup und Ansicht werden zur Regression weiterverwendet.
