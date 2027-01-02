# FC MANAGER 27 · TEST 4.10.0 · Build 41000

Nur rublmc/FCM-TEST, dev/v4.10.0. Spielcode 8d4c812. Ausgang 4dcfb08, TEST-main zuvor 40b1b72, LIVE 4.9.3 eb63c5a ausschließlich gelesen. Keine LIVE-Freigabe. Eigene Datenbanken, Cache und Scope unter test-v41000/. Altkarrieren per JSON-Kopie übernehmen, die vier Pakete separat importieren. Keine Browserdaten löschen. Kein fünftes Paket.

## Fortsetzung
Start in reports/v4.10.0 mit FORTSCHRITT.md und VEROEFFENTLICHUNG.md für den nach Archivierung ergänzten Stand. AUFTRAG.md fasst die 21 Abschnitte zusammen. TECHNIK.md enthält Formeln und Grenzen, TESTBERICHT.md die Nachweise und Werkzeuge, BALANCE.md die drei Profile und Zusatzprüfung. Kein Folgeauftrag. Vor Änderungen Remote neu prüfen, bereits abgenommene Bereiche erhalten. Die bestehenden Sicherheits-, Sicherungs- und Schnellaktionsregeln bleiben gültig.

## Änderungsorte und Prüfstand
- kernel.js nutzt AGENDA_TYPES plus club-life.js, agendaConflict, processTrainingDays und processAgenda. Zeitfenster am, pm, ev und all. Personal und Teilnehmer statt pauschaler Trainingssperre. Entfall bei Konflikt ohne Zahlung. Slot- und Kostenfelder bestehender Termine erhalten.
- kits.js kapselt Stofffarben, Kombination, Sponsorprüfung, Beliebtheit und Aufteilung. kit-view.js zeichnet lokal. club.js, team.js, match.js und routes.js binden die Unterseiten und Spielwahl ein. Im Vereinsobjekt outfits, in der Spielplanpartie strip, im Vereinsbericht uniforms, beim Spieler fanForm. Alte Daten benötigen keine rückwirkende Buchung. KI-Finanzen bleiben aggregiert. Keine erfundenen Assists oder öffentlichen Konflikte.
- bookLeagueMatchdayIncome ist die einzige Quelle für die Nettoaufteilung. kitClock verteilt wöchentlich. Saisonarchiv vor Sponsorwechsel, neuer Beginn zum ersten Vorbereitungstag. 20 Saisonaggregate, Wochen nur laufend. Saisonabschluss und tatsächliche Heim-/Auswärtszuordnung beachten.
- Lokale gezielte Prüfung bestanden, einschließlich Browser, JSON-Altdaten, vier neutralen Paketen, drei Vereinsprofilen, fünf Saisons für ein Profil, fast-check und ESLint. Kein physisches iPhone. Grenzen in TESTBERICHT.md. ZIP und öffentliche Nachweise stehen nach Auslieferung im Veröffentlichungsbericht, um das Archiv und diese Übergabe identisch zu halten.
- Für Codeänderungen zuerst reports/v4.10.0/cache.py, danach betroffene Tests und redigierten Gitleaks-Scan. archive.py verweigert Überschreiben. Keine alten Archive oder LIVE ändern.

# LIVE 4.9.3 / Build 4903 veröffentlicht · 02.01.2027 MEZ

Michi hat die Veröffentlichung ausdrücklich freigegeben. LIVE `rublmc/FCM` main `eb63c5aa5f064210683017216e5ee0fcc5649413`, [Spiel](https://rublmc.github.io/FCM/start.html), [Pages-Lauf 53291099876](https://github.com/rublmc/FCM/actions/runs/53291099876) success. [LIVE-Bericht mit Reproduktionsskripten](reports/v4.9.3/live/LIVE.md). Rückfallbranch `backup/live-v4.9.2-before-v4.9.3` auf `7fee98b686ad2c252b78b49bbfe3f96fdf6132b7`. Vorheriges LIVE-ZIP unverändert und alle Programmdateien einschließlich Muster bytegleich bestätigt. TEST-Code `a10fbce4fd0a40b116375f920cf9d24a8e2dac4f`, Archiv `99daac7af17cabbdd22fc3781076460568e4e36f`, SHA-256 `953f583ee069956c8458308fac63822716656ff241251463394b32cc48a52457`, TEST unverändert. Direkte LIVE-Migration 4.9.2 → 4.9.3 mit zwei neutralen Alteinträgen am/pm, unabhängiger JSON-Kopie, vier neutralen Paketen, Update-/Speicher-/Mehrfensterschutz sowie Offline in Chromium/WebKit bestanden. Öffentliche HTTPS-Dateiidentität 190/190, 140 WebP offline dekodiert, neue Karriere, Offline-Handbuch, vier Muster-ZIP-Downloads, Updatesuche und Offline-Neustart in beiden Engines geprüft. Worker-Revision `795b79ffb28718ad`. Keine private Karriere, Originalpakete oder physisches iPhone unabhängig getestet. [LIVE-ZIP](backups/live/v4.9.3/FC_Manager_27_v4.9.3.zip), SHA-256 daneben; aktuelle Übergabe und neutrale Muster enthalten. Keine privaten Daten oder Quellbildbögen veröffentlichen.

**Fachlicher Stand:** Drei Kalenderzeitfenster (am 08–12, pm 12–18, ev 18–22), Abendtermine für Veranstaltungen und Kurse, Konflikte, erforderliche Teilnehmer, Vertretungen, vorhandene Anstoßzeiten, Alteinträge und Live-Fitness geprüft. [TEST-Bericht](reports/v4.9.3/TESTBERICHT.md) und [Kalender](reports/v4.9.3/KALENDER.md) enthalten Nachweise und Grenzen. Keine fiktiven Anstoßzeiten, unbekannte Zeiten konservativ ganztägig; keine dritte Trainingseinheit. Eigenständige Länderabschlüsse, Übergangsjahre, Vertrags-/Finanzfolgen und Wettbewerbsformate weiterhin offen; keine vollständige internationale Abnahme. Bekannter künstlicher WebKit-WAV-Decoderfehler bleibt dokumentiert. Persönliche iPhone-Abnahme offen. Kein neuer Auftrag begonnen.

**Dauerhafte Regeln:** Qualität statt Quantität, Fußball als Kern, freiwillige Zusatzmodule, sichere Schnellaktionen und Delegation, klarer Smartphone-Hochformatablauf. AGENTS.md beachten, gültige Prüfungen wiederverwenden, Handbuch mitpflegen, keine neuen Kosten, kein Multiplayer und keine weitere LIVE-Veröffentlichung ohne Michis ausdrückliche Freigabe. Jedes ZIP enthält aktuelle Übergabe; historische Archive bewahren. Frühere Einträge nachfolgend sind historische Stände, nicht der aktuelle LIVE-Status.

---

# TEST 4.9.3 · Build 4903 · dev/v4.9.3
Ausgang 7517438, Spielcode a10fbce4fd0a40b116375f920cf9d24a8e2dac4f. [Fortschritt](reports/v4.9.3/FORTSCHRITT.md) · [Kalender](reports/v4.9.3/KALENDER.md) · [Testbericht mit Werkzeugen](reports/v4.9.3/TESTBERICHT.md). Abendfenster ev ergänzt, am/pm erhalten. Konflikte, Altstände, Live-Fitness, fünf Wechsel, Handbuch und lokales Update geprüft. Profilgrenzen aus 4902 bleiben. Archiv backups/FC_Manager_27_v4.9.3.zip mit dieser Datei.
Vor Fortsetzung Remote und [Veröffentlichungsbericht](https://github.com/rublmc/FCM-TEST/blob/dev/v4.9.3/reports/v4.9.3/VEROEFFENTLICHUNG.md) abgleichen. Fehlt der Bericht, Archiv, Pages, SHA-256 und öffentliche Offline-Prüfung abgleichen und nur Fehlendes abschließen. Sonst persönliche iPhone-Abnahme abwarten. Keine LIVE-Arbeiten oder Folgeversion. Keine privaten Daten. Historie folgt.

# LIVE 4.9.2 / Build 4902 veröffentlicht · 02.01.2027 MEZ

Michi hat die Veröffentlichung ausdrücklich freigegeben. LIVE `rublmc/FCM` main `7fee98b686ad2c252b78b49bbfe3f96fdf6132b7`, [Spiel](https://rublmc.github.io/FCM/start.html), [Pages-Lauf 53220826646](https://github.com/rublmc/FCM/actions/runs/53220826646) success. [LIVE-Bericht mit Reproduktionsskripten](reports/v4.9.2/live/LIVE.md). Rückfallbranch `backup/live-v4.9.1-before-v4.9.2` auf `f9f996e89c091cd6c938545430d481fed4e3793f`. Vorheriges LIVE-ZIP unverändert und Programmdateien bytegleich bestätigt. TEST-Code `7a548fc4ba0ed7dbc6c1e53caf63bf7509d328dc`, Archiv `c103b107d6a1d8a156f8374f420ebb11e878822a`, SHA-256 `21390ab49cf117e642a3e872adaaf4e4080230c671eb9349954b008cf203c95a`, TEST unverändert. Direkte LIVE-Migration 4.9.1 → 4.9.2, unabhängige JSON-Kopie, vier neutrale Pakete, Update-/Speicher-/Mehrfensterschutz sowie Offline in Chromium/WebKit bestanden. Öffentliche HTTPS-Dateiidentität 190/190, 140 WebP offline dekodiert, neue Karriere, Offline-Handbuch, vier Muster-ZIP-Downloads, Updatesuche und Offline-Neustart in beiden Engines geprüft. Worker-Revision `6b9c5fe7d4b7c40e`. Keine private Karriere, Originalpakete oder physisches iPhone unabhängig getestet. [LIVE-ZIP](backups/live/v4.9.2/FC_Manager_27_v4.9.2.zip), SHA-256 daneben; aktuelle Übergabe und neutrale Muster enthalten. Keine privaten Daten oder Quellbildbögen veröffentlichen.

**Fachlicher Stand:** Fitness auf Spielerkarten, in Live-Aufstellung/Halbzeit, gemeinsames Raster Ersatzbank/Tribüne, lange Ligen mit zusätzlichen Mittwochsrunden, Empfängerfenster und US-Registrierungsdaten 2026, vorwärts laufender Kalender bei Wechsel aus Kalenderjahresligen. [TEST-Bericht](reports/v4.9.2/TESTBERICHT.md) und [Saisonprofile](reports/v4.9.2/SAISONPROFILE.md) enthalten Nachweise und Grenzen. Eigenständige Länderabschlüsse, Übergangsjahre, Vertrags-/Finanzfolgen und Wettbewerbsformate weiterhin offen. Keine vollständige internationale Abnahme; keine rückwirkende Reparatur bereits zurückgesprungener Spielstände. Der bekannte künstliche WebKit-WAV-Decoderfehler bleibt dokumentiert. Persönliche iPhone-Abnahme offen. Kein neuer Auftrag begonnen.

**Dauerhafte Regeln:** Qualität statt Quantität, Fußball als Kern, freiwillige Zusatzmodule, sichere Schnellaktionen und Delegation, klarer Smartphone-Hochformatablauf. AGENTS.md beachten, gültige Prüfungen wiederverwenden, Handbuch mitpflegen, keine neuen Kosten, kein Multiplayer und keine weitere LIVE-Veröffentlichung ohne Michis ausdrückliche Freigabe. Jedes ZIP enthält aktuelle Übergabe; historische Archive bewahren. Frühere Einträge nachfolgend sind historische Stände, nicht der aktuelle LIVE-Status.

---

# TEST 4.9.2 · Build 4902 · dev/v4.9.2
Basis 3db43fc, Kandidat 7a548fc4ba0ed7dbc6c1e53caf63bf7509d328dc. [Fortschritt](reports/v4.9.2/FORTSCHRITT.md) · [Prüfungen und Werkzeuge](reports/v4.9.2/TESTBERICHT.md) · [internationale Grenzen](reports/v4.9.2/SAISONPROFILE.md). Fitness, Reservetabelle, lange Ligen, US-Fenster 2026, KI-Registrierung, Handbuch und 4901-Import geprüft. Archiv backups/FC_Manager_27_v4.9.2.zip mit dieser Übergabe. Vor Fortsetzung Remote und [Auslieferung](https://github.com/rublmc/FCM-TEST/blob/dev/v4.9.2/reports/v4.9.2/VEROEFFENTLICHUNG.md) abgleichen. Fehlt der Bericht, Archiv, Pages, HTTPS und Offline prüfen und nur fehlende Schritte ergänzen. Andernfalls persönliche iPhone-Abnahme und Entscheidung zu eigenständigen Länderabschlüssen, Wechseljahren und Wettbewerbsformaten abwarten. Keine vollständige internationale Abnahme. Keine LIVE-Arbeiten oder Folgeversion.

# TEST 4.9.1 · Build 4901 · dev/v4.9.1 · 2027-01-01 22:07 UTC
Vorstand 0a4f4f0. 4901 Technische TEST-Prüfung abgeschlossen. [Stand und Nachweise](reports/v4.9.1/FORTSCHRITT.md). Code 0a4f4f0. [Bericht](reports/v4.9.1/TESTBERICHT.md). Backup backups/FC_Manager_27_v4.9.1.zip mit dieser Übergabe. Vor Wiedereinstieg [Auslieferung](https://github.com/rublmc/FCM-TEST/blob/dev/v4.9.1/reports/v4.9.1/VEROEFFENTLICHUNG.md) prüfen. Fehlt der Bericht, Archiv, Pages und öffentliche Tests abgleichen und nur Fehlendes nachholen. Danach persönliche Abnahme abwarten. LIVE unverändert. Ältere Stände folgen.

# TEST 4.9.1 · Build 4901 · dev/v4.9.1 · 2027-01-01 22:01 UTC
Vorstand 1ea1b3c. 4901 Start nach Aktualisierung und Prüfprotokolle. [Stand und Nachweise](reports/v4.9.1/FORTSCHRITT.md). Kalenderlauf, sechs Migrationspaare, Handbuch und Pakete bestanden. Weiter mit finalen Updateabläufen, Vergleichsmessung und Archiv. LIVE unverändert. Ältere Stände folgen.

# TEST 4.9.1 · Build 4901 · dev/v4.9.1 · 2027-01-01 21:54 UTC
Vorstand e90e92a. 4901 Updatepost mit Freigabe des geprüften Dateisatzes. [Stand und Nachweise](reports/v4.9.1/FORTSCHRITT.md). Chromium Handbuch, Muster und Migrationen bestanden, 500 Regelprüfungen erfolgreich. Kalenderkorrektur im Gegenlauf. Vor Freigabe /tmp/season491b, /tmp/up491-*, /tmp/help491-* und Migrationen prüfen. LIVE unverändert. Ältere Stände folgen.

# TEST 4.9.1 · Build 4901 · dev/v4.9.1 · 2027-01-01 21:48 UTC
Vorstand 7da276c. 4901 Paketbauanleitung und neutrale ZIP-Beispiele. [Stand und Nachweise](reports/v4.9.1/FORTSCHRITT.md). Importprüfung folgt. Nächster Schritt Updatepost. LIVE unverändert. Ältere Stände folgen.

# TEST 4.9.1 · Build 4901 · dev/v4.9.1 · 2027-01-01 21:47 UTC
Vorstand e9fbd1d. 4901 Über-Dialog und durchsuchbares Handbuch. [Stand und Nachweise](reports/v4.9.1/FORTSCHRITT.md). 26 Kapitel angelegt. Weiter mit Paketdetails und vier Muster-ZIPs. LIVE unverändert. Ältere Stände folgen.

# TEST 4.9.1 · Build 4901 · dev/v4.9.1 · 2027-01-01 21:45 UTC
Vorstand bac34f2. 4901 Bereinigung und gemeinsame Kaderprüfung. [Stand und Nachweise](reports/v4.9.1/FORTSCHRITT.md). Whitespace korrigiert. Weiter mit Handbuch und Über-Dialog. LIVE unverändert. Ältere Stände folgen.

# TEST 4.9.1 · Build 4901 · dev/v4.9.1 · 2027-01-01 21:45 UTC
Vorstand bac34f2. 4901 Bereinigung und gemeinsame Kaderprüfung. [Stand und Nachweise](reports/v4.9.1/FORTSCHRITT.md). Syntaktisch geprüft, Regression folgt. Weiter mit Handbuch und Über-Dialog. LIVE unverändert. Ältere Stände folgen.

# TEST 4.9.1 · Build 4901 · dev/v4.9.1 · 2027-01-01 21:44 UTC
Vorstand 98553d1. 4901 Ausgangsmessung ab 98553d1. [Stand und Nachweise](reports/v4.9.1/FORTSCHRITT.md). 17 Duplikatpaare. Weiter mit geprüfter Bereinigung. LIVE unverändert. Ältere Stände folgen.

# TEST 4.9.0 · 4900 · dev/v4.9.0 · 01.01.2027 21:02 UTC
Technische Prüfung für getrennte TEST-Auslieferung abgeschlossen. Stand 972851b mit Spielcode d41f878, Basis f48bd55. [Prüfbericht](reports/v4.9.0/TESTBERICHT.md) und [Fortschritt](reports/v4.9.0/FORTSCHRITT.md) mit Umfang, Laufzeiten und Reproduktion. Seit der Unterbrechung nur Prüfungen und Dokumentation geändert. Dreijahreslauf 4801 DE abgeschlossen. Aktive und abgeschlossene JSON-Karrieren direkt und über 4800 in Chromium und WebKit, vier neutrale Pakete und Updates geprüft. Standardton bestanden, WebKit bei künstlicher Decoderablehnung offen. Keine Privatpaket- oder iPhone-Abnahme.
Archiv backups/FC_Manager_27_v4.9.0.zip mit dieser Übergabe. Vor Fortsetzung [Auslieferungsnachweis](https://github.com/rublmc/FCM-TEST/blob/dev/v4.9.0/reports/v4.9.0/VEROEFFENTLICHUNG.md) für Commit, SHA und HTTPS prüfen. Fehlt er, vorhandenes Archiv, Pages-Lauf und öffentlichen Vergleich prüfen und nur fehlende Schritte nachholen. Danach Michis persönliche Abnahme abwarten. 4800 separat veröffentlicht. LIVE 4.7.1 unverändert, keine Folgeversion. Frühere Zwischenstände nachfolgend historisch.

# AKTUELLER WIEDEREINSTIEG – Codex-Unterbrechung · 01.01.2027, 19:53 MEZ
**Status: 4.8.0 technisch geprüft und separat veröffentlicht; 4.9.0 in Arbeit, Codex wegen Kontingentlimit unterbrochen. Keine erneute Entwicklung ab 4.8.0.**

## Gesicherter Stand
- LIVE `rublmc/FCM` main: **4.7.1 / 4701g**, Commit `522e204bbbe972e0f40eef878f294d6790b9aeb8`. [LIVE-Spiel](https://rublmc.github.io/FCM/start.html) · [Releasebericht](reports/v4.7.1/live/LIVE.md). Persönliche Abnahme 12/12 laut Michi; die technische Browserprüfung ist davon getrennt. Nur diese Version und ihre 140 bereits freigegebenen Motive sind LIVE-freigegeben.
- Letzter öffentlicher TEST: **4.8.0 / 4800**, [Spiel](https://rublmc.github.io/FCM-TEST/test-v4800/), geprüfter Spielcode `dd13abf`, Archivcommit `5d2890ef8b4dbf71fb546f297e0f85d2ddf52247`, Pages-Commit `aa31d77ba1469891111541c581e4961bab0e5177`. [Veröffentlichungsnachweis](reports/v4.8.0/VEROEFFENTLICHUNG.md) · [ZIP](https://raw.githubusercontent.com/rublmc/FCM-TEST/5d2890ef8b4dbf71fb546f297e0f85d2ddf52247/backups/FC_Manager_27_v4.8.0.zip), 4.610.420 Bytes, SHA-256 `e7d38c4bd882369ebfa0a85f6d5e91ba52cde0f56cd6c33f9bf64b37b3bc6d73`.
- Aktive Entwicklung: **4.9.0 / 4900**, `dev/v4.9.0`, `candidates/v4.9.0`. Ausgang `f48bd55` nach 4800, letzter gesicherter Code- und Prüfcommit `d41f878f8abe652eb98f3bad6002270bd6205669` (16:53:45 UTC). [Fortschritt](reports/v4.9.0/FORTSCHRITT.md). Diese Dokumentationsaktualisierung ist kein neuer Spielcode-Stand.
- Codex-Lauf um 16:54:48 UTC durch Kontingentlimit beendet. Keine nach diesem Commit gesicherten Testergebnisse, kein bestätigtes 4900-ZIP und keine 4900-TEST-Auslieferung. Lokale, möglicherweise weiter gelaufene Tests gelten erst nach Prüfung ihrer tatsächlichen Ausgaben als bestanden. Keine automatische LIVE- oder Folgeversion.

## Bereits nachgewiesen (nicht pauschal wiederholen)
**4800:** KI-Kaderbedarf, Transfer/Leihfenster, Gehaltsgrenzen, Nachwuchs, Rotation, Weiterbildung und Bauplanung im bestehenden Modell. Keine Stärkeboni. [Testbericht](reports/v4.8.0/TESTBERICHT.md) und [Vergleich](reports/v4.8.0/VERGLEICH.md): 16 Saisonabschlüsse in neutralen Vergleichsläufen DE/BR, keine Unterbesetzung der vier geprüften Positionsgruppen; unterschiedliche wirtschaftliche Ergebnisse, keine allgemeine Balancegarantie. Fokus, aktive/abgeschlossene 4701g-JSON-Kopie, vier neutrale Pakete, Update/Mehrfenster/Offline in Chromium und WebKit, 184 öffentliche Spieldateien und 140 Bilder geprüft; ZIP-Integrität und SHA dokumentiert. Physische iPhone-Abnahme für 4800 offen. Keine private Karriere geprüft.

**4900:** Spieltag zuerst, drei höchste dringende Aufgaben, vollständige Aufgabenliste, wichtige ungelesene Nachrichten mit sicherer Navigation, keine veralteten Auftragsangebote, keine doppelten Anzeigeereignisse. Co-Trainer-Verfügbarkeit unter Erhalt der manuellen Aufstellung; Schnellziele validiert, Kalender-Präsenztermine, Stimmungsgründe, Karriere-/Auf- und Abstiegshistorie/Pokalwege. Vertragssuche nutzt Ligareihenfolge einmal je Liga/Aufruf. Laut gesichertem Fortschrittsbericht: Syntax, Rotation und Alltagsablauf inkl. Vereinswechsel, Rückkehr und Nationalteam; direkte aktive und abgeschlossene JSON-Kopien aus 4701g und 4800 in beiden Browsern geprüft. Regulärer neutraler WAV-Pfad (Sound 242) in Chromium/WebKit erfolgreich; künstlich erzwungene Decoderablehnung nur Chromium erfolgreich. In WebKit bleibt die Ersatzwiedergabe bei 0 s, auch ohne Mixer; Standardpfad nicht ändern, bekannte Einschränkung ausdrücklich dokumentieren. Keine vollumfängliche persönliche iPhone-Prüfung.

## Exakter nächster Arbeitsschritt
1. Remote-HEAD, `AGENTS.md`, diese Übergabe und den 4900-Fortschrittsbericht lesen. Prüfen, ob ein anderer Auftrag weitergelaufen ist. Auf dem ursprünglichen Codex-Computer zuerst vorhandene Prozesse/Endzeilen und Logs `/tmp/final49de`, `/tmp/chain49-*`, `/tmp/49-update-*` prüfen. Bei anderer Umgebung oder fehlenden Logs nur fehlende Nachweise neutral reproduzieren (keine alten Karrieren löschen).
2. Der zuletzt angekündigte Codex-Schritt war die **aufeinanderfolgende Migration aktiver und abgeschlossener Karrieren 4701g → 4800 → 4900**. Ergebnisse aus `chain.cjs` für Chromium und WebKit verifizieren; nicht aus dem direkten Import auf Erfolg der Kette schließen. Die verbleibenden Karriere-/Saisonläufe (u. a. `career.cjs 4900 4801 DE 0 3`) anhand vorhandener Logs/Seeds auswerten. Vorliegende valide Nachweise wiederverwenden.
3. Fehlende gezielte 4900-Update-/Offline-/Paket-/Speicherschutz-, UI-/Smartphone-, Langzeit- und Performance-Prüfungen abschließen. Vorhandene Skripte unter `reports/v4.9.0/` verwenden (`day.cjs`, `career.cjs`, `chain.cjs`, `perf.cjs`, `audio.cjs`, `update.cjs`); Parameter und Prüfserver aus den Skripten/4800-Berichten abgleichen. Nur belegte Probleme beheben. Unter paralleler Last keine iPhone-Werte oder garantierte Geschwindigkeits-/Balanceverbesserungen behaupten.
4. Verbindliche Qualitätssicherung auch künftig: Ponytail-Projektregeln, ESLint (geänderte Module), fast-check (betroffene fachliche Invarianten, feste Seeds und Replay), Playwright Chromium/WebKit und lokaler redigierter Gitleaks-Scan. Vorhandene Nachweise übernehmen; für 4900 nicht belegte Prüfungen gezielt nachholen. Lighthouse/DevTools nur bedarfsgerecht; keine neuen Konten, API-Schlüssel, Credits oder Laufzeitabhängigkeiten. Ergebnisse und Grenzen, nicht geschätzte Einsparquoten, dokumentieren.
5. Erst nach technischer Prüfung: 4900-Testbericht, Performance, SOLL/IST, Fortschritt, Übergabe und Veröffentlichung dokumentieren. Eigenes `backups/FC_Manager_27_v4.9.0.zip` mit aktueller Übergabe, SHA-256, Wiederherstellbarkeit und Dateiidentität prüfen. Separates `test-v4900/` samt getrenntem Speicher/Cache/Scope und Schutz der vier importierbaren Pakete veröffentlichen und öffentlich über HTTPS/Offline/Update verifizieren. Vorlagen/Archivverfahren aus 4800 nutzen. 4800- und ältere Archive unverändert lassen. Persönliche Abnahme und ausdrückliche LIVE-Freigabe durch Michi abwarten.

**Abgrenzung:** Ausschließlich FCM-TEST; LIVE nur lesend. Fußball als Kern, zusätzliche Finanz-, Bildungs- und Privatlebenmodule freiwillig; keine neuen Aufgaben ohne Auftrag, kein Multiplayer und keine Credit-Käufe. Private Medienpakete (inkl. Sound 2.1) und Spielstände geschützt. Bestehende Regeln, frühere Nachweise und Historie folgen vollständig.

---

# TEST 4.9.0 · Build 4900 · 01.01.2027 · dev/v4.9.0 · 16:54 UTC
Ausgang f0ccfef. Aktueller [Fortschritt](reports/v4.9.0/FORTSCHRITT.md). Änderungen kernel.js, match.js, sw.js und Tests unter reports/v4.9.0. WebKit-WAV bei künstlicher Decoderablehnung offen. Vor Wiederaufnahme /tmp/final49de (career.cjs 4900 4801 DE 0 3), /tmp/chain49-* und /tmp/49-update-* prüfen. Weiter mit Performance, Sicherheitsprüfung und Archiv. LIVE unverändert. Ältere Stände folgen.

# TEST 4.9.0 · Build 4900 · 01.01.2027 · dev/v4.9.0
Ab f48bd55 nach bestätigtem 4800-TEST. [Fortschritt](reports/v4.9.0/FORTSCHRITT.md). Erster Zwischenstand Kandidat, noch kein Archiv. Weiter mit Karrierewechsel, Direktwegen, Langzeitdaten, Leistungsprüfung und WebKit. LIVE unverändert. Historie folgt.

# TEST 4.8.0 · Build 4800 · 01.01.2027 · dev/v4.8.0
Technische Zwischenprüfung bestanden. Kandidat dd13abf, Nachweise ab f558813. [Prüfbericht](reports/v4.8.0/TESTBERICHT.md) und [Vergleich](reports/v4.8.0/VERGLEICH.md). Kaderplanung, Leihen, Gehaltsprüfung, Vertragsbedarf, Nachwuchs, Rotation, bezahlte Kurse und bedarfsgerechte Bauplanung im bestehenden Modell. Keine Änderung der Spielstärken. 16 Saisonabschlüsse, Chromium und WebKit, vier neutrale Pakete und 4701g-Kopien inkl. Karriereende. Keine physische iPhone-Prüfung. Programmarchiv backups/FC_Manager_27_v4.8.0.zip. [Status der TEST-Auslieferung](https://github.com/rublmc/FCM-TEST/blob/dev/v4.8.0/reports/v4.8.0/VEROEFFENTLICHUNG.md) vor Wiederaufnahme prüfen. Danach 4.9.0 gemäß Auftrag. LIVE 522e204 unverändert. Ältere Zwischenstände unten.

# 4.8.0 TEST · 4800 · 01.01.2027 · dev/v4.8.0 · Prüfstand 16:08 UTC
Aktueller Spielcode dd13abf. [Testbericht](reports/v4.8.0/TESTBERICHT.md) und [Fortschritt](reports/v4.8.0/FORTSCHRITT.md). Chromium und WebKit bestanden für Fokus, Migration aktiv und abgeschlossen, vier neutrale Pakete, Update und Offline. Laufende Matrix in /workspace/f48, lokale Protokolle /tmp/ref1 und /tmp/ref2 (4701g), /tmp/final48de und /tmp/final48br (4800). Vor Neustart Prozesse und Endzeilen prüfen. Weiter mit 3/5-Saisonvergleich und Leistungsprüfung. Noch keine Freigabe, kein ZIP. Erst nach bestandener technischer Prüfung separat TEST bereitstellen. 4.9.0 wartet. LIVE 522e204 unverändert. Historie folgt.

# 4.8.0 TEST · 4800 · 01.01.2027 · dev/v4.8.0
Aktuell nach ea3df4d. Nachwuchs, Vertrag, Bank, Investition und Kurse siehe Fortschritt. Chromium focus bestanden. Weiter mit Migration, WebKit und vollständiger Matrix. Keine Freigabe.
Ausgang 585cf3b / 4701g. Markt und Kaderplanung im ersten Zwischenstand, siehe [Fortschritt](reports/v4.8.0/FORTSCHRITT.md). Vergleich mit neutralen Seeds 4801 DE 0 fünf Saisons und 4802 BR 1 drei Saisons läuft. Kein Ergebnis vorwegnehmen. Weiter mit Auswertung, Rotation, Personal und Wirtschaft, Migration und Browserprüfungen. Kein ZIP, keine Abnahme, 4.9.0 gesperrt. LIVE 522e204 unverändert.

# Auftragsoptimierung nach Dizzy Dot – 01.01.2027
Michi bestätigt kompakte referenzbasierte Aufträge gemäß AGENTS.md. Fachlicher Umfang 4.8.0/4.9.0 bleibt erhalten. Nur relevante Code- und Testabschnitte lesen, bei Abhängigkeiten erweitern. Modell Sol Mittel für vergleichbare Messungen, Nutzerwerte vor/nach und Rahmenbedingungen dokumentieren; keine geschätzten Einsparquoten. Keine LIVE-Freigabe.

# Beauftragte gemeinsame Roadmap 4.8.0 / 4.9.0 – 01.01.2027

Michi beauftragt beide Versionen gebündelt, sequenziell in FCM-TEST mit getrennten versionierten Kandidaten und ZIPs; keine LIVE-Freigabe. Basis LIVE 4.7.1 gemäß nachfolgendem Releasebericht. Vor Beginn Remote und parallele Aufträge prüfen. Dauerhafte Richtung von Dizzy Dot: Fußball als Kern, freiwillige Finanz-/Bildungs-/Privatlebenmodule, normaler iPhone-Spieltag ohne diese Module, Routine delegierbar, relevante Aufgaben und sichere Schnellaktionen priorisieren. Qualität statt Quantität.

4.8.0: vorhandene KI-Entscheidungen analysieren und gezielt verbessern: Kaderbedarf/Positionen/Alter/Verträge/Finanzen, Transfers und Leihen mit Empfangsfenstern, Aufstellung/Rotation/Belastung, Trainerwechsel und Angebote (Verein/Nationalteam), Personal/Nachwuchs, realistische Vereinsbudgets ohne künstliche Vorteile. Bestehende Systeme nutzen, keine neue KI-Infrastruktur. Entscheidungsgründe und neutrale Vergleichsmetriken, mehrere Seeds und repräsentative Ligen, gezielte 3/5-Saison-Prüfungen; bei konkreten Auffälligkeiten längere Läufe. Keine pauschalen Stärkeboni oder Geldgeschenke.

4.9.0: auf geprüftem 4.8.0-Kandidaten aufbauen. Fußballalltag und Langzeitmotivation durch relevante Nachrichten, nachvollziehbare Karriere-/Vereinsentwicklung, Aufgabenpriorisierung, sichere Delegation und Schnellaktionen, kompakte Smartphone-Bedienung, bestehende Statistik/Historie und gezielte Balance-/Performancekorrekturen verbessern. Freiwillige Nebenmodule nicht erzwingen, keine zusätzlichen Pflichtaufgaben, kein neues Designsystem. Beobachtungspunkte Weiterbildungskosten, mehrjährige Vereinswechsel, KI-Wirtschaft, Speicherwachstum und bekannte WAV-Grenze prüfen, nur nachgewiesene Probleme beheben. Keine Datenpaket-Neuerstellung, kein Multiplayer, keine neuen Kosten.

Je Version: vorhandene Nachweise nutzen, nur neue/betroffene Mechanismen prüfen, neutrale Fixtures, Chromium/WebKit, Smartphone 320/375/390/430 und PC, Migration/JSON/vier Pakete/Offline/Update, keine horizontalen Überläufe, Bank 10 und identische Live-Aufstellung schützen. Bestehende Werkzeugregeln (Ponytail ohne Hooks, Playwright, lokales Lighthouse, DevTools nur Bedarf, Gitleaks redigiert, SkillSpector getrennt --no-llm nur bei Fremdskills) gelten. Fortschritt und Übergabe je Paket, separate ZIPs FC_Manager_27_v4.8.0.zip und FC_Manager_27_v4.9.0.zip mit aktueller Übergabe, SHA256, getrennte TEST-Speicher, alte Archive erhalten. 4.8.0 technisches Gate vor 4.9.0; bei wesentlichen Fehlern stoppen. Persönliche Abnahme und ausdrückliche LIVE-Freigabe bleiben erforderlich. Planung, noch keine Implementierung. Konkrete zusätzliche neuere Wünsche aus Dizzy Dot, falls im Repo dokumentiert, vor Umsetzung abgleichen; bei Widerspruch Rücksprache.

# LIVE 4.7.1 / Build 4701g veröffentlicht · 01.01.2027

Michi hat die Veröffentlichung ausdrücklich freigegeben und am 01.01. um 16:28 MEZ die vorhandenen 140 Motive einschließlich möglicher Markenmerkmale/Schriftzüge ausdrücklich auch für LIVE bestätigt. Keine rechtliche Unbedenklichkeitszusage. Persönliche Abnahme 12/12 laut Michi; bereits bestandene Prüfungen nicht vollständig wiederholt.

LIVE rublmc/FCM main `522e204bbbe972e0f40eef878f294d6790b9aeb8`, [Spiel](https://rublmc.github.io/FCM/start.html), [Pages-Lauf 53159262788](https://github.com/rublmc/FCM/actions/runs/53159262788) erfolgreich. [LIVE-Bericht mit Reproduktionsskripten](reports/v4.7.1/live/LIVE.md). Rückfallbranch `backup/live-v4.7.0-before-v4.7.1` auf `49135676a7762ba343f2bb5e8f48d8c6041a1c7f`, altes LIVE-ZIP unverändert und bytegleich geprüft. TEST-Code `a3b278e55e6d514929bbc4d172d969287337c755`, Archiv `a2daddee765a3e5be38bf446f3f8b77694068862`, SHA-256 `53ee59c7b4cf83848cd1cd4a88dd50e94a9b6b1ba6fd4fc6a1b73b303a59c4d6`, TEST unverändert. Direkte LIVE-Migration 4.7.0 → 4.7.1, unabhängige JSON-Kopie, vier neutrale Pakete, Update-/Speicher-/Mehrfensterschutz sowie Offline in Chromium/WebKit bestanden. Gezielte Leih- und Transferprüfungen DE/EN/BR/US mit unterschiedlichen Fenstern, einmaliger Gebühr und Gehaltsaufteilung, Rückkehr und gespeichertem Vorvertrag beim Saisonübergang in beiden Engines bestanden; gemeinsame Weltsaison gemäß SAISON.md, keine lückenlose Simulation aller Kombinationen. Keine Balanceänderung.

Öffentliche HTTPS-Dateiidentität, 140 WebP offline dekodiert, neue Karriere, Aktienmarkt und Trainerprofil, Update und Offline-Neustart in beiden Engines geprüft. Worker-Revision `577f36a4599de6c5`. Keine private Karriere, Originalpakete oder physisches iPhone unabhängig getestet; persönliche Abnahme von Michi dokumentiert. [LIVE-ZIP](backups/live/v4.7.1/FC_Manager_27_v4.7.1.zip), SHA-256 daneben; aktuelle Übergabe enthalten. Keine privaten Daten oder Quellbildbögen veröffentlichen.

**Dauerhafte Entwicklungsrichtung:** Qualität statt Quantität; Fußball als Kern, zusätzliche Finanz-, Bildungs- und Privatlebenmodule freiwillig. Ein normaler iPhone-Spieltag muss ohne Benutzung von Privatvermögen, Aktien oder Bildung möglich bleiben. Routine delegieren, relevante Aufgaben und sichere Schnellaktionen priorisieren. Bei neuen Konzepten reale Rollen, Vertretungen, Termin-/Saisonkonflikte und plausible Wechsel prüfen; nur erforderliche Änderungen/Prüfungen. Keine neuen Kosten oder Multiplayer, keine weitere LIVE-Veröffentlichung ohne Michis ausdrückliche Freigabe. Jedes neue ZIP muss die aktuelle Übergabe enthalten; alte Archive bewahren. Historische Stände unten.

# Persönliche Abnahme und bedingter LIVE-Auftrag 4.7.1 – 01.01.2027

Michi meldet für TEST 4701g alle 12 persönlichen Abnahmepunkte bestanden: JSON-Kopie, Kalender/Tageszeitfenster, Veranstaltung buchen/verschieben/absagen, Trainer- und Sprachkurs, Personalweiterbildung, selektive Aufstellungsvorschläge, Spielstart/Live-Aufstellung, Einstellungen, Fahrzeug-/Uhrenmarkt, Kauf/Bild im Besitz, Speichern/Laden, Offline-Start. Nutzerbericht, keine unabhängige Geräteprüfung.

Bedingte LIVE-Veröffentlichung beauftragt: aktuellen Stand prüfen, gezielte internationale Leih-/Registrierungsprüfung und relevante Regressionen; keine vollständige Wiederholung gültiger Tests. Bildfreigabe bisher nur TEST; erkennbare Marken/Schriftzüge vor LIVE durch geeignete markenfreie Motive ersetzen oder ausdrückliche separate Entscheidung von Michi einholen. Bei wesentlichen Fehlern, ungeklärter Bildfrage oder fehlender Integrität keine LIVE-Änderung. Geänderte Motive/Funktionen gezielt nachprüfen und bei wesentlicher Abweichung erneut abnehmen lassen. Langfristige KI-Balance, Trainerwechsel und Weiterbildungskosten als dokumentierte Beobachtungspunkte, keine ungefragte Erweiterung. Vor LIVE aktuellen LIVE-Stand und Backup prüfen, isolierte Speicher/Migration, vier Importpakete, Update und Offline schützen; Release-ZIP mit aktueller Übergabe, SHA256, öffentliche Dateiidentität und Rollback dokumentieren. Qualität statt Quantität. Dieser Eintrag ist Planung und Nutzerabnahme, kein Veröffentlichungsnachweis.

# 4.7.1 TEST · 4701g · dev/v4.7.1
Qualität statt Quantität. Nur FCM-TEST. Basis 7abde11, Spielcode a3b278e55e6d514929bbc4d172d969287337c755 in candidates/v4.7.1-4701g. Nach Michis ausdrücklicher Motivfreigabe sind die zuvor offenen 40 Fahrzeuge und zehn Uhren übernommen. 140 WebP mit 2.997.216 Bytes. Enthält Embleme bzw. Schriftzüge, keine Zusicherung der Markenfreiheit. [Zuordnung, Migration, Inventar und Browserprüfung](reports/v4.7.1/bilder/README.md). [TEST-Auslieferung, Archiv und aktueller Prüfstatus](reports/v4.7.1/bilder/VEROEFFENTLICHUNG.md). Getrennter Speicher, JSON-Kopie importieren. Stände 4701 und 4701f sowie Archive erhalten. Nach Remote-Abgleich verbleibende [fachliche Prüfgrenzen](reports/v4.7.1/final/TESTBERICHT.md) und iPhone-Abnahme beachten. Keine LIVE-Freigabe.

## Historischer Stand vor der Bildfreigabe

# 4.7.1 TEST · Revision 4701f · dev/v4.7.1 · Teilabnahme

Qualität statt Quantität. Alle bisherigen Regeln bleiben gültig. Nur rublmc/FCM-TEST. Keine LIVE-Arbeiten. Vor Fortsetzung Remote abgleichen. Ausgangspunkt 1dc7e53, Spielcode 3771243f7f1fcf0807151caa57021318640c880d in candidates/v4.7.1-final. Build 4701 und dessen Archiv unverändert lassen. Eigener TEST-Speicher, Karrieren als JSON-Kopie übernehmen.

[Fortsetzungsauftrag](reports/v4.7.1/final/AUFTRAG.md) · [Fortschritt](reports/v4.7.1/final/FORTSCHRITT.md) · [Technik](reports/v4.7.1/final/TECHNIK.md) · [Saison und Transferfenster](reports/v4.7.1/final/SAISON.md)

Modellprofile für alle 20 im neutralen Prüfstand angebotenen Länder, Kalenderjahr für BR, US und NO. Bestandssaisons bleiben erhalten. Empfangsverband für Registrierungen beachten. Kurse mit einem Pflichttermin und flexibler Lernphase, erneute Konfliktprüfung vor Zahlung, kostenlose Verlegung. Vertretung durch Co- oder Konditionstrainer. Private Sponsorentreffen wirken auf die Verlängerungsverhandlung ohne Sonderzahlung. Höchstens vier ungeplante Co-Ausfälle je Saison mit 35 Tagen Abstand. Paket 72 unverändert.

[Prüfbericht](reports/v4.7.1/final/TESTBERICHT.md) · [Balance](reports/v4.7.1/final/BALANCE.md) · [Performance](reports/v4.7.1/final/PERFORMANCE.md). Chromium und WebKit bestanden visits und roll einschließlich Ruhestandsimport und Saisonstichproben. Beispiel ab Projektstamm mit lokalem Prüfserver gemäß Bericht `bash reports/v4.7.1/final/run.sh visits webkit`. Node 24.22.3, Playwright 1.57, Chromium 156.0.8078.79, WebKit 2227, Lighthouse 13.9.1, Gitleaks 8.30.1. Fünf isolierte Profile mit je 170 vereinfachten Spielen ergaben je 279 Punkte. Keine belastbare Grundlage für KI-Finanzänderungen. Internationale Leihen, KI, langfristige Wechsel und Teilnehmerkombinationen nicht lückenlos geprüft. Physisches iPhone offen.

**Nächster Schritt** nach Prüfung des [Veröffentlichungsstands](reports/v4.7.1/final/VEROEFFENTLICHUNG.md) ist die Klärung markenfreier Motive. [Bestand und geprüfte Nachlieferung](reports/v4.7.1/final/BILDER.md) mit 90 übernommenen WebP und 2.018.418 Bytes. Alle 60 Kandidaten geprüft und wegen Markenrisiken bzw. unklaren Einzelmotiven zurückgestellt. Keine erneute Anforderung desselben ZIPs. 40 Fahrzeuge und 10 Uhren offen. Danach ID-Migration, Offline- und Größenprüfung sowie offene Regressionen. Separates Archiv FC_Manager_27_v4.7.1-final.zip für den Teilstand, keine vollständige Abnahme. Bestehende Archive nie überschreiben.

## Bisherige Übergabe

# 4.7.1 TEST · Build 4701 · dev/v4.7.1 · Teilstand ohne LIVE-Freigabe
Qualität statt Quantität gilt dauerhaft. Vor jeder Erweiterung reale Zuständigkeiten, Verfügbarkeit, Vertretung, Teilnehmer- und Terminkonflikte, Saisonphasen, Verein und Nationalteam, Wechsel, KI, sportliche und finanzielle Langzeitfolgen, Migration, Offline-Betrieb, Smartphone und Leistung prüfen. Bestehende Mechanismen bevorzugen. Nur tatsächlich wirksame, sinnvoll integrierte und gezielt geprüfte Funktionen als fertig melden. Bei grundlegenden fachlichen Konflikten Rücksprache halten.

Basis 656daab750c636c81a5a29f895e64f53563344a5 mit Paket 72, Spielcode 0da64d4bff15cebb0bdcbb33d5eaf53b5ad340fc. Vor Fortsetzung Remote prüfen. [Veröffentlichungsstand und Archiv](reports/v4.7.1/VEROEFFENTLICHUNG.md) und [Fortschritt mit Wiedereinstieg](reports/v4.7.1/FORTSCHRITT.md) zuerst lesen. Kandidat candidates/v4.7.1. Vorversionen unverändert lassen. Keine privaten Quellen veröffentlichen.

Vier Pfade, Sprachen und Lizenzen in development.js und personal.js, Mitarbeiter, Agenda und Training in kernel.js. Einstellungsgruppen in career.js, Kalender und selektive Rotation in match.js. 90 von 140 Objektmotiven integriert. Fahrzeuge und Uhren wegen Markenrisiken ausstehend. Die frühere Planung unterhalb dieses Abschnitts ist historisch. Bei jedem künftigen Modul sichere Schnellaktion über routes.js prüfen.
 
[Technik](reports/v4.7.1/TECHNIK.md) · [Auftrag](reports/v4.7.1/AUFTRAG.md) · [Prüfungen, Befehle und offene Fälle](reports/v4.7.1/TESTBERICHT.md) · [Messwerte](reports/v4.7.1/PERFORMANCE.md). Node 24.22.3, Playwright 1.57, Chromium 156, WebKit 2227, Lighthouse 13.9.1, Gitleaks 8.30.1. rules.mjs, ui.cjs, integration.cjs und rotation.cjs erfolgreich, WebKit-Profil nach Speicherengpass auf temporäres Laufwerk gelegt. Einstellungen, Karriereimport, Speicherschutz, Offline und Anpfiff stichprobenartig geprüft. Offene Präsenztermine, Kalenderjahresligen, Langzeitwirkung und Bildbestand vor Vollabnahme klären. Keine eigenständige LIVE-Veröffentlichung.
 
## Historische Planung
## Ergänzung zum Auftrag 4.7.1 – Aufstellungsvorschläge des Co-Trainers

In der Spielvorbereitung jeden vorhandenen Aufstellungsvorschlag einzeln auswählen/abwählen und gemeinsam bestätigen können. Ausgangs- und Zielspieler, Position und tatsächlichen Vorschlagsgrund anzeigen. Standardmäßig keine ungefragte Übernahme; alle/keine auswählen, abbrechen ohne Änderung. Abhängige Positionswechsel als atomare Gruppe behandeln, Konflikte und Einsatzberechtigung vor Übernahme prüfen. Nur bestätigte Änderungen anwenden; manuelle Aufstellung, Formation, Bank (10 Plätze), Kapitän, Standards und Taktik ansonsten erhalten. Keine doppelte Spielerzuordnung; Vorschläge bei verändertem Kader/Aufstellung erneut validieren. Spielvorbereitung und Live-Aufstellung müssen übereinstimmen. Bestehende Co-Trainer-Logik wiederverwenden, gezielte Tests für Einzel-/Mehrfachauswahl, Ablehnung, Konflikte, Speichern/Laden und Spielstart. Smartphone-Hochformat. Noch nicht implementiert.

# Beauftragte Planung 4.7.1 · 01.01.2027 · noch nicht implementiert

Dauerregel von Michi: Qualität statt Quantität. Jede Erweiterung auf realistische Zuständigkeiten, Vertretungen, zeitliche/personelle Konflikte, Saisonphasen, sportliche/finanzielle Wechselwirkungen, KI, Migration und einfache Smartphone-Bedienung prüfen. In AGENTS.md übernehmen. Keine parallelen Systeme, keine unnötigen Funktionen. Nur TEST; LIVE erst ausdrücklich freigegeben.

4.7.1: vier Trainerlehrgänge (Taktik & Spielanalyse, Training & Nachwuchs, Mannschaftsführung, Management & Medien), jeweils Grund/Aufbau/Experte, nur nächste Stufe, relative fachbezogene Boni 2/4/6%, nicht kumulativ, keine direkten Ergebnis- oder Stärkeboni. Sprachkurse 1/3/5% begrenzter Zufriedenheitseffekt bei gemeinsamer Sprache, höchster zutreffender Bonus, keine Nachteile ohne Sprache. Integration, Motivation, Trainerangebote, persönliche Verhandlungen, B/A/Pro-Lizenzen als Auszeichnungen, rollenbezogene Personalweiterbildung aus Vereinskonto; Managerbildung privat. Alte Abschlüsse und laufende Kurse erhalten. Gemeinsame Bonusgrenzen und gezielte Balanceprüfung.

Kalender: Monat/Woche/Liste, Filter, Vormittag/Nachmittag, ganztägig/mehrtägig, freie Slots direkt buchen, verschieben/absagen, Kosten/Nutzen/Teilnehmer vor Bestätigung, Erinnerungen, bestehende Veranstaltungen und Fristen zusammenführen. Konflikte anhand benötigter Personen/Ressourcen statt globaler Sperre. Persönliche Termine parallel zum Training zulässig, Co-Trainer übernimmt normalen Plan ohne pauschalen Nachteil; andere geeignete Vertretung prüfen. Keine persönlichen Termine während selbst betreuter Pflicht- oder Freundschaftsspiele; Club/Nationalteam-Konflikte und nachträgliche Spielverlegungen berücksichtigen. Mehrwöchige Kurse nicht pauschal als ganztägige Abwesenheit. Seltene humorvolle Co-Trainer-Ausreden (Ziel 40 gute Varianten, ca. 2–4 ungeplante Abwesenheiten/Saison als Prüfwert), stabil gespeichert, keine Wiederholungen oder willkürliche Trainingsausfälle. Saisonvorbereitung, Winterpause, Rückrundenvorbereitung, Sommerpause, unterschiedliche Ligakalender und internationale Termine gezielt prüfen; keine pauschalen deutschen Saisonphasen. Einstellungen vollständig in einklappbare Kategorien, alle öffnen/schließen, Zustand merken, keine Funktion verlieren.

Privatleben-Bilder wieder Bestandteil 4.7.1: 140 WebP direkt im Spiel, 40 Immobilien/40 Fahrzeuge/je 10 Uhren, Schmuck, Kunst/je 15 Boote und Sammlerstücke, maximal 8 MB gesamt, 80 KB je Datei, stabile IDs, offline, lazy loading, keine Marken oder erkennbaren realen Fahrzeugdesigns. Bildbögen im Chat inzwischen generiert (222 Kandidaten laut Planung), tatsächliche Dateien/Qualität noch nicht verifiziert, Zuschnitt/Kompression/Integration offen. Kein fünftes Paket. Fehlende Bilder als Blocker melden, nicht als vollständig ausgeliefert ausgeben.

Vor Beginn Remote-HEAD, AGENTS, vorhandenen Code und Werkzeuge prüfen; vorhandene 4.7.0 Nachweise nutzen, nur neue/betroffene Mechanismen testen. Vollständigen Auftrag und Fortschritt sichern, Übergabe in GitHub und jedem neuen ZIP, alte Archive unverändert. Keine Programmierung oder Veröffentlichung durch diesen Planungseintrag. Historische Angaben unten bleiben erhalten; frühere Aussage „keine Folgeversion beauftragt“ ist durch diesen Eintrag überholt.

# LIVE 4.7.0 / Build 4700 veröffentlicht · 01.01.2027

Michi hat die Veröffentlichung ausdrücklich freigegeben. LIVE rublmc/FCM main `49135676a7762ba343f2bb5e8f48d8c6041a1c7f`, [Spiel](https://rublmc.github.io/FCM/start.html), [Pages-Lauf 53066273681](https://github.com/rublmc/FCM/actions/runs/53066273681) erfolgreich. [LIVE-Bericht](reports/v4.7.0/LIVE.md). Rückfallbranch `backup/live-v4.5.5-before-v4.7.0` exakt auf `09b46b04db2e1c3f184115c2f040083fbf5cbf80` (4.5.5), vorhandenes LIVE-ZIP geprüft und unverändert. TEST-Code `22f4e7dcdcd38d6013f3dc9ef8718f0867da7849`, Archiv `cb7da377a83d6f7be062feaa3cb1c8164af6d658`, SHA-256 `ce748903b0a33cdccc40388a7cc2f28a3a92b12ba7d94a06852dccb5d672a6f4`, TEST unverändert. Direkte LIVE-Migration 4.5.5 → 4.7.0 mit unabhängiger JSON-Kopie und vier neutralen Paketen, Update-, Schreibschutz-, Mehrfenster- und Offline-Prüfungen in Chromium und WebKit bestanden. Öffentliche HTTPS-Dateiidentität, neue Karriere, Aktienmarkt und Trainerprofil, Update und Offline-Neustart in beiden Engines bestätigt. Worker-Revision `46c1a748dc6249ac`. Keine private Karriere, Originalpakete oder physisches iPhone getestet; bekannte WAV-Einschränkung bleibt offen. Neues [LIVE-ZIP](backups/live/v4.7.0/FC_Manager_27_v4.7.0.zip), SHA-256 daneben; aktuelle Übergabe enthalten. Keine privaten Daten oder Medien veröffentlichen.

4.6.0 Personal-/Spieler-/Sponsorvertragsverlängerungen und Privatkonto, 4.7.0 Anlage-, Karriere- und Bildungsfunktionen, sechs Schnellaktionen. [Technische Regeln](reports/v4.7.0/TECHNIK.md), [TEST-Bericht](reports/v4.7.0/TESTBERICHT.md), [persönliche Prüfliste](reports/v4.7.0/ABNAHME.md). Bei neuer Aufgabe Remote-HEAD und Regeln in AGENTS.md zuerst prüfen, vorhandene Nachweise nutzen. Entwicklung nur TEST, LIVE nur ausdrückliche Freigabe. Jedes neue ZIP muss die aktuelle Übergabe enthalten; keine alten Archive überschreiben. Keine Folgeversion beauftragt. Privatleben-Bilder zurückgestellt, Multiplayer zurückgestellt. Historische Stände unten.

## TEST 4.7.0 · Build 4700 · dev/v4.7.0
Basis 14c29cc, Investitionen d3ed94e, Karriere und Navigation 7e885f8, geprüfter Spielcode 22f4e7d. [Aktueller Archiv-, Download- und HTTPS-Status](https://github.com/rublmc/FCM-TEST/blob/dev/v4.7.0/reports/v4.7.0/VEROEFFENTLICHUNG.md). [Regeln und Datenmodell](reports/v4.7.0/TECHNIK.md) · [Prüfung](reports/v4.7.0/TESTBERICHT.md) · [Messwerte](reports/v4.7.0/PERFORMANCE.md) · [Wiedereinstieg](reports/v4.7.0/UEBERGABE.md).

A–T lokal integriert und gezielt geprüft. Gemeinsames Karriere-Wallet, separate deterministische Wochenkurse, bestätigte Anlagen, Dividenden und persönliche Verträge. Sprachen und Bildung ohne Spielbonus. Doppelt bestätigter Ruhestand sperrt Spielbetrieb. Keine Umstellung der Vereinsbalance. Drei private Zehnjahresprofile, Chromium/WebKit mit 320 bis 1280 px, 4600-Migration, JSON, Monats- und Saisonübergang, Fenster- und Updateprüfung bestanden. Keine echte iPhone-Prüfung. WebKit-Klick zunächst Zeitlimit, danach bestanden. Keine allgemeine Beschleunigung belegt. Sechs lokale Schnellaktionen je Installation, Einstellungen anderer TEST-Pfade bleiben getrennt.

Node 24.22.3, Playwright 1.57.0, Chromium 156, WebKit 2227, Lighthouse 13.9.1 über lokales CDP, Gitleaks 8.30.1 redigiert ohne Fund, Python 3. Bestehende Ponytail-Regeln, keine Neuinstallation, keine Hooks. Kein Fremdskill, daher kein SkillSpector. Keine privaten Daten im Archiv. Nächster Schritt zuerst Veröffentlichungsbericht auf GitHub prüfen, nur ausstehende Archiv- und HTTPS-Kontrollen fortsetzen. Danach persönliche Abnahme durch Michi. LIVE gesperrt.

Neue Module immer auf Eignung als Schnellaktion prüfen und ausdrücklich über quickRegistry in routes.js registrieren. Keine Buchungs- oder Abschlussaktion aufnehmen.

4.5.5 Sound, 4.5.6 Vertragsverwaltung in 4.6.0 mit Privatkonto, Privatbesitz und Vereinshilfe integriert. 4.6.1 zurückgestellt, Schnellaktionen und Performance in 4.7.0 mit Anlagen und Karriereentwicklung. 5.0.0 Online-Multiplayer bleibt zurückgestellt.

Privatleben-Bilder ohne Version zurückgestellt. Michi hat den fotorealistischen Stil freigegeben. Sieben Bögen à 4 × 3 Immobilienmotive, insgesamt 84 im früheren Chat, auf GitHub nicht nachgewiesen. Später die besten 40 wählen. Fahrzeuge und Luxus noch unfertig, kein Zuschnitt, keine Kompression oder Integration. Ziel 140 Motive, davon 40 Immobilien, 40 Fahrzeuge, je 10 Uhren, Schmuck und Kunst sowie je 15 Boote/Yachten und Sammlerstücke. WebP direkt im Spiel bis zusammen 8 MB, bedarfsgerecht und offline, stabile IDs, keine JSON-Bilddaten oder fünftes Paket. Keine echten Marken, Logos oder erkennbaren realen Fahrzeugdesigns.

## Historische Stände
# TEST 4.6.0 / Build 4600 · dev/v4.6.0 · 31.12.2026
Basis 53de057, Vertragsprüfung 1b75e32, Privatleben 2bc50f3, geprüfter Code 5e37375. [Veröffentlichungsstand, Download und Prüfsumme](https://github.com/rublmc/FCM-TEST/blob/dev/v4.6.0/reports/v4.6.0/VEROEFFENTLICHUNG.md) separat führen, damit die Übergabe im Archiv bytegleich bleibt. [Auftrag](reports/v4.6.0/AUFTRAG.md) · [Fortschritt](reports/v4.6.0/FORTSCHRITT.md) · [Prüfbericht und Reproduktion](reports/v4.6.0/TESTBERICHT.md) · [Kontomodell](reports/v4.6.0/PRIVATVERMOEGEN.md) · [Messwerte](reports/v4.6.0/PERFORMANCE.md).
4.5.6 integriert. Personal über bestehende Verhandlung. Spieler und Sponsoren ab gültigem Vertragsende, renewal getrennt. Privatkonto ab Einführung ohne Nachzahlung, Kalender in kernel.js → wealth.js, kein zweiter Gehaltsabzug. Freie Vereinshilfe, keine Mittelbindung, neuen historischen Stand nicht überschreiben. Keine persönlichen Bonusansprüche im Vertragsmodell.
Node 24.22.3, Playwright 1.57.0, Chromium 156, WebKit 2227, Lighthouse 13.9.1/CDP, Gitleaks 8.30.1, vorhandene AGENTS-Regeln. SkillSpector entfällt ohne Fremdskills. Vertrag, Markt, lokale Migration, Offline, Update, Saisonwechsel und Mehrfenstersperre bestanden. WebKit-Verkaufsdialog und Import Sound 2.1 nach Korrektur erfolgreich. Navigation unter Last auffällig. Keine physische iPhone-Abnahme. Kein persönlicher Spielstand getestet.
Wiedereinstieg zuerst VEROEFFENTLICHUNG.md und Remote-HEAD prüfen. Falls noch offen, Archiv mit python3 reports/v4.6.0/archive.py 4.6.0 prüfen und isoliertes test-v4600 auf TEST main verifizieren. Danach persönliche Prüfung durch Michi mit Spielstandkopie. Keine Wiederholung der Gesamtmatrix. Kein LIVE, keine Folgeversion ohne Auftrag.

## Historische Zwischenstände, durch obigen Stand abgelöst
# TEST 4.6.0 / 4600 · dev/v4.6.0 · Phase 2
Verträge 1b75e32. [Konto und Regeln](reports/v4.6.0/PRIVATVERMOEGEN.md), [Stand](reports/v4.6.0/FORTSCHRITT.md). Weiter mit Browserprüfung von Verkauf, Update, Saisonwechsel, Sicherheit und Archiv. LIVE gesperrt.

# TEST 4.6.0 / 4600 · dev/v4.6.0 · Phase 1
Basis 53de057. [Verträge und Prüfergebnisse](reports/v4.6.0/FORTSCHRITT.md). Weiter mit G–R, dann S–T. Keine Auslieferung, kein LIVE.

# LIVE 4.5.5 / Build 4505 veröffentlicht • 31.12.2026

Michi hat die Veröffentlichung ausdrücklich freigegeben. LIVE rublmc/FCM main `09b46b04db2e1c3f184115c2f040083fbf5cbf80`, [Spiel](https://rublmc.github.io/FCM/start.html), [Pages-Lauf 52975098426](https://github.com/rublmc/FCM/actions/runs/52975098426), [LIVE-Bericht](reports/v4.5.5/LIVE.md). Rückfallbranch `backup/live-v4.5.4-before-v4.5.5` exakt auf `4e053a9df6f7caee8cac50da54bed0df7bfc7856`. Vorheriges LIVE-ZIP bytegleich geprüft und unverändert. TEST 4505 Archivcommit `9c0a22450a3bd7233dcbcf75ebf16b312f26883f`, SHA-256 `5547d02f96729325e1bde6fe1157e444e03c68171c2f6e3d5bcd79ac1375046d`, mit KI-Übergabe geprüft, unverändert. Lokale LIVE-Migration 4.5.4 → 4.5.5 in Chromium und WebKit mit separater JSON-Kopie, vier neutralen Paketen, Update-, Schreibschutz- und Offline-Prüfungen bestanden. Öffentliche HTTPS-Dateiidentität, neue Karriere, Updatesuche und Offline-Neustart in beiden Engines bestanden; Cache-Revision `d78d0538ba53628b`. Kein physisches iPhone, Originalsound oder privater Spielstand getestet; WebKit-WAV-Ausweichfall weiter offen. LIVE-ZIP unter `backups/live/v4.5.5/FC_Manager_27_v4.5.5.zip`, Prüfsumme daneben. Jedes neue TEST- und LIVE-ZIP muss die aktuelle FCM_KI_UEBERGABE.md tatsächlich enthalten; frühere Archive unverändert lassen. Keine privaten Daten oder Spielstände veröffentlichen.

**Sound und Fortsetzung:** [SOUND](reports/v4.5.5/SOUND.md) und [TESTBERICHT](reports/v4.5.5/TESTBERICHT.md) bleiben maßgeblich. Programmversion 4.5.5 beinhaltet neue Auswahlrotation, Rolle/Phasenfilter, Integritätsschutz und Stadionbett 242; keine Balanceänderung oder automatisch bestätigte Interview-/Kabinenzuordnung. Private Sound-ZIP v2.1 (362 MP3, Originaldateien unverändert) und CSV getrennt, nie auf GitHub oder ins Spiel-ZIP. Vorhandenes v2 weiterhin kompatibel. Die getrennte private Hörprobe ist als Browserseite verfügbar und wählt die ZIP lokal; keine Sounddateien hochladen. Nächster fachlicher Schritt: persönliche Hör- und iPhone-Prüfung mit unabhängiger Karriere-Kopie, Original 242, Varianten, Lautheit und Unterbrechungen; neue Sprachzuordnungen erst nach Inhaltsbestätigung. Keine neue Version beauftragt. Bei neuem Auftrag zuerst aktuellen Remote-HEAD, vorhandene AGENTS.md, Werkzeuge, Roadmap, Bericht und Prüfpunkte prüfen. Nur FCM-TEST, keine automatische Folgeversion, keine erneute Finanzmatrix oder 20-Jahres-Simulation ohne Auftrag. Keine weitere LIVE-Veröffentlichung ohne ausdrückliche Freigabe. Multiplayer zurückgestellt. Historische Abschnitte unten.

# Ausgeliefert zur TEST-Prüfung · 4.5.5 / 4505 · dev/v4.5.5
Archiv 9c0a224, Pages a297849. [HTTPS und Offline-Nachweis](reports/v4.5.5/VEROEFFENTLICHUNG.md). Nächster Schritt persönliche Hörprüfung und iPhone-Test. Keine neuen Sprachfreigaben ohne Inhaltsnachweis. LIVE gesperrt.

# TEST-Kandidat 4.5.5 / 4505 · dev/v4.5.5 · 31.12.2026
Programm fd57b580fe86ca7257bff2671ac99b09552fcfd9 ab dce0479. [Sound und Changelog](reports/v4.5.5/SOUND.md), [Tests und Befehle](reports/v4.5.5/TESTBERICHT.md). A–M technisch teilweise umgesetzt. Private ZIP und CSV separat, keine bestätigten neuen Sprachmappings. MP3-Import, Schutz und Wiedergabe in beiden Engines bestanden. Offener WebKit-WAV-Fallback, Hörprüfung und physisches iPhone. Vor Fortsetzung Veröffentlichungsstand unter reports/v4.5.5 prüfen. Nächster fachlicher Schritt ist die lokale Hörprüfung vor jeder Aktivierung. Keine LIVE-Arbeit.
Ponytail AGENTS unverändert. Node 24.22.3, Playwright 1.57.0, Chromium 156, WebKit 2227, FFmpeg 7.1.5, Python 3, Gitleaks 8.30.1. Keine Neuinstallation. Kein fremder Skill, keine neue visuelle Performancefrage, daher kein SkillSpector oder Lighthouse. Browserdiagnose über Playwright, kein zusätzlicher DevTools-Dienst.

## Historie

# TEST 4.5.5 · 4505 · dev/v4.5.5 · 31.12.2026
Ab dce0479, Sound-Routing und private Analyse begonnen. Siehe reports/v4.5.5. Weiter mit Nachweisen, Archiv und TEST. Keine LIVE-Arbeiten.

# LIVE 4.5.4 / Build 4504 veröffentlicht · 31.12.2026

Michi hat die Veröffentlichung ausdrücklich freigegeben. LIVE rublmc/FCM main `4e053a9df6f7caee8cac50da54bed0df7bfc7856`, [Spiel](https://rublmc.github.io/FCM/start.html), [Pages-Lauf 52929966200](https://github.com/rublmc/FCM/actions/runs/52929966200), [LIVE-Bericht](reports/v4.5.4/LIVE.md). Rückfallbranch `backup/live-v4.5.3-before-v4.5.4` exakt auf `9e934b4c11fc123852d6f37881f61a9e7d280eb0`. Vorheriges LIVE-ZIP bytegleich geprüft und unverändert. TEST 4504 Archivcommit `afe139d704dff4d09262b5be6293d35cd171813e`, SHA-256 `57af10b9e4b49b4624a05add5e963e1fd707ac1c3664965f9c00b100bfef7b63`, mit KI-Übergabe geprüft, unverändert. Lokale LIVE-Migration 4.5.3 → 4.5.4 in Chromium und WebKit mit separater JSON-Kopie, vier neutralen Paketen, Update-, Schreibschutz- und Offline-Prüfungen bestanden. Öffentliche HTTPS-Dateiidentität, neue Karriere, Updatesuche und Offline-Neustart in beiden Engines bestanden; Cache-Revision `a394f26795fe4821`. Kein physisches iPhone, Originalsound oder privater Spielstand getestet; WebKit-WAV sowie bekannte Grenzen der TEST-Prüfung bleiben offen. Neue Navigation, Schnellaktionen, stabile Ticker-Updates und Positionsanzeige gemäß 4.5.4-Auftrag; kein allgemeines Performance-Versprechen, Kaderaufbau in Messungen langsamer. LIVE-ZIP unter `backups/live/v4.5.4/FC_Manager_27_v4.5.4.zip`, Prüfsumme daneben. Jedes neue TEST- und LIVE-ZIP muss die aktuelle FCM_KI_UEBERGABE.md tatsächlich enthalten; frühere Archive unverändert lassen. Keine privaten Daten oder Spielstände veröffentlichen.

**Fortsetzung:** Keine neue Version beauftragt. Bei neuem Auftrag zuerst aktuellen Remote-HEAD, vorhandene AGENTS.md, Werkzeuge, Roadmap, Bericht und Prüfpunkte prüfen. Nur FCM-TEST, keine automatische Folgeversion, keine erneute Finanzmatrix oder 20-Jahres-Simulation ohne Auftrag. Keine weitere LIVE-Veröffentlichung ohne ausdrückliche Freigabe. Multiplayer zurückgestellt. Historische Abschnitte unten.

# Verbindlicher Stand nach Auslieferung · TEST 4.5.4 / 4504 · 30.12.2026
dev/v4.5.4 · Archiv afe139d · TEST main 9b1d4af · [HTTPS und Backup geprüft](reports/v4.5.4/VEROEFFENTLICHUNG.md). Beide Browser online und offline erfolgreich. Der folgende Archivstand ist hinsichtlich der Veröffentlichung überholt. Nächster Schritt ist Michis persönliche iPhone-Abnahme. Kein erneutes Deployment und keine LIVE-Arbeit ohne Freigabe.

# TEST 4.5.4 · Build 4504 · 30.12.2026
Nur rublmc/FCM-TEST auf dev/v4.5.4. Ausgang 98bb9908b029619c574d433a49492bb9dc0e4e7b (4.5.3 Build 4530), ausführbarer Stand c567de1c02e15918f4d7eb159a531a282ea79c67 in candidates/v4.5.4. LIVE nur gelesen 9e934b4, keine Freigabe. 4504 als isolierter String zulässig.
A Verlauf, Schnellaktionen. B Bank, Rückspiele, Torereignis, stabilere Live-Aktualisierung. C gemeinsame Positionsanzeige auf bestehender Berechnung und Finanzsummen. D schlanke Kopfprojektion und Messungen. Keine Balanceänderung oder Spielstandmigration.
- [Status und Quellpfade](reports/v4.5.4/SOLL-IST.md), [Commits](reports/v4.5.4/FORTSCHRITT.md), [Testbefehle](reports/v4.5.4/TESTBERICHT.md), [Messungen](reports/v4.5.4/PERFORMANCE.md).
- [Werkzeuge und neutrale Fehlerkontrollen](reports/v4.5.4/ENTWICKLUNGSWERKZEUGE.md). Playwright, Gitleaks, Projektregeln und gezielte fast-check/ESLint-Prüfungen beibehalten, Lighthouse und CDP bei Bedarf. Ajv, axe, FFprobe, SkillSpector ausgelassen.
- Browser, Positionen, Migration, Saisonübergang, Mehrfensterschutz, Paket- und Offline-Reparatur geprüft. Ein WebKit-Timeout bei Reload, Wiederholung bestanden. Kaderaufbau langsamer. Physische iPhone-Abnahme, privater Originalsound, persönliche Karriere und vollständiges K.-o.-Finale offen.
- Archivstand dieser Datei vor ZIP-Erzeugung. Danach zuerst [Veröffentlichungsstand](reports/v4.5.4/VEROEFFENTLICHUNG.md) und Remote prüfen. Fehlt das Archiv, python3 reports/v4.5.4/archive.py 4.5.4, Prüfsumme, redigierten Scan, Pin im TEST-Pages-Workflow und HTTPS-Abgleich abschließen. Bei bestätigter Auslieferung auf Michis Prüfung warten. Keine LIVE-Arbeiten.

## Historische Zwischenstände
## TEST 4.5.4 · 4504 · dev/v4.5.4 · Stand nach 77a7eae
D Programmstand. app und kernel fordern außerhalb von Büro und Zentrale nur den Kopf an. Status für Statistik, Büro und Spieltag ergänzt. Zwei Benchmarkpaare samt neutralen Bildern, alle zehn Regressionseinträge bestanden, ein Wiederholungsfall in WebKit. Weiter mit Auswertung, Archiv und TEST-Prüfung.

## TEST 4.5.4 · 4504 · dev/v4.5.4 · Stand nach 7706865
C umgesetzt in team.js, kernel.js, club.js und design.css. positions.cjs und angepasster 4530-Fokustest bestätigen in Chromium und WebKit Abzug, Rückwechsel, manuelle Elf, Auto und Freundschaftsspiel. Chromium auch mit 2.0.3 und Wappen erfolgreich. Bestehende Aufgabenlogik erhalten. D und gemeinsame Regression laufen.

## TEST 4.5.4 · 4504 · dev/v4.5.4 · Stand nach 70bc587
B umgesetzt in app, kernel, match, team und design. node reports/v4.5.4/ticker.cjs in Chromium und WebKit OK für zwei schnelle Tore, Ende ohne Wiederholung, Konferenzanker und Rückspiel mit Elfmeterschießen. Bank und Wechsel in gemeinsamer Regression prüfen. Weiter mit C.

## TEST 4.5.4 · 4504 · dev/v4.5.4 · Stand nach ae94af2
A umgesetzt. app.js, club.js und career.js mit begrenztem Verlauf und sechs konfigurierbaren Zielen. node reports/v4.5.4/nav.cjs prüfte beide Browser bei 320 px inkl. Tab, Y, Dialog, 14 Zielen. Pilot und Ausgangsmessung gesichert. Weiter mit Spieltag B. Kein Release.

## TEST 4.5.4 / 4504 · dev/v4.5.4 · 30.12.2026
Ab 98bb990, LIVE 4530 nur gelesen. Vorbereitung abgeschlossen, weiter Messungen und A–D gemäß reports/v4.5.4/FORTSCHRITT.md. Kein Archiv oder Deployment. Historie folgt.

## LIVE 4.5.3 · Build 4530 · 30.12.2026

Michi hat 4.5.3 ausdrücklich freigegeben. LIVE-Commit `9e934b4c11fc123852d6f37881f61a9e7d280eb0`, [Pages](https://github.com/rublmc/FCM/actions/runs/52825942954) erfolgreich, [Spiel](https://rublmc.github.io/FCM/start.html). Grundlage TEST-Kandidat fb7cb1e, verifiziertes Archiv cfc9b331, Abschluss a9a0f02. LIVE-Speicheridentität `fcm27-live-4` und Paketdatenbank erhalten, Worker-Revision `d720ed8c1e271008`. Upgrade 4.5.2 → 4.5.3 mit vier neutralen Paketen, unabhängiger JSON-Kopie, defektem Update, Schreibfehler, Mehrfensterschutz, Offline-Reparatur und Wiederaufnahme in Chromium und WebKit bestanden. Öffentliche HTTPS-Dateiidentität, neue Karriere, Updatesuche und Offline-Start in beiden Engines bestätigt. Rückfallbranch `backup/live-v4.5.2-before-v4.5.3` bei `78afccfa41f493c2bee9c652a28accf20646d1a9`; vorheriges LIVE-ZIP verifiziert. [LIVE-Bericht](reports/v4.5.3/LIVE.md), [LIVE-Programmarchiv](backups/live/v4.5.3/FC_Manager_27_v4.5.3.zip), SHA-256 daneben. Originalarchiv und TEST-Pfad bleiben unverändert. Persönliches iPhone, Originalsound und WebKit-WAV-Sonderfall weiterhin offen; keine Aussage über persönliche Spielstände. Keine Folgeversion beauftragt. Multiplayer zurückgestellt. Historische LIVE-Angaben unten sind überholt.

---

## TEST 4.5.3 · Build 4530 · 30.12.2026 · dev/v4.5.3

Kandidat candidates/v4.5.3, Basis 5b25066, ausführbarer Code fb7cb1e, Wiederaufnahme 54c0b86, Prüfskripte c704c9e, Nachweise dcee2a8. Lokale technische Prüfungen bestanden. [Prüfbericht](reports/v4.5.3/TESTBERICHT.md) · [Änderungen](reports/v4.5.3/CHANGELOG.md) · [Auslieferungsstatus und Archiv-Hash](https://github.com/rublmc/FCM-TEST/blob/dev/v4.5.3/reports/v4.5.3/VEROEFFENTLICHUNG.md).

Stimmungsbarometer und Berichte aus Bestandsdaten. Manuelle Elf bei Co-Wochenplanung geschützt. Einheitliche Darstellung von Elf, Konferenz und Ergebnissen. Chromium und WebKit, je 14 Wettbewerbsfälle, 5 Breiten, Migration 4502 → 4530, Spielstandwechsel, Updates und Offline bestanden. Prüfszenario beim Wechsel der Saisonphase auf gleiches Kalenderdatum korrigiert. Isolierter Lighthouse-Wechsel 29 ms blockiert. Auf dem iPhone insbesondere Layoutzeit der Zentrale beobachten. Keine Finanzmatrix. Private Testdaten außerhalb von Git.

Programmarchiv backups/FC_Manager_27_v4.5.3.zip mit dieser Übergabe. Worker 2301c7a00103502b, eigener TEST-Scope test-v4530/, Stores fcm27-test-4530 und fcm27-test-4530-packages. Bei Wiederaufnahme zuerst Remote und VEROEFFENTLICHUNG.md prüfen. Nach bestätigter Auslieferung persönliche iPhone-Prüfung durch Michi abwarten. Persönlicher Spielstand, Originalsound und WebKit-WAV-Sonderfall offen. Keine Folgeversion. LIVE bleibt 4.5.2 bei 78afccf, kein LIVE-Push ohne neue Freigabe.

## Historische Zwischenstände
# AKTUELLER WIEDEREINSTIEG – TEST 4.5.3 / Build 4530 – 30.12.2026, Codex-Limit

**Status:** Auftrag unterbrochen durch Nutzungslimit, nicht abgeschlossen und nicht veröffentlicht. Maßgeblicher letzter gesicherter Code-Commit auf `rublmc/FCM-TEST:dev/v4.5.3`: `fb7cb1e72f3a95bd48f878047e1e3707325a4fdb` ([Commit](https://github.com/rublmc/FCM-TEST/commit/fb7cb1e72f3a95bd48f878047e1e3707325a4fdb)). Basis `5b250668caf14d4c898ca4da9a8c763f2bf2a850`. Kandidat `candidates/v4.5.3`, Cache-Revision `2301c7a00103502b`. TEST-Pages zuletzt `21d519ed911c8ffa50921e30ec30d5c48d982044` (4.5.2); für 4.5.3 ist weder ein abgeschlossenes ZIP mit SHA-256 noch ein erfolgreicher Pages-Stand belegt. Keine neue Version beginnen. Diese Ergänzung dokumentiert den Code-Stand und die letzten sichtbaren Codex-Testmeldungen vor dem Limit; private bzw. uncommittete Arbeitsdateien wurden nicht eingesehen.

## Verbindliche Ausgangslage
- LIVE 4.5.2 / 4502 ist seit Michis ausdrücklicher Freigabe veröffentlicht: `78afccfa41f493c2bee9c652a28accf20646d1a9`, [Spiel](https://rublmc.github.io/FCM/start.html), [Pages-Nachweis](https://github.com/rublmc/FCM/actions/runs/52796919014). Rückfallbranch `backup/live-v4.5.0-before-v4.5.2` auf `b7ac4de9c4d1a567d3f8ad946bf934cc4081f31d`. LIVE-Upgrade, Paketerhalt, unabhängige JSON-Kopie, Update/Offline, öffentliche Auslieferung in Chromium/WebKit erfolgreich. Kein physisches iPhone/privater Originalspielstand/Originalsound getestet.
- LIVE- und ergänztes TEST-ZIP 4.5.2 mit tatsächlicher aktueller Übergabe bytegleich verifiziert, ursprüngliche Archive unverändert: [LIVE-ZIP](https://github.com/rublmc/FCM-TEST/raw/6c6bb49f0431da9e5159da2dd502ca6f800cebf7/backups/live/v4.5.2/FC_Manager_27_v4.5.2.zip), SHA-256 `a3bceb2ccd19b6256f5bf59b72eb7b9726ddf7688df5ca7b20924328fd66fb7e`; [TEST-ZIP](https://github.com/rublmc/FCM-TEST/raw/6c6bb49f0431da9e5159da2dd502ca6f800cebf7/backups/mit-uebergabe/v4.5.2/FC_Manager_27_v4.5.2.zip), SHA-256 `29c4e8849b5d8823da7bf6ca0eeb6f132294941be11f1ea57c4a239ef187beb9`. [LIVE-Bericht](https://github.com/rublmc/FCM-TEST/blob/6c6bb49f0431da9e5159da2dd502ca6f800cebf7/reports/v4.5.2/LIVE.md). Diese separaten Dokumentationscommits enthalten keine 4.5.3-Codeänderungen. Ältere LIVE-4.5.0-Statusangaben weiter unten sind historisch.
- Ausschließlich 4.5.3 in FCM-TEST fortsetzen; LIVE bleibt unverändert. Auftrag, Fortschritt, AGENTS.md und Roadmap zuerst lesen: [AUFTRAG](reports/v4.5.3/AUFTRAG.md), [FORTSCHRITT](reports/v4.5.3/FORTSCHRITT.md). Keine Finanzmatrix, keine 20-Jahres-Simulation, keine Balanceänderungen, kein Multiplayer und keine neuen Kosten/Credit-Käufe. Ponytail-Regeln, vorhandenes Playwright, lokales Lighthouse, DevTools nur bei Bedarf ohne Telemetrie, redigiertes Gitleaks; SkillSpector nur bei Fremdskills isoliert und --no-llm. Vorhandene Ergebnisse wiederverwenden, notwendige Prüfungen und Datensicherheit haben Vorrang.

## Gesicherter Implementierungsstand
- A: historische 2.3.3-Auswertung zeigt Mannschaftsmittel, Fans, Präsidium und Öffentlichkeit/Presse; Protokolle für die letzten drei. Keine zusätzliche eigenständige Arbeitsplatzskala gefunden.
- B–D: `managerMood`, `moodPanel`, Stimmungsbarometer/Detailberichte mit vorhandenen Werten, Skalen, Verlauf. Protokollierte Einflüsse als „Impuls“; die wöchentliche Anpassung und Begrenzung auf 0–100 stehen nicht immer im Verlauf. Keine erfundenen Verlaufsdaten.
- E: `shirtLayout` vereinheitlicht Kollisionsgeometrie (Live-Höhe 1,6-fach statt abweichender Verschiebung). Zusätzliche echte Ursache gefunden: automatische Wochenplanung `maybeShowWeekPlan()` konnte bei `weekPlan=co` trotz deaktiviertem `coLineup` die manuelle Elf austauschen. Seit fb7cb1e Abbruch vor Rotationsvorschlägen bei deaktiviertem coLineup; bewusste Rotation weiterhin möglich. Ob diese Einstellung Michis konkreten Screenshotfehler verursacht hat, nicht bewiesen.
- F/G: gemeinsame `fixtureTable`/fünf Spalten für Konferenz und Wettbewerbsergebnisse, spiegelbildliche Namensausrichtung, proportionale/feste Wappen, neutraler Ersatz und Entscheidungszusatz. Livetabelle unverändert lassen.
- H/I: Prüfskripte im Berichtsordner gesichert, insbesondere `focus.cjs`, `columns.cjs`, `regression.sh`, `archive.py`. Archivskript nimmt ausdrücklich FCM_KI_UEBERGABE.md mit auf. Keine Änderungen an weiteren Versionen.

## Vor dem Limit gemeldete Prüfresultate
GitHub-Fortschritt und die letzten Codex-Meldungen gemeinsam ausgewertet, zusätzliche Ergebnisse teilweise erst im Chat gemeldet (Rohprotokolle/Statusdatei noch nicht im Repo gesichert):
- Chromium und WebKit: Pflichtspiel mit sieben möglichen echten Co-Trainer-Rotationen – alle elf manuell gewählten Spieler, Positionen, Startelf/Mitglieder der Minutenliste stimmen überein; bei aktivierter Automatik wurde erwartungsgemäß umgestellt.
- Ergebnislayout: fünf Spalten bei geforderten Breiten bündig (320/375/390/430 und Desktop), auch zweistellige Ergebnisse und unterschiedlich geformte Wappen.
- Chromium: Liveticker mit und ohne Originalgrafikpaket sowie Schutz vor veraltetem Speicherzugriff bestanden.
- Zusätzliche Migration: Codex meldet Fans, Presse, Präsidium und Kapitän nach JSON-Import und Offline-Neustart in beiden Browsern unverändert.
- Gitleaks laut letzter Codex-Meldung ohne Treffer. Lighthouse für beide Ansichten Barrierefreiheit 100; beim Seitenwechsel blockierende Arbeit gemeldet. **Letzter Arbeitsschritt direkt vor dem Limit:** Aufwand der neuen Anzeige getrennt vom übrigen Seitenaufbau messen. Kein finales Performance-Ergebnis behaupten.
- Persönliche iPhone-Abnahme, privater Originalspielstand und Originalsound/WAV nicht bestätigt. Keine vollständige technische Endabnahme behaupten.

## Fortsetzung ohne Wiederholung
1. Im selben Codex-Auftrag zuerst `git status`, lokalen Arbeitsbaum, Remote-HEAD, laufende Prozesse und vorhandene Ergebnisdateien prüfen. Fortschritt und Testausgaben laut FORTSCHRITT.md im temporären Prüfverzeichnis `/dev/shm/fcm4530` (insb. Status, Logs, Screenshots, Lighthouse/Performance-Messung, private Testdaten) beziehungsweise tatsächlichen lokalen Pfad wiederfinden. Keine uncommitteten Änderungen löschen. Liegen lokale Ergebnisse noch vor, deren tatsächliche Gültigkeit überprüfen, übernehmen und redigiert dokumentieren. Falls nicht verfügbar, nur konkret fehlende Nachweise gezielt nachholen; keine pauschale Wiederholung.
2. Begonnene isolierte Performance-Messung beenden; Lighthouse-Befund einordnen, nur bei nachgewiesenem Fehler der neuen Anzeige minimal korrigieren. Vorhandene Tests/Tools wiederverwenden. Fehlende H/I-Prüfgruppen gegen Auftrag und tatsächliche Statusdatei abgleichen (u. a. Freundschaftsspiel/Standardformation, Wechsel/Taktik, Wettbewerbe/Verlängerung/Elfmeterschießen, WebKit-Liveticker und Mehrfensterschutz, Update/Offline, vier Pakete, gespeicherte Einstellungen, Screenshots). Nicht als offen behandeln, wenn gültige lokale Nachweise bereits vorhanden sind. Kritische Speicher-, Migrations-, Sicherheits- oder Funktionsfehler stoppen TEST-Veröffentlichung.
3. Abschluss: Testbericht/Changelog/Fortschritt/Roadmap und diese Übergabe aktualisieren; 4.5.3/4530, Hashes/Worker/Manifest und isolierte Speicherkennungen abgleichen. `FC_Manager_27_v4.5.3.zip` mit aktueller `FCM_KI_UEBERGABE.md` erstellen, Inhalt und SHA-256 prüfen, tatsächliche Wiederherstellung verifizieren. Nur TEST-Pages veröffentlichen und öffentliche Dateiidentität, Chromium/WebKit, Update/Offline und ZIP-Download prüfen. Bei Versionskonflikt stoppen. Keine privaten Pakete/Spielstände, Zugangsdaten, Rohlogs oder Werkzeuge öffentlich ablegen.
4. Zum Schluss Michi verifizierten TEST-Link, ZIP-Link, Commit, SHA-256, Nachweise, Screenshots, verbleibende Grenzen und kurze persönliche iPhone-Prüfliste liefern. LIVE 4.5.2 bleibt unverändert, bis Michi 4.5.3 separat freigibt.

---

## Historische Arbeitsstände (unverändert)

TEST 4530 • 30.12.2026 • ab 703bdcf. Wochenrotation bei deaktiviertem coLineup gesperrt. Browserläufe und nächste Schritte in reports/v4.5.3/FORTSCHRITT.md.

TEST 4530 ab 589d091. B–G im Kandidaten. Weiter H/I gemäß reports/v4.5.3/FORTSCHRITT.md.

## TEST 4.5.3 / 4530 • dev/v4.5.3 • 30.12.2026
Ab 5b25066. A geprüft. Weiter gemäß reports/v4.5.3/AUFTRAG.md und FORTSCHRITT.md. Historie folgt.

## 30.12.2026 • TEST 4.5.2 / 4502 technisch abgenommen • dev/v4.5.2

Gesamtauftrag 4501 und 4502 abgeschlossen. Kein Folgeauftrag. LIVE 4.5.0 separat, zuletzt lesend b7ac4de9c4d1a567d3f8ad946bf934cc4081f31d. Zusammengeführte Übergabe 488985c bleibt erhalten.

* [TEST 4501](https://rublmc.github.io/FCM-TEST/test-v4501/) • dev/v4.5.1 bf9552ecb3f717725b7e793c3e5eea5749cf357e • Archiv 87c2e61b7edc66e7eaa38f7d2ebc7e5e296ab3c8. KI-Lohnplanung und Zahlungsfähigkeit, Korrektur von acht versehentlich geänderten Geldwerten. [Messwerte und Grenzen](reports/v4.5.1/TESTBERICHT.md).
* [TEST 4502](https://rublmc.github.io/FCM-TEST/test-v4502/) • Code 15ed5be • Archiv 6f6487fcf599ed08a38e6ff071f10714eb961b65. Pages 21d519ed911c8ffa50921e30ec30d5c48d982044, Lauf 52793607324. Ersatzprofis aus dem gesamten Kader und Wintervorschuss innerhalb der vorhandenen Potenzialregel. [Vergleich](reports/v4.5.2/TESTBERICHT.md). Stärkewachstum in den zwei Stichproben geringer, keine gesicherte Reduzierung der Spitzengruppe.

Beide ZIP-Downloads aus backups/ der Archivcommits bytegleich geprüft, SHA-256 jeweils in .zip.sha256. HTTPS je 38 Dateien identisch. Chromium und WebKit je HTTP 200, eigene Datenbanken, Arbeitsbereich und Cache, Karriere, manuelle Updatesuche und Offline-Neustart bestanden. Installierbarkeitsprüfung in Chromium. Reproduktion mit FCM_RELEASE=4.5.2 FCM_BUILD=4502 node reports/v4.2.3/pages-smoke.cjs webkit bzw. chromium. Simulationen 4511/4512 ab Ersatzständen 2029 und 2036 abgeschlossen. Kein neuer Langzeitlauf. Vor jeder Fortsetzung die beiden FORTSCHRITT.md und TESTBERICHT.md lesen. Nur noch persönliche iPhone-Prüfung mit unabhängiger Karriere-Kopie, privaten Paketen inklusive Originalsound und Offline-Wiederaufnahme. WebKit-WAV offen. Keine LIVE-Freigabe.

### Historische Zwischenstände

## TEST 4502 • 30.12.2026 • dev/v4.5.2
Ab f91f6d1. Vergleiche und Regressionen vollständig. Diagnosen und Einschränkungen in TESTBERICHT.md und SPIELERENTWICKLUNG.md. Beide 4502-Läufe endeten erfolgreich am 12.07.2032 bzw. 11.07.2039. Keine Simulation erneut starten. ZIP aus reinem Spielcode geprüft. Nächster Schritt isolierte öffentliche HTTPS-Prüfung. Keine LIVE-Arbeiten.
30.12.2026 • dev/v4.5.2 • 4502 ab 3d3db3a. Erste Saisonwechsel, Sicherheits- und Browserprüfung bestanden. Vergleich noch offen. Siehe reports/v4.5.2/FORTSCHRITT.md und TESTBERICHT.md. Frühere Abschnitte historisch.

TEST 4502 • Stand 15ed5be • Modellvergleich bestanden, Auswertung und Browsertests siehe reports/v4.5.2/FORTSCHRITT.md. Beide Saisonreihen laufen.

## TEST 4.5.2 / 4502 • 30.12.2026 • dev/v4.5.2
Basis bf9552ecb3f717725b7e793c3e5eea5749cf357e. 4501 abgenommen. Weiter mit den 4501-Audits gemäß reports/v4.5.1/FORTSCHRITT.md. Gleiche Prüfstände, DB und Runner. FCM_RECOVERY=2029-2036 bash reports/v4.5.1/run.sh 4502 early bzw. late, Seeds 4511/4512. Private Dateien unter ../v451/out/4502-{early,late}.*. Vor Wiederaufnahme Prozesse und Prüfsummen kontrollieren. Kein 20-Jahres-Lauf. Ersatzprofis und Wintergrenze im kernel.js korrigiert, eigene PWA-Kennung und Worker mit python3 reports/v4.5.2/cache.py. Syntax bestanden. Vergleich läuft, Modelltests, Browser, Sicherheitsprüfung, Archiv und öffentliche TEST-Prüfung folgen. Historische Meldungen unten.
## TEST 4.5.1 / 4501 abgenommen · 30.12.2026
dev/v4.5.1, Archiv 87c2e61b7edc66e7eaa38f7d2ebc7e5e296ab3c8, Zusammenführung cbbca04. GitHub Pages 9aa09d5cfc7958716d11d26f9b590a78ce25d35b, Lauf 52785836906. https://rublmc.github.io/FCM-TEST/test-v4501/ liefert alle 38 Dateien bytegleich. Chromium und WebKit HTTP 200, eigene Datenbanken, Cache, Scope und Offline-Neustart bestanden. Download des ZIP aus dem Archivcommit bytegleich. LIVE 4.5.0 b7ac4de9c4d1a567d3f8ad946bf934cc4081f31d separat aktualisiert, nur lesend bestätigt. Keine Neuberechnung. Siehe reports/v4.5.1/TESTBERICHT.md für Ersatzstände, Korrekturen und offene Geräteprüfung. Weiter mit 4502 aus diesem Stand und vorhandenen 4501-Audits. Ältere Angaben sind historisch.

## Wiederaufnahme 4.5.1 · Build 4501 · dev/v4.5.1 · 30.12.2026

Ab 8e54144. Acht mit der Buildnummer veränderte Wirtschaftswerte zurückgesetzt. Nur TEST. Frühere private 4511/4512-Stände fehlen auch auf GitHub, deshalb vergleichbare Vollweltkopien 2029 und 2036. Keine Wiederholung von 20 Jahren. Code 14e1e67. Alle vier Läufe abgeschlossen. Chromium und WebKit einschließlich Nachtests bestanden. Archiv aus ba3db27 geprüft. Nächster Schritt öffentliche TEST-Prüfung. Nächster Schritt siehe [Fortschritt und Prüfsummen](reports/v4.5.1/FORTSCHRITT.md). 4502 erst nach TEST-Abnahme. Ältere Einträge folgen.

## TEST 4.5.1 · Build 4501 · dev/v4.5.1 · 30.12.2026

Basis 0da68c6. Werkzeuge und Kriterien gesichert, Referenzpaare 4511/4512 gestartet. Siehe reports/v4.5.1/FORTSCHRITT.md und FINANZANALYSE.md. Aus bfbf57e KI-Lohnplanung im Kernel ergänzt und Cache erneuert. Als Nächstes Paare und Browserprüfungen auswerten. Multiplayer zurückgestellt. Keine LIVE-Arbeit.
### Werkzeuge · 30.12.2026
- [Ponytail](https://github.com/DietrichGebert/ponytail/tree/c01848810e995f356b91dfcf5d1d24fa8c5dda67) MIT. README und Lizenz lesend geprüft. Eigene Regeln in AGENTS.md erstellt und mit cat gelesen. Vorhandenes season.cjs wiederverwendet. Keine Hooks, Fremdskripte oder globalen Änderungen. Automatisches Laden erst in einer Folgesitzung prüfbar.
- [Playwright](https://playwright.dev/) 1.57.0 vorhanden, Chromium 156.0.8078.79 und WebKit Revision 2227. Eigene leere Kontexte, lokale TEST-Seite. node reports/v4.5.1/chain.cjs chromium live,4501 4500,4501 und analog webkit. Vorhandener pages-smoke.cjs für Isolation und Versionsprüfung. Keine zusätzlichen Skills oder CLI erforderlich.
- [Lighthouse](https://github.com/GoogleChrome/lighthouse) 13.9.1 lokal außerhalb des Repositorys über npm install --ignore-scripts --no-audit --no-fund. Nur generische Startseite 4501 vor Finanzänderung. --no-enable-error-reporting laut --help und --only-categories=performance,accessibility,best-practices. Temporäres Chromium mit --disable-background-networking --disable-component-update --disable-sync --metrics-recording-only. Ergebnis 57/100/100, CLS 0. Schwankende Cloud-Last, keine PWA-Abnahme daraus.
- [DevTools](https://developer.chrome.com/docs/devtools/) nur vorhandenes Chromium über Playwright, Installierbarkeit via CDP. Kein separater MCP, keine CrUX-Abfrage, kein externes Profiling. Keine privaten Daten für Diagnosewerkzeuge.
- [Gitleaks](https://github.com/gitleaks/gitleaks/releases/tag/v8.30.1) 8.30.1 lokal, Release-SHA mit checksums.txt geprüft. gitleaks dir --redact=100 --no-banner mit Testregel außerhalb des Repos erkannte einen synthetischen Marker. Nur lokaler lesender Verzeichnisscan, keine Historienänderung oder Netzwerkdienste.
- [SkillSpector](https://github.com/NVIDIA/SkillSpector/tree/ce87116417b034365eca9e9b06a1ba6d185d35b0) Apache 2.0, README bestätigt --no-llm. Kein fremder Skill benötigt. Installation und Test entfallen, kein OSV- oder LLM-Aufruf.
# FC MANAGER 27 – verbindliche KI-Übergabe und Roadmap bis 4.0.0

## Aktuell · LIVE 4.5.0 / Build 4500 · 30.12.2026

Ausdrücklich von Michi freigegeben und erfolgreich veröffentlicht: LIVE rublmc/FCM main b7ac4de9c4d1a567d3f8ad946bf934cc4081f31d, [Spiel](https://rublmc.github.io/FCM/start.html), [Pages-Lauf 52771146617](https://github.com/rublmc/FCM/actions/runs/52771146617), [LIVE-Bericht](reports/v4.5.0/LIVE.md). Rückfallbranch backup/live-v4.3.2-before-v4.5.0 bei 41a67d7fbdf707ed8e91f5145382aa9b0a4bb3ae. TEST-Kandidat 364448155921286c27f9900a47fb0eddbabd5e87 unverändert; TEST-ZIP SHA-256 daa0bd6528a789454b7222b064e2206d090166078274b7672df282b794c13ad6. Lokale Chromium-/WebKit-Upgrade-, vier neutrale Pakete, unabhängige JSON-Kopie, Schreibschutz, Update und Offline-Prüfungen bestanden; öffentliche HTTPS-Dateiidentität, Offline und Updatesuche in beiden Engines bestätigt. Persönlicher iPhone-Spielstand, Originalaudio und physische iPhone-Abnahme nicht geprüft. Bekannte Finanz-, Stärke-, Reproduzierbarkeits- und WebKit-WAV-Punkte bleiben offen. Keine weiteren Releases und kein Multiplayer. Das gesonderte LIVE-ZIP liegt unter backups/live/v4.5.0/FC_Manager_27_v4.5.0.zip, SHA-256 daneben; aktuelle Übergabedatei ist enthalten.

**Fortsetzung:** Der laufende 4.5.1/4.5.2-Auftrag bleibt unverändert. Maßgeblich ist der aktuelle HEAD von [dev/v4.5.1](https://github.com/rublmc/FCM-TEST/tree/dev/v4.5.1) (bei Abgleich 14e1e673e5ba7bb4a5c2f90d4f4a4f15495e3f85), nicht der historische Planstatus weiter unten. Dort vorhandene Code-, Test-, Fortschritts- und private Prüfstanddaten erhalten; nicht neu beginnen. Keine erneute 20-Jahres-Simulation. 4.5.2 erst nach technischer 4.5.1-Abnahme. LIVE bleibt 4.5.0 bis ausdrücklicher neuer Freigabe. Jedes neue TEST- und LIVE-ZIP vor Bereitstellung auf die darin enthaltene aktuelle FCM_KI_UEBERGABE.md prüfen. Private Pakete und Spielstände nie in das öffentliche ZIP.

## Historische Arbeitsstände und vorangegangene Planung

## Verbindlicher Folgeauftrag · 30.12.2026 · 4.5.1 und 4.5.2

**Status: Planung von Michi freigegeben; Umsetzung noch nicht begonnen.** Dieser Eintrag ersetzt widersprechende historische Roadmaps. Multiplayer auf unbestimmte Zeit zurückgestellt, einschließlich Servervorbereitung, Login und Online-Welten. Historisches Konzept behalten. Nur Einzelspieler optimieren. Ausschließlich rublmc/FCM-TEST; LIVE rublmc/FCM nur lesend, keine Veröffentlichung ohne separate Freigabe. Letzter bestätigter LIVE-Stand 4.3.2/4302, 41a67d7fbdf707ed8e91f5145382aa9b0a4bb3ae; TEST 4.5.0/4500, Ausgangsbranch dbf92b7f94665087f43450b6216e332d9a14b41d, Archiv 364448155921286c27f9900a47fb0eddbabd5e87, Pages fca1767b42192de36be69aeec83d4502fe552be2. 4.5.0 abgeschlossen und unverändert lassen; keine erneute Abnahme oder Wiederholung des 20-Jahres-Laufs.

### Phase 0: Werkzeuge
Vor Beginn Remote-HEAD, bestehende AGENTS.md, Testskripte, Berichte 4.3.0/4.3.1/4.3.2/4.4.0/4.5.0, private Prüfstände und laufende Prozesse prüfen. Nur offizielle Quellen, stabile Versionen, minimale Berechtigungen. Keine neuen Konten, API-Schlüssel, kostenpflichtigen Dienste, Credit-Käufe, zusätzlichen Spielabhängigkeiten oder ungeprüften Skripte. Werkzeuge nicht in Spiel-ZIP aufnehmen.
- Ponytail (DietrichGebert/ponytail): Herkunft, Lizenz, Commit prüfen; geeignete kompakte Regeln als eigene AGENTS.md-Regeln übernehmen, bestehende Regeln schützen. Keine Hooks, automatischen Ausgabeänderungen oder globalen Einstellungen. Tests, Sicherheit, Backups und Übergabe haben Vorrang.
- Playwright: bestehende Chromium-/WebKit-Tests und Browser nutzen; CLI/Skills nur bei messbarem Vorteil ergänzen.
- Lighthouse: kostenlose lokale Performance-/Accessibility-/Best-Practices-Prüfung vorbereiten; keine externen Dienste; PWA weiterhin separat testen.
- Chrome DevTools: nur bei Bedarf offiziell einrichten, CLI/CDP bevorzugen falls MCP nicht verfügbar. Telemetrie und externe Performance-Abfragen deaktivieren und anhand konkreter Version verifizieren.
- Gitleaks: offizieller lokaler redigierter Scan auf Geheimnisse, auch Historie bei Bedarf lesend; keine Geheimniswerte in Ausgaben, Berichten, Commits oder ZIP; keine eigenständige Rotation oder destruktive Historienbereinigung.
- SkillSpector: nur fremde Skills isoliert ohne private FCM-Daten, ausschließlich --no-llm; bei fehlender Unterstützung überspringen. Herkunft, Lizenz und CLI vorab prüfen; keine ungeprüften Skills ausführen.
Je Werkzeug kurze neutrale Funktionsprobe, Version/Commit, Quelle, Befehle, Berechtigungen, Telemetrie, Ergebnis und Grenzen dokumentieren. Unnötige/nicht unterstützte Einrichtung begründet überspringen, keine Wiederholungsversuche ohne neue Erkenntnisse. Bericht reports/v4.5.1/ENTWICKLUNGSWERKZEUGE.md. Keine vollständige 4500-Regression für Werkzeugprobe.

### Phase A: 4.5.1 / Build 4501 – Finanzbalance
Branch dev/v4.5.1 aus geprüftem 4500-Ausgangspunkt. 4500-Bericht: 20 Saisons, 235280 Ligaspiele, 881 Vereine, 228 negative Kassen, 129 native Vereine drei, 75 fünf, 29 zehn negative Abschlüsse in Folge; 52 der 75 auf Ligaebene 3; 72/75 reguläre Kosten über Erlösen, freiwillige Investitionen im Median null. Gehälter kleine Gruppe 167690→365354 EUR, mittlere 222584→525712, große 717422→1024871. Ein Seed, ein Profil, keine allgemeine Balancegarantie.
Ursachen zuerst prüfen: getRevCalib, calculateAiSeasonBalance, getAiTransferLiquidity, Einnahmenkalibrierung, TV/Sponsoren/Tickets/Merchandising, Betrieb/Personal/Gehälter, Vertragsverlängerungen, Transfers, Kaderplanung, Abstiegsfolgen, Solidarität und Fan-Förderung. Gehaltsanstieg und Stärketrend als mögliche gemeinsame Ursache, nicht als gesichert darstellen. KI bei belegtem Bedarf vorausschauend an erwartete Einnahmen, laufende Verpflichtungen und Reserven anpassen; günstige geeignete Ersatzspieler, Nachwuchs, sinnvolle Verkäufe und Vertragsentscheidungen. Keine Zwangsverkäufe, rückwirkenden Vertragsänderungen, pauschalen Lohnsenkungen/Einnahmenerhöhungen, künstlichen Kassenlimits, Schuldenlöschungen oder Rettungsspritzen. Sportliche Kader-/Positionsregeln schützen. Bestehende zweckgebundene Fan-Förderung aus 4.3.1 inklusive Grenzen, Einmalbuchung, Missbrauchsschutz und Ausschluss reicher Vereine erhalten; keine neuen Investorentypen oder Menüs. Bei Bedarf konkreten Fehler korrigieren.
Gezielte 3–5-Saison-Vergleiche mit mindestens einem zusätzlichen Seed und aktiver Vertragsplanung; kleine/angeschlagene Vereine, Absteiger, stabile und reiche Vereine, native und ROW prüfen. Späte vorhandene 4500-Prüfstände als unabhängige Kopien nutzen, fehlende dokumentieren. Keine vollständige alte Matrix wiederholen. Vorher Bewertungskriterien festlegen: negative Kassen und Serien, Kosten/Erlöse, Gehaltsquote, Liquidität, Abstiegsfolgen, Verträge, Transfers, Kader/Positionen, Vermögen, Förderhäufigkeit nach Liga und Größe. Negative Kasse ist nicht automatisch Insolvenz; kein Ziel null negative Konten. Nur belegte Ursachen korrigieren; keine neuen Doppelbuchungen/ungültigen Werte oder unbrauchbaren Kader. Migration, betroffene Browserregression, ZIP und TEST-Auslieferung erfolgreich abschließen, dann direkt Phase B ohne erneuten Auftrag.

### Phase B: 4.5.2 / Build 4502 – Spielerentwicklung
Branch dev/v4.5.2 aus technisch abgenommenem 4501. Beobachtung 4500: mittlere Stärke 5,85→6,41; Spieler ab 9,0 von 3→48. Datenbankwechsel zu generierten Spielern, Alter und Karriereenden berücksichtigen. Alterskurven, Potenzial, Zuwachs/Verlust, Einsatzzeit, Mannschaftstraining, Nachwuchs/Regens, Verletzungen/Form, KI/ROW und Vereinswechsel untersuchen; doppelte Entwicklungsereignisse ausschließen. Median, Verteilung nach Alter/Liga/Vereinsgröße, Spitzenwerte, Potenziale und Jahrgänge, Originalspieler versus generierte Spieler getrennt auswerten. Nur nachgewiesene Fehlentwicklung korrigieren, keine pauschale Abwertung, keine neue starre Weltklassequote, keine rückwirkende Änderung von Stärken, Verträgen oder globale Marktwertkorrektur. Änderungen grundsätzlich bei künftigen regulären Entwicklungsereignissen und neu generierten Spielern. Kleine Vereine dürfen außergewöhnliche Talente entwickeln; Nachwuchsarbeit darf sich lohnen. Kein Einzeltraining, keine neuen Jugendmenüs.
Nichtlineare Gehalts-/Marktwertformeln, Ablösen, Handgelder, KI-Transfers und Vertragsverlängerungen mit 4501 abstimmen; keine doppelte Kompensation. Gezielte 3–5-Saison-Vergleiche 4501/4502 mit mindestens zwei Seeds, frühen/späten Prüfständen, kleinen/großen Vereinen, native/ROW; isolierte Modelltests bevorzugen. Keine neue vollständige 20-Jahres-Simulation. Wenn kein Fehler nachgewiesen, keine erzwungene Änderung. Kader/Positionen, gültige Spielerwerte, Finanzbalance, Migration und gezielte Browserregression schützen.
Bekannte fehlende exakte Reproduzierbarkeit: Seed, Startspielstand samt SHA, Code-Pin, DB-SHA, Strategie, Browser und Neustarts dokumentieren. Keine umfassende RNG-Neuentwicklung. WAV-WebKit-Sonderfall, physische iPhone-Abnahme und Originalsound offen halten, nicht ungefragt zum Teilauftrag machen.

### Gemeinsame Abnahme und Wiederaufnahme
Dunkles Hochformat, zehn Bankplätze, Liveticker/Konferenzen/Livetabellen, Erinnerungen, Fan-Termine, Mannschaftstraining, Jugend, Stadion/3D, Wettbewerbe/Nationalteams, ROW, Transfers, Finanzen/Förderung, Fünf-Spiele-Backup, Offline/Update/Mehrfensterschutz erhalten. Keine Spielerporträts, Einzeltraining, neue Hauptmenüs oder Multiplayer. Private DB 2.0.3, Grafik 1.4, Sound 2, Stadion 2.0 und JSON-Spielstände vor Nutzung auf tatsächliche Verfügbarkeit prüfen; nur autorisierte lokale Kopien, keine Veröffentlichung oder externe Übertragung, Originale nicht löschen/ändern.
Pro Version getrennte Stores/Paketdatenbanken/Cache/Worker und Pfade test-v4501 bzw. test-v4502. Chromium/WebKit, notwendige Migrations-, Speicher-, Sicherheits- und Updateprüfungen, betroffene Regressionen; gültige alte Nachweise bei unverändertem Code nutzen. Keine destruktive Git-Historie. Je Version backups/FC_Manager_27_v4.5.1.zip bzw. FC_Manager_27_v4.5.2.zip, SHA-256, Integrität, Dateiabgleich mit Pin, Wiederherstellung, aktuelle Übergabe und Testbericht; keine privaten Daten/Geheimnisse/Werkzeuge/temporären Dateien. TEST erst nach technischer Abnahme separat veröffentlichen und HTTPS, Dateien, Build, Isolation, Offline, Update, ZIP-Download/SHA prüfen. LIVE unverändert.
Je Version reports/v4.5.x/{SOLL-IST.md,FORTSCHRITT.md,TESTBERICHT.md,UEbergabe.md,VEROEFFENTLICHUNG.md}; zusätzlich 4501 FINANZANALYSE.md und ENTWICKLUNGSWERKZEUGE.md, 4502 SPIELERENTWICKLUNG.md. Nach jedem relevanten Schritt zentrale Übergabe oben aktualisieren und committen: Version/Build, Branch, Ausgangs-/letzter Commit, Dateien, erledigt/offen, bestandene/fehlgeschlagene Tests, Werkzeuge, Einschränkungen, private Prüfstandreferenzen ohne private Inhalte, Seeds, Reproduktionsbefehle, ZIP/SHA und exakter nächster Schritt. Bei Limit keine Credits kaufen; konsistenten Zwischenstand sichern, laufende Prozesse und fertige Prüfpunkte dokumentieren. Übernehmende KI prüft Remote-HEAD und vorhandene Ergebnisse vor Neustart; nur fehlende/ungültige Tests wiederholen. Keine kritischen Fehler verschweigen. Abschlussbericht beider Versionen mit Vorher/Nachher-Kennzahlen, Werkzeugstatus, Tests/Grenzen, Kompatibilität, iPhone offen, TEST-/ZIP-Links, SHA, Commits, Übergabe und unverändertem LIVE. Keine weitere Version oder vollständigen 20-Jahres-Lauf ohne neuen Auftrag.

**Exakter nächster Schritt:** Remote-Stand und vorhandene Werkzeuge prüfen, Berichte lesen, 4501-Branch vom bestätigten Ausgangspunkt anlegen, Phase 0 und Finanz-Soll-Ist beginnen. Noch keine Umsetzung, Werkzeuginstallation oder Tests durch diesen Planungseintrag.

## Aktuell · TEST 4.5.0 · Build 4500 · 30.12.2026

Branch dev/v4.5.0 im Repository rublmc/FCM-TEST. Aus 4.4.0 f75c31b, isolierter Langzeitstand 1059a5d, geprüfte Marktoptimierung 15c40a5, Browserprotokoll 7db0e59, Zwischenstände 2aae426 und 6065842. [TEST-Pfad](https://rublmc.github.io/FCM-TEST/test-v4500/) · [Bericht und persönliche Abnahme](FCM_TESTBERICHT_4.5.0.md) · [Ablauf](reports/v4.5.0/FORTSCHRITT.md) · [Auslieferungsnachweis im Entwicklungsbranch](https://github.com/rublmc/FCM-TEST/blob/dev/v4.5.0/reports/v4.5.0/VEROEFFENTLICHUNG.md).

20 Saisons bis Juli 2046 abgeschlossen, Seed 4501, 235.280 Ligaspiele, 20 Archive. Spielstand 11,03 → 11,56 MB. 228 negative Kassen nach Wechsel, 29 native Vereine zehn Abschlüsse in Folge negativ. Stärkemittel 5,85 → 6,41. Kein Eingriff in Spielbalance. Offene Risiken sind Finanztrend, Reproduzierbarkeit trotz gleichem Start, Ratingentwicklung und WebKit bei Decoderfehler mit kurzer WAV. Kein LIVE-Go. Persönliches iPhone und Originalton offen.

### Struktur und Schutz
candidates/v4.5.0 enthält die PWA. kernel.js verwaltet GameState, Simulation, Slotmigration und Paketprüfung. app.js, routes.js und Fachmodule projizieren den Zustand. design.css und dunkle Hochformatgestaltung unverändert, zehn Bankplätze, keine Porträts oder Einzeltrainingsfunktionen. Marktprojektion vermeidet nicht benötigte Preise, nutzt Intl.Collator. Spieler-IDs und Sortierreihenfolge im Paarvergleich geprüft. IndexedDB fcm27-test-4500 und fcm27-test-4500-packages, sw.js mit Prüfsummen und Scope, app-update.js mit Speicherschutz. Separate Datenbank-, Grafik-, Stadion- und Soundarchive über Paketmanager, keine privaten Inhalte in Git. Migration nur mit unabhängigen JSON-Kopien. Browsernachweise für 4.2.3, 4.3.2, 4.4.0 und den Langzeitstand. Programmarchiv backups/FC_Manager_27_v4.5.0.zip enthält diese Übergabe, Prüfbericht und Konzept.

### Verbindliche Fortsetzung
Vor Arbeiten Remote-HEAD, Übergabe, Berichte, laufende Prozesse und private Prüfpunkte prüfen. Keine Wiederholung gültiger Langläufe. Nächster konkreter Schritt ist der Abgleich der iPhone-Rückmeldung mit dem Prüfbericht. Finanzrisiko separat mit weiterem Seed und aktiver Vertragsplanung prüfen, keine automatische Änderung an Löhnen oder Einnahmen. Bei Codeänderungen Cache mit reports/v4.5.0/cache.py erneuern, Regression und Archivvergleich durchführen, TEST auf festen Commit pinnen und über HTTPS prüfen. Historie erhalten, Übergabe fortlaufend aktualisieren. [5.0.0](FCM_KONZEPT_5.0.0.md) ist ausschließlich eine Konzeptstudie. Keine Serverinstallation oder LIVE-Veröffentlichung ohne gesonderten Auftrag.

## Historische Arbeitsstände

## Aktuell · 30.12.2026 · TEST 4.4.0 Build 4400 ausgeliefert

LIVE bleibt 4.3.2 bei 41a67d7. Branch dev/v4.4.0, Kandidat 02ebf83, Archiv 942174e, Pages 844dd7b. [TEST starten](https://rublmc.github.io/FCM-TEST/test-v4400/) · [Übergabe](reports/v4.4.0/UEbergabe.md) · [Prüfbericht](reports/v4.4.0/TESTBERICHT.md) · [ZIP und Auslieferung](reports/v4.4.0/VEROEFFENTLICHUNG.md)

KI-Torwartwahl, Bank, Einsatzminuten, Pokalstatistik und Erholung zwischen Restspielen korrigiert. 9 + 9 Saisons mit DB 2.0.3 und Seeds 4401/4403/4406 abgeschlossen. Saisonendmessungen unter 60 Fitness von 24103 auf 7, Tore pro Ligapartie 2,570 auf 2,575. Begrenzte Stichprobe. Öffentliche Chromium- und WebKit-Prüfung bestanden. Keine Sportläufe wiederholen. Auf Michis persönliche iPhone-Abnahme und separate LIVE-Freigabe warten. Danach ausschließlich auf neuen Auftrag 4.5.0 für Stabilität, Performance, Speicher und Langzeitprofile bis 20 Spielzeiten, später 5.0.0 als gesondertes Online-Multiplayer-Projekt.

## Historische Arbeitsstände und frühere Planungen

## Verbindlicher nächster Arbeitsstand · 30.12.2026 · 4.4.0 geplant

Michi bestätigt 4.3.2 LIVE und beauftragt die Vorbereitung von 4.4.0 – Sportliche Balance. Der nachfolgende Auftrag ersetzt ältere abweichende Folgeplanungen (insbesondere 4.3.3 als nächsten Schritt); historische Berichte bleiben erhalten. Noch keine Umsetzung oder technische Abnahme von 4.4.0 durch diesen Dokumentationseintrag. Empfohlen: Codex Sol Mittel.

### Auftrag A–H
- A: Ergebnisverteilung, Tore, Heimvorteil, Überraschungen, Stärke-/Taktik-/Fitnesseinfluss, Tabellen, Torschützen und Auf-/Abstieg analysieren; nur belegte Schwächen korrigieren, keine Ergebnissteuerung oder Wiedereinführung des Chancenmodells.
- B: KI-Aufstellungen mit Haupt-/Nebenpositionen, Stärke, Fitness, Form, Verletzungen und Sperren; Formationen, Wechsel, Rotation und Nachwuchseinsatz prüfen. Zehn Bankplätze und bestehende Wechselregeln erhalten.
- C: KI-Transfers und Leihen nach Positionsbedarf, Alter, Stärke, Verträgen und Budget, einschließlich ROW soweit unterstützt. Finanzbalance 4.3.2 und bestehende Verträge schützen.
- D: Kadergrößen, Positionsbesetzung, Torhüter, Altersstruktur, Vertragsverlängerungen, Nachwuchsintegration und Auf-/Abstieg prüfen. Keine künstlichen starren Grenzen; Stärkeberechnung, Spieler-/Altersentwicklung und Nachwuchsgenerierung unverändert lassen, Probleme separat vorlegen.
- E: Fitnessverlust, Regeneration, englische Wochen, Training, Nationalteamlast, Verletzungen und Rotation prüfen; keine neuen Systeme ohne Bedarf.
- F: Ligen, Pokale, internationale Vereins- und Nationalteamwettbewerbe, Qualifikation, Phasen, Teilnehmer, Termine, Tabellen, Torschützen, Saisonübergänge und Speicherung prüfen. Liveticker 4.3.2 vollständig schützen: wettbewerbsbezogene Konferenz mit Wappen/Namen und mittigem Ergebnis, Livetabelle nur Wappen als Vereinskennung, live aktualisiert, getrennt klappbar, keine Tabelle bei reinen K.-o.-Phasen, Namen wie normale Aufstellung, Haupt-/Nebenpositionen auf Feld und Bank, direkte Wechsel.
- G: ausdrücklich reduzierter Umfang: drei Profile (europäischer Spitzenverein, durchschnittlicher Erstligist, unterklassiger Verein), jeweils drei vollständige Saisons auf unveränderter 4.3.2 vor Änderungen und drei auf 4.4.0 danach. 9 + 9 = insgesamt 18 Spielzeiten. Gleiche DB 2.0.3, Ausgangsstände, Vereine, Startdatum, Seeds, Managerstrategie und Browserbedingungen; Abweichungen dokumentieren. Gemeinsam Ergebnis-/Tabellen-/Wettbewerbs-, Kader-/Transfer-, Fitness-/Verletzungs- und finanzielle Kontrollwerte erfassen (Kontostände, Gehälter, Transfers, auffällige Vereine). Keine erneute vollständige Finanzmatrix. Keine routinemäßigen 5-/10-/20-Saisonläufe; zusätzliche Läufe nur bei konkretem Befund mit Begründung. Begrenzte Stichprobe, kein universeller Balancebeweis.
- H: gezielte kurze Einzel- und Regressionstests für Aufstellung, Sperren/Verletzungen, Rotation, Wechsel, Transfers/Leihen/Verträge, Auf-/Abstieg und Wettbewerbsübergänge. Neue und importierte 4.3.2-Karriere, Save/Reload, Saisonwechsel, JSON-Backup, vier Pakettypen, Offline, Update, Mehrfensterschutz, Liveticker, Finanzen, Aufgaben/Erinnerungen. Chromium und WebKit, Smartphone-Hochformat und PC; keine horizontalen Scrollprobleme oder neuen JS-Fehler.

### Ablauf und Schutz
Vor Beginn tatsächlichen LIVE-Stand prüfen, Ausgangscommit pinnen, Auftrag und Fortschritt in FCM-TEST hinterlegen. Referenzläufe vor Änderungen; Ist-Analyse, gezielte Korrekturen, Zwischencommits, Vergleichsläufe und Regression. Vorhandene Testwerkzeuge und geprüfte Ergebnisse wiederverwenden; bei Unterbrechung genaue Wiederaufnahme dokumentieren. Keine Änderung von Design, Stärke, Spielerentwicklung, Finanzsystem, DB 2.0.3, privaten Paketen, Spielständen, Stadion/3D, Nationalteamfunktionen oder Backup/Update-Grundsystem ohne gesonderte Zustimmung. Keine Spielerbilder, neuen Module, Datenbankaktualisierung, Multiplayer oder App-Store-Veröffentlichung in 4.4.0. Private Originaldaten bleiben außerhalb GitHub.

Nur FCM-TEST, getrennte Speicher/Worker/Cache; Version 4.4.0, öffentliche TEST-Auslieferung mit Hashprüfung und Offline-/Updateprobe. Geprüftes FC_Manager_27_v4.4.0.zip, Changelog, Testbericht, Roadmap, Fortschritt und diese Übergabe aktualisieren. Abschlussbericht mit Pins, A–H-Status, Befunden, Änderungen, unveränderten Mechanismen, Vorher/Nachher-Kennzahlen, Testgrenzen, zusätzlichen Läufen, TEST-/ZIP-Links und persönlicher iPhone-Checkliste. Nicht durchgeführte Tests kennzeichnen. Persönliche Abnahme und separate ausdrückliche LIVE-Freigabe zwingend.

### Weitere Roadmap
4.3.2 LIVE abgeschlossen laut Nutzer und vorhandenem Releasebericht; 4.4.0 sportliche Balance als nächster Auftrag; 4.5.0 Langzeitstabilität, Performance und Speicheroptimierung einschließlich umfassender Läufe bis 20 Saisons; 5.0.0 Online-Multiplayer als separates Vorhaben. Keine automatische Folgeentwicklung oder Veröffentlichung.

## Aktuell · 4.3.2 LIVE · Build 4302

Ausdrücklich freigegeben und öffentlich geprüft bei `41a67d7fbdf707ed8e91f5145382aa9b0a4bb3ae`. LIVE 4.2.3 ist auf `backup/live-v4.2.3-before-v4.3.2` gesichert. Das Update erhielt im lokalen Test Karriere und vier Pakettypen in Chromium und WebKit. HTTPS, Worker, manuelle Updatesuche und Offline-Wiederaufnahme sind auf dem öffentlichen LIVE-Pfad bestätigt. Das getrennte TEST-Archiv bleibt erhalten. [LIVE-Release und Backup](reports/v4.3.2/LIVE.md)

## Aktuell · Liveticker-Nachbesserung für 4.3.2 TEST · Build 4302

Persönliche iPhone-Abnahme des bisherigen Kandidaten laut Michi 11/12. Alle vier Liveticker-Anpassungen sind in TEST 4302 umgesetzt und öffentlich geprüft. Code `5117316`, Archiv `a445927`, Pages `58c708b`. Cache-Revision `1d97ad0afddda489`. Der Originaldatenbank- und Grafikpakettest nutzte eine getrennte 4203-Karriere. Update, bestehende Speicher, öffentliche Browser- und Offline-Prüfung sowie bytegleicher ZIP-Download sind bestätigt. Der bereits korrigierte öffentliche Build 4300 und sein aktualisiertes ZIP bleiben separat verifiziert. Nächster Schritt ist Michis erneute persönliche iPhone-Abnahme. LIVE bleibt 4.2.3. [Auslieferungsnachweis](reports/v4.3.2/VEROEFFENTLICHUNG.md)

## Historie · vorherige Abnahme 4.3.2 TEST · Build 4302 · 29.12.2026

### Öffentlich geprüft und ausgeliefert

Build 4302 ist technisch abgenommen. Spielcode-Pin `d75d6cab897d07321b6f882e8894955e87cd8d8c`, Kandidat mit ZIP `c1b01e35e38749c27516769a6c52657f3ef49451`, Pages-Commit `a5348094a77982c5813e177c86ad1877d95181b7`. Alle drei Sportpaare und die passive Kontrolle sind belegt. Ein dauerhafter Sportvorteil der nachhaltigen Strategie ist in der kurzen Stichprobe nicht nachgewiesen. Die öffentliche Auslieferung, alle 38 Kandidatendateien, Installierbarkeit in Chromium, Speicherung und Offline-Neustart in beiden Engines sowie der Archivdownload sind geprüft. Persönliche iPhone-Abnahme ausstehend. Die aktuelle Arbeit umfasst 4.3.1 und 4.3.2. Phase 4.3.3 wurde nicht begonnen. LIVE bleibt 4.2.3 bei `3ebce06`. [TEST 4302](https://rublmc.github.io/FCM-TEST/test-v4302/) · [Auslieferung](reports/v4.3.2/VEROEFFENTLICHUNG.md) · [Prüfbericht](reports/v4.3.2/TESTBERICHT.md)

### Technischer Prüfstand · 29.12.2026

Alle drei Sportpaare und die passive 4302-Kontrolle sind ausgewertet. Das wiederhergestellte Profil 4 verwendet in beiden Varianten dieselbe verifizierte Startkopie. Der Finanzprüfer für beide 4302-Läufe bestätigte gültige Vereinsstände bei 881 Vereinen. Die validierte Browserregression aus dem vorherigen Stand gilt für den unveränderten Kandidaten `d75d6cab897d07321b6f882e8894955e87cd8d8c`. Das Programm-ZIP ist geprüft. Die HTTPS-Auslieferung über den separaten Pfad und die öffentliche Browserprobe folgen. LIVE bleibt 4.2.3. [Prüfbericht](reports/v4.3.2/TESTBERICHT.md) · [Auslieferung](reports/v4.3.2/VEROEFFENTLICHUNG.md)

### Wiederaufnahme · 29.12.2026

Remote-Ausgangspunkt `f8861fa0b8ebe952e918587298fc6d96b6911907`. Die bestätigten Sportvergleiche für Profile 1 und 6 bleiben gültig. Im aktuellen Arbeitsbereich fehlen die privaten 4302-Ergebnisse und der frühere 4301-Saison-3-Prüfstand für Profil 4. Datenbank 2.0.3 ist lokal vorhanden und SHA-256-geprüft. Der fehlende 4301-Startstand für Profil 4 ist mit Seed 4319 auf dem archivierten Kandidaten `b43b5a8` nach drei fehlerfreien Spielzeiten wiederhergestellt und lokal mit SHA-256 gesichert. Das nachhaltige 4301/4302-Paar ist aus derselben Kopie vollständig ausgewertet. Der Finanzprüfer für 4302 bestätigte 881 gültige Vereinsstände. Die passive Kontrolle läuft aus derselben Kopie. Der Produktionskandidat bleibt `d75d6ca`. Aktive Pfade und nächste Prüfungen stehen im [Fortschritt](reports/v4.3.2/FORTSCHRITT.md). Technische Abnahme und TEST-Auslieferung stehen aus.

`dev/v4.3.2` baut auf dem technisch abgenommenen TEST 4.3.1 auf. Archivierter Referenzcommit `b43b5a887c38c494099d99bc56d300c587b63b5a`, letzter gesicherter 4.3.1-Auslieferungsbericht `8143538`. Belegte Korrekturen betreffen die nötige Positionsbesetzung beim Verkäufer und die Bewertung bezahlbarer ROW-Leihen. Der gezielte Vergleichstest ist bestanden. Nächster Schritt sind sportliche Vergleichsläufe mit drei Seeds, danach Auswertung, Browserregression und Migration. [Soll-Ist](reports/v4.3.2/SOLL-IST.md) · [Fortschritt](reports/v4.3.2/FORTSCHRITT.md) · [Übergabe](reports/v4.3.2/UEbergabe.md)

Der Spielcode ist bei `d75d6cab897d07321b6f882e8894955e87cd8d8c` auf GitHub gesichert. Die drei aktiven Paarprofile und die passive Wiederholung stehen in [Fortschritt](reports/v4.3.2/FORTSCHRITT.md). Daneben laufen Chromium und WebKit mit 4301-Import, zwölf Wettbewerbspfaden und isoliertem PWA-Update. TEST 4302 wartet auf diese Nachweise. Phase 4.3.3 folgt nach der technischen Abnahme.

Der Sportsuite-Stand `bcc124b` hatte am ersten Saisonübergang noch keine gültige Ergebnisausgabe. Aktuell läuft in `paired-resume/` der Startmodus `sport` aus identischen verifizierten Saison-3-Kopien je Profil. Zwei vollständige Folgesaisons pro Paar, drei Seeds und eine passive Wiederholung. Die erneuerte Messung protokolliert Fehler am Saisonabschluss und speichert nach jeder Saison. Chromium und WebKit haben die 4301-Importassertionen, vierzehn Wettbewerbspfade sowie Update und Offline absolviert. [Wiedereinstieg](reports/v4.3.2/FORTSCHRITT.md)

Aktuell sind zwei von drei Sportpaaren vollständig. Profile 1 und 6 bestanden auch den 4302-Finanzprüfer für 881 Vereine. Der letzte gesicherte Liveticker-Nachweis steht bei `5651be9`. Profil 4 und seine passive Kontrollkarriere bleiben offen. Erst nach ihrem Vergleich über eine 4302-Auslieferung entscheiden. [Fortschritt](reports/v4.3.2/FORTSCHRITT.md)

## Aktuell · 4.3.1 TEST · Build 4301

Die komplette Finanzmatrix ist technisch abgeschlossen. Acht Dreisaisonpaare und drei verlängerte Paare mit 10, 5 und 5 Saisons wurden mit Originaldatenbank 2.0.3 geprüft. Der Code-Pin ist `8d271c56ac2f6b20804eff644fd05b32c9f7876f`. Das Programmarchiv `backups/FC_Manager_27_v4.3.1.zip` wurde vollständig entpackt und dateigenau geprüft. SHA-256 `7f2e6f3f26e45787fafc6c604fe9f75bd7d3eac62c1e68524a1e6e14cd1908e0`. Der isolierte Pages-Pfad `test-v4301/` ist unter `b978ef7` ausgeliefert. HTTPS-Dateiabgleich, ZIP-Download und Offline-Wiederaufnahme sind in Chromium und WebKit bestätigt. Nächster Schritt ist die sportliche Bestandsanalyse auf `dev/v4.3.2`. LIVE bleibt 4.2.3. [Finanzprüfung](reports/v4.3.1/FINANZANALYSE.md) · [Auslieferung](reports/v4.3.1/VEROEFFENTLICHUNG.md)

## Aktuelle Entwicklung · 4.3.1 TEST / 4301 · 29.12.2026

Branch `dev/v4.3.1` auf `c57fb90`. Der gesicherte Simulationscode für die aktive Messung ist `8d271c56ac2f6b20804eff644fd05b32c9f7876f`. Die laufenden Referenzen bleiben auf `10d757d`. `4602454` sichert unter anderem die Korrektur des WebKit-Speicherfehlers und den Befund zur Wiederaufnahme. LIVE 4.2.3 bei `3ebce06`, veröffentlichter TEST 4.3.0 bei Pages `41b7024`.

Build 4301 korrigiert die Leihanteile in der KI-Transferreserve und verrechnet zweckgebundene Fan-Förderung erst beim tatsächlichen NLZ-Bauauftrag. Chromium und WebKit bestätigen Migration einer 4300-Kopie mit Originaldatenbank 2.0.3, private 4.2.3-Kopie offline, Postfach und Auszahlung sowie Einmalbuchung bei zwei Fenstern. Die PWA-Updateprobe bestand mit neutralen Paketen nach einem WebKit-Timeout im Test des Schreibfehlers. Eine veraltete Versionsantwort im Worker wurde bei der Prüfung der Auslieferungskennungen korrigiert. Der Förderseed wird in der Karriere festgehalten. Ein sporadischer WebKit-Hänger bei absichtlich ausgelösten Schreibfehlern wurde auf den Wartezustand nach synchronem Speicherabbruch eingegrenzt. Der neue Pin beendet diesen Zustand erst nach angefordertem Transaktionsabbruch. Chromium und WebKit haben am neuen Pin den blockierten Fehlerfall ohne Abbruchbenachrichtigung, das erfolgreiche Folgeupdate und den Offline-Neustart mit Originaldatenbank und Originalgrafiken bestanden. Die Matrix für den Simulationscode nutzt acht Profilpaare mit Seeds 4301, 4319 und 4327. Bei Wiederaufnahme zuerst Prozesse, fertige Ergebnisse und Prüfstände im privaten Bereich prüfen. Der Vergleich eines Browserneustarts mit dem durchgehenden Lauf wich im weiteren Saisonverlauf ab, obwohl die geprüften Spielstanddaten nach Import stimmten. Die verlängerten Läufe verwenden deshalb paarweise dieselben Browserneustarts. Danach gepaarte Bilanzen und Förderhäufigkeit auswerten und die technische Freigabe prüfen. 4301 ist noch nicht veröffentlicht. Phase 4.3.2 folgt nach seiner Abnahme. [Matrix](reports/v4.3.1/MATRIX.md) · [Versionsübergabe](reports/v4.3.1/UEbergabe.md) · [Prüfbericht](reports/v4.3.1/TESTBERICHT.md)

### Wiederaufnahme · 29.12.2026

Die neue kompakte Matrix hat zwei vollständig validierte 4300-Dreisaisonvarianten für die Profile 1 und 2. Die zugehörigen 4301-Prozesse wurden nach Unterbrechung vor ihrem ersten Saisonabschluss neu gestartet. Der Code-Pin bleibt `8d271c5`. Der letzte bestätigte Remote-Stand vor dieser Änderung war `ebeeced36d5b784fc6b1a88cf5f187d31d3c1a89`. Der nächste Schritt ist die kompakte Auswertung aller acht Profilpaare, gefolgt von den aus Saison drei verlängerten Profilen 1, 4 und 6. Der Starter übernimmt den geprüften Saisonstand bytegleich und verweigert fehlende Stände. Bei der Wiederaufnahme die [Matrix](reports/v4.3.1/MATRIX.md) und die privaten Prozessprotokolle prüfen.

`6bd0756427efb5c621e80f76809401dbf71cf78a` ist auf GitHub gesichert. Die Testautomation weist kompakte Teilprüfstände zurück, wenn ein Neustart die Bedingungen des Vergleichs verändern würde. Ein Verpackungstest des unveränderten Code-Pins bestätigte ZIP-Integrität, 38 identisch wiederhergestellte Programmdateien und den Offline-Worker. Die bestehende Pages-Pipeline auf FCM-TEST `main` ist geprüft. Programm-ZIP und Veröffentlichung folgen nach erfolgreich abgeschlossener Finanzmatrix. [Auslieferungsprüfung](reports/v4.3.1/VEROEFFENTLICHUNG.md)

Profile 1 und 2 sind als Dreisaisonpaare ausgewertet. Das zusätzliche Kandidaten-Audit prüfte je 881 Vereinsbudgets, eindeutige KI-Saisonabrechnungen und Förderobergrenzen. Native und ROW-Vereine erhielten in der dritten Saison geprüfte KI-Förderzahlungen. Im privaten Bereich folgen die übrigen Paare. Der Spielcode-Pin bleibt gleich. [Reproduktionsbefehle und Prüfstand](reports/v4.3.1/MATRIX.md)

Profile 3 und 4 sind inzwischen ebenfalls als Dreisaisonpaare abgeschlossen. Der Zwischenbefund umfasst vier vollständige Paare mit allen drei Seeds. Der letzte gesicherte Audit-Commit ist `93a408974fa971718cef5d0fa1debe8e2fbcf2d4`. Die Referenzläufe für Profile 5 und 6 laufen. Die vollständige Vergleichs- und Langzeitauswertung bleibt Freigabebedingung. [Finanzanalyse](reports/v4.3.1/FINANZANALYSE.md)

Aktueller Prüfstand: Sechs vollständige Paare, einschließlich der beiden unteren deutschen Ligen. Die beiden restlichen kompakten Profile 7 und 8 laufen. Runner-Commit `05e71100872f270e7ee3b515bcb6b9cf3466fb3a` behandelt einen unvollständigen Langzeitbericht ohne Prüfstand, indem er den verifizierten kompakten Saisonstand übernimmt. Die Probe bestand. Beim Wiedereinstieg die laufenden Gruppen und die privaten Prüfsummen prüfen und die abgeschlossenen Varianten weiterverwenden. [Fortschritt](reports/v4.3.1/FORTSCHRITT.md)

Aktueller Prüfstand nach Abschluss der kompakten Matrix: 8/8 Paare mit 24 Referenz- und 24 Kandidatensaisons sind identitätsgeprüft, alle acht Kandidaten bestanden das Finanz-Audit für 881 Vereine. Die letzte Zwischenfreigabe-Dokumentation war `b0bafbd`. Der nächste Schritt ist die Auswertung der laufenden verlängerten Profile 1, 4 und 6. Sie arbeiten im privaten `matched-extended/` und setzen auf den vollständig geprüften kompakten Ergebnissen auf. Die nativen Defizitzahlen sind im Kandidaten in fünf kompakten Profilen höher. Daher Häufigkeit, Dauer und Ursachen vor der Abnahme prüfen. [Messwerte und Einordnung](reports/v4.3.1/FINANZANALYSE.md)

Nach der nächsten Unterbrechung ist das erste Fünfsaisonpaar vollständig und ausgewertet. Profil 4 blieb bei Einmalbuchungen und Fördergrenzen fehlerfrei. Die ersten vier Saisons des betreuten Startvereins endeten positiv. Vor Saison fünf wechselte der Manager im Kandidaten zu einem anderen Verein. Profil 1 setzt seine Referenz ab Saison sieben fort. Sein Kandidatenlauf und Profil 6 nutzen unveränderte, bereits geprüfte Saison-3-Stände. Der bestätigte Remote-Stand vor Wiederaufnahme war `b5099e7d328257b5948945b23b2fa4704359aef7`. Pages und LIVE wurden nur lesend geprüft. [Wiedereinstieg](reports/v4.3.1/MATRIX.md)

Der überprüfte Remote-Head war `e9cb0dca2be0081772aff6e424d211ac8e8b87c1`. TEST-Pages und LIVE stehen weiterhin auf `41b7024` bzw. `3ebce06`. Für 4.3.2 und 4.3.3 lagen keine Remote-Entwicklungsbranches vor. Der 4301-Kandidatenbaum entspricht weiterhin dem Simulationspin `8d271c5`. Finance-Audit, Förderregeln und native/ROW-Förderprüfung wurden in der neuen Umgebung ausgeführt und bestanden. Die 36 Worker-Hashes, Versionsantwort und separate Manifest-ID wurden bestätigt.

Die frühere private 4301-Matrix war in dieser Arbeitsumgebung nicht vorhanden. Verifizierte 4300-Historie und Browsernachweise werden weiterverwendet. Eine neue 4300/4301-Paarmessung mit lokal vorhandenem Paket 2.0.3 läuft mit den dokumentierten Profilen und mit deterministischer Initialisierung der Nationaltrainerangebote. Die Freigabe wartet auf diese Messung sowie die verlängerten Läufe. Für den Wiedereinstieg zuerst `reports/v4.3.1/MATRIX.md` lesen. Es wurde ausschließlich FCM-TEST bearbeitet.

## Aktueller TEST-Stand · 4.3.0 · Build 4300

Technisch abgenommen und über FCM-TEST ausgeliefert. Der [öffentliche TEST-Kandidat](https://rublmc.github.io/FCM-TEST/test-v4300/) entspricht dem geprüften Code-Baum `546be26` und dem archivierten Kandidatencommit `10d757d2e489504287958206f83887493a46c045`. TEST-Pages-Commit `41b702421ade222ff9f44dc0903ef250d40f06c8`. [GitHub-Actions-Lauf 52400963849](https://github.com/rublmc/FCM-TEST/actions/runs/52400963849)

Mit dem nachgereichten Originalpaket 2.0.3 wurden alle acht Profilpaare mit 24 Referenz- und 35 Kandidatensaisons ausgewertet. Chromium und WebKit bestätigten Mehrfensterschutz, Finanzbuchungen, Migration, zwölf Wettbewerbspfade, lokale Updates und die öffentliche Offline-Wiederaufnahme. Die Spielstand- und Paketdatenbanken sowie der Worker-Scope sind für 4300 getrennt. Das Programm-ZIP ist nach Entpacken bytegleich mit dem Kandidaten. Der öffentliche ZIP-Download wurde ebenfalls bytegleich geprüft. Persönliche iPhone-Abnahme und separate LIVE-Freigabe stehen aus. LIVE bleibt 4.2.3 bei `3ebce06`.

Die nachgereichten 4.2.3-Dateien dienten der privaten Migration und dem lokalen LIVE-Updateversuch. Die frühere private Gegenmatrix war nicht verfügbar. Sie wurde mit dem Originalpaket 2.0.3 vollständig neu erzeugt. Die Zusatzmessung mit 2.0.0 bleibt historisch separat dokumentiert. Privatdateien und Einzelbilanzen verbleiben außerhalb des Repositories. Nächster Schritt ist Michis persönliche iPhone-Abnahme. [Prüfbericht](reports/v4.3.0/TESTBERICHT.md) · [Fortschritt](reports/v4.3.0/FORTSCHRITT.md) · [Veröffentlichungsplan](reports/v4.3.0/VEROEFFENTLICHUNG.md)

## Aktueller verbindlicher Stand · 4.2.3 LIVE · Build 4203

Freigegeben von Michi. LIVE-Commit `3ebce06343165785121df31ec5dd409daf975da7`, TEST-Kandidat `219814cd0dc12617dd8dcc7c9b802f617ea51753`. 4.2.2 ist auf `backup/live-v4.2.2-before-v4.2.3` gesichert. Lokale Updateprobe in Chromium und WebKit mit Karriere und vier Pakettypen bestanden. Keine Folgeentwicklung begonnen. [LIVE-Bericht](reports/v4.2.3/LIVE.md)

## Aktueller Arbeitsstand · 28.12.2026 · 4.2.3 TEST / 4203

Branch `dev/v4.2.3`. Kandidat und ZIP liegen bei `219814cd0dc12617dd8dcc7c9b802f617ea51753`. TEST-Pages-Commit `e84cbdd79cf2c8ee168c608fadc6888755cd0af5`, Workflow [52317656590](https://github.com/rublmc/FCM-TEST/actions/runs/52317656590). Technisch geprüft in Chromium und WebKit, darunter Altspielstände 4.2.0 und 4.2.2, Trainerwechsel, sechs Breiten, Update und Offline sowie jeweils drei Spielzeiten bis 2029/30. Die öffentliche Auslieferung ist über HTTPS dateigenau geprüft. In beiden Browsern funktionierten Start, Karriere, Aufgaben, Nachrichten, Einstellungen, manuelle Updatesuche und Offline-Wiederaufnahme. [TEST-PWA](https://rublmc.github.io/FCM-TEST/test-v4203/) Persönliche iPhone-Abnahme offen. LIVE bleibt 4.2.2. [Prüfbericht](reports/v4.2.3/TESTBERICHT.md) · [Fortschritt](reports/v4.2.3/FORTSCHRITT.md) · [Versionsübergabe](reports/v4.2.3/UEbergabe.md)

## Freigegebene Entwicklungsroadmap · 28.12.2026

Michi bestätigt die Reihenfolge: Qualität, Fairness und Stabilität statt weiterer großer Funktionen. Planung freigegeben; keine automatische LIVE-Freigabe.

- **4.2.3 Manager-Erinnerungen:** bestehende Aufgaben/Posteingang erweitern, Fan-Termine und Mannschaftstrainingsplan sowie weitere bestehende Aufgaben bedarfsgerecht erinnern; konfigurierbare Spielzeitintervalle, keine Duplikate, Erledigung nach tatsächlicher Aktion bzw. bewusster Überprüfung, pro Karriere persistent. Kein individuelles Spielertraining neu einführen, keine Erinnerung daran. Bestehende Fünf-Spiele-Backupregel schützen.
- **4.2.4 Finanzbalance:** Ist-Code und Mehrjahresdaten zuerst analysieren. TV, Sponsoren, Gehälter, Transfers, Zuschauer, Ausbau, Auf-/Abstieg, Prämien, KI-Finanzen und Inflation prüfen. Seltene Fan-/Förderangebote über bestehenden Posteingang, bedarfsabhängig, begrenzt und möglichst zweckgebunden; sehr reiche Vereine ausschließen, Missbrauch durch absichtliche Geldverschwendung verhindern, KI fair berücksichtigen. Keine separate Investorenverwaltung. Konkrete Schwellen und Beträge erst anhand Simulation kalibrieren.
- **4.2.5 Sportliche Balance:** Transfer-KI, Spieler-/Jugendentwicklung, Reputation, Simulation und langfristige Aufstiegschancen prüfen und gezielt optimieren.
- **4.3.0 Stabilität:** Regression, Performance, Spielstandmigration und Langzeitläufe bis 20 Spielzeiten mit mehreren Seeds, kleinen und großen Vereinen sowie unterschiedlichen Managementstrategien. Kleine Vereine sollen durch gutes Management langfristig aufsteigen können, ohne Erfolgsgarantie oder künstliche Vorteile; große Vereine dürfen bei Missmanagement abstürzen.

Vor jeder Version tatsächlichen GitHub-Stand prüfen, nur nachgewiesenen Verbesserungsbedarf bearbeiten, ausschließlich isoliert in FCM-TEST entwickeln. Bei jedem relevanten Zwischenstand diese zentrale Übergabe mit Commit, erledigten/offenen Aufgaben, Testergebnissen, Einschränkungen und exaktem Wiedereinstieg aktualisieren; versioniertes ZIP samt SHA und Übergabe sichern. Private Referenzpakete (DB 2.0.3, Grafik 1.4, Sound 2, Stadion 2.0) und persönlicher JSON-Spielstand bleiben privat. LIVE nur nach ausdrücklicher separater Freigabe. Keine Spielcodeänderung durch diesen Planungseintrag.

## Aktueller verbindlicher Stand · 28.12.2026 · 4.2.2 (Build 4202)

- LIVE: [Spiel](https://rublmc.github.io/FCM/start.html), Commit `979223dff8a452671f98f2d3419e945af25832d2`, Release 13:10 MEZ. TEST: [Spiel](https://rublmc.github.io/FCM-TEST/test-v4202/), Pages-Commit `b001cde533942487553302d03572eb5f8058fe12`, 12:50 MEZ; Kandidat `017228f4e59e353b9a2b2853ccdd546a223531ab`.
- LIVE-Freigabe erfolgt; LIVE und TEST auf 4.2.2. Historische Angaben zur noch ausstehenden Freigabe sind überholt.
- App & Offline: Updatesuche, sichere Aktivierung nach bestätigtem Speichern, Offline-Reparatur; Sperre bei defekten Dateien, Schreibfehlern oder weiteren offenen Fenstern. Vereinsauswahl-Fix 4.2.1 erhalten.
- Laut LIVE-Bericht Chromium/WebKit: Upgrade 4.2.1 mit neutraler Karriere und vier Pakettypen, Offline-Neustart und Updateprotokoll bestanden. 36 HTTPS-Antworten bytegleich geprüft; LIVE-Speicher und PWA-Identität unverändert. Persönliche iPhone-Abnahme und persönliche Spielstände nicht geprüft.
- LIVE-ZIP und SHA-256 unter backups/live/v4.2.2; TEST-ZIP unter backups/FC_Manager_27_v4.2.2.zip. Rückfallsicherung: backup/live-v4.2.1-before-v4.2.2; regulärer Revert, kein Force-Push. Keine privaten Pakete oder persönlichen Spielstände in den geprüften ZIPs.
- Nächster Schritt: persönliche iPhone-Abnahme, JSON-Export vor persönlichen Tests; keine Folgeversion ohne Auftrag. Entwicklung ausschließlich TEST, LIVE nur nach neuer ausdrücklicher Freigabe. Vor Folgearbeiten tatsächlichen GitHub-Stand prüfen.
- Quellen: [LIVE-Bericht](reports/v4.2.2/LIVE.md), [TEST-Bericht](reports/v4.2.2/TESTBERICHT.md), [Versionsübergabe](reports/v4.2.2/UEbergabe.md). Dokumentationsabgleich, keine neuen Laufzeittests oder Spielcodeänderungen.

## 4.2.2 · Live veröffentlicht

Der öffentliche Live-Stand `979223d` wurde über HTTPS geprüft. Die Updatefunktion ist unter Einstellungen → App & Offline verfügbar. Live-Speicher, Paketbestände und der Rückfall auf 4.2.1 sind abgesichert. [Live-Bericht und Archiv](reports/v4.2.2/LIVE.md)

## 4.2.2 TEST · Updatefunktion wiederhergestellt

Basis ist LIVE 4.2.1 bei `a52c670`. Manuelle Updates und Offline-Reparatur sind in Chromium und WebKit geprüft. Der 4.2.1-Bestand und alle vier Pakettypen bleiben beim Testupdate erhalten. Die damalige ausstehende Nutzerfreigabe wurde inzwischen erteilt. [Übergabe](reports/v4.2.2/UEbergabe.md) · [Prüfbericht](reports/v4.2.2/TESTBERICHT.md)

## 4.2.1 LIVE · Vereinswappen

Version 4.2.1, Build 4201, ist auf FCM LIVE. Chromium und WebKit bestätigten die Übernahme des Spielstands, aller vier Paketbestände und den Worker-Wechsel. [Release und Rückfall](reports/v4.2.1/LIVE.md)

## 4.2.1 TEST · Vereinswappen

Die Vereinsauswahl nutzt einheitliche 38-Pixel-Wappen. Beide Browser prüften 647 Vereine über 37 Ligen und das private Stadionpaket 2.0. Die persönliche iPhone-Prüfung bleibt offen. [Übergabe](reports/v4.2.1/UEbergabe.md)

## 4.2.0 TEST · Individuelle Stadien

Das private Originalpaket mit 18 Bildern und ein neutrales Paket mit 96 Vereins-IDs wurden in Chromium und WebKit geprüft. Persönliche iPhone-Abnahme offen. [Übergabe](reports/v4.2.0/UEbergabe.md)


## 4.1.1 TEST · Nachtrag zu ROW-Flaggen

Die private Folgeausgabe 2.0.3 ergänzt 43 offene Anzeigenachweise. TEST übernimmt diese Angaben beim Öffnen gespeicherter Karrieren. Drei Flaggen bleiben offen. [Prüfbericht](reports/v4.1.1/TESTS.md)

## 4.1.1 TEST · ROW-Flaggen

Die Spielanzeige nutzt jetzt die vorhandenen sportlichen Verbandsangaben des Datenbankpakets 2.0.3. Beide Browser bestätigten 25 Flaggen im Brøndby-Kader. [Auslieferung und Prüfbericht](reports/v4.1.1/AUSLIEFERUNG.md)

## 4.1.1 TEST · Einheitlicher Spielerbestand

Build 4101 migriert alte getrennte Roster in die zentrale Spielerliste. Der bereitgestellte 4.1.0-Spielstand wurde auf einer unabhängigen Kopie in Chromium und WebKit geprüft. Brøndbys 25 Spieler sind mit separat installiertem Paket auch über die im Altspielstand gespeicherte Wettbewerbs-ID erreichbar. Datenbank 2.0.3 wurde privat erzeugt. Der LIVE-Auftrag wurde gestoppt. [Übergabe](reports/v4.1.1/UEbergabe.md) [Geprüfte TEST-Auslieferung](reports/v4.1.1/AUSLIEFERUNG.md)

## 4.1.0 · Öffentliche TEST-PWA bestätigt

Build 4100 ist mit eigenem Pages-Pfad, Cache und Speicher bestätigt. Der Entwicklungsstand und das Backup sind gepinnt. Folgeaufgabe L ist der Test mit der tatsächlichen Gesamtdatenbank aus dem gesonderten Auftrag. [Übergabe](reports/v4.1.0/UEbergabe.md)

## 4.1.0 · Langzeit- und Browserabnahme

Der ROW-Prüfstand ist auf dem Spielbranch gesichert. Erste Saisonwechsel, Importkapazität, Nominierung und Offline-Wiederaufnahme sind belegt. Offene Prüfpunkte bleiben in der versionsbezogenen Übergabe. [Übergabe](reports/v4.1.0/UEbergabe.md)

## 4.1.0 · Transfers und Wettbewerbe

Der Spielbranch hat gemeinsame Transferpfade und eine ergebnisabhängige UEFA-Auswahl für ROW. Die Abnahme verwendet neutrale Kader und reproduzierbare Seeds. [Übergabe](reports/v4.1.0/UEbergabe.md)

## 4.1.0 · Hintergrundbetrieb und KI-Kader

Der Kalender nutzt gemeinsam verwaltete ROW-Spieler und speichert Hintergrundtabellen. Nächster Schritt ist der Transferanschluss im Spielbranch. [Übergabe](reports/v4.1.0/UEbergabe.md)

## 4.1.0 · Spielentwicklung und Datenbank getrennt

Verbindliches ROW-Importschema und nachprüfbarer Zwischenstand im Spielbranch. Technische Prüfungen verwenden neutrale Kader. [Übergabe](reports/v4.1.0/UEbergabe.md) · [Importschema](reports/v4.1.0/ROW_IMPORTSCHEMA.md)

## 4.1.0 · Originalgrafik geprüft

Chromium und WebKit bestätigten den Frischimport v1.4, 860 dekodierte Bilder und 39/39 ladbare externe Wappen in einer Kopie des Originalbackups. Der direkte Wechsel vom nicht auffindbaren privaten Paket v1.3.1 bleibt offen. [Originalprüfung](reports/v4.1.0/ORIGINALPRUEFUNG.md)

## 4.1.0 · Migration und PWA geprüft

Eine separat erzeugte 4.0.2-Testkarriere wurde in Chromium und WebKit exportiert, in 4.1.0 als Kopie importiert und zweimal geöffnet. Der Abgleich bestätigte unveränderte Liga- und Pokalspielpläne sowie Spieler-IDs, Vereinszuordnungen und Stärken. Offline-Start und Wiederaufnahme bei gestopptem Server wurden geprüft. Originalpakete und 4.0.2-Nutzerbackup fehlen weiterhin für die Endabnahme. [Migrationsnachweis](reports/v4.1.0/MIGRATION.md) · [Prüfbericht](reports/v4.1.0/ABNAHME.md)

## 4.1.0 · Wettbewerbsgrenzen und Kaderpilot

Chromium und WebKit haben eine kontrollierte Neuauslosung mit eindeutigem Celtic-Teilnehmer, UEFA-Länderprüfung und Vaduz in der Schweizer Liga außerhalb des Schweizer Pokals geprüft. Die offizielle Lech-Kaderliste enthält 29 geprüfte Spielerprofile. Angaben zu Staatsangehörigkeit und Nationaleligibilität sind dort noch nicht belegt. Die technische Endabnahme bleibt offen. [Zwischenprüfung](reports/v4.1.0/ABNAHME.md) · [Funktionsmatrix](reports/v4.1.0/FUNKTIONSMATRIX.md)

## 4.1.0 · Entwicklung begonnen

Ausgangsbranch 5b3b382, separater Build 4100. Die ersten Schritte A, B und F sind implementiert und mit neutralen Browserfixtures geprüft. Das öffentliche Register enthält alle 211 gelisteten Vereinsidentitäten. Freundschaftsspiel-IDs, atomarer Grafikpaketwechsel und die direkte Trainersperre für nicht spielbare Vereine sind abgedeckt. Originale Privatpakete und privater Spielstand für die Vollabnahme angefordert. Kaderrecherche, Hintergrundsimulation, Qualifikation, Nationaleligibilität und Mehrsaisonprüfung bleiben offen. [Aktueller Stand](reports/v4.1.0/UEbergabe.md)

## 4.1.0 – Codex-Auftrag vorbereitet (26.12.2026)

Nächster Schritt: [verbindlicher Codex-Auftrag v4.1.0](reports/v4.1.0/CODEX_AUFTRAG_4.1.0.md). Grafikpaket v1.4 vollständig (211/211 ROW), echte Kader und Hintergrundsimulation noch offen. RDW-01/02/03/10 zuerst absichern, danach Kader, Markt, Wettbewerbe, Nationalteams und Trainer-Sperre. Private Eingaben lokal, keine Veröffentlichung. Ausführung erst nach persönlicher 4.0.2-Abnahme und ausdrücklichem Start durch Michi; keine Live-Freigabe. Beide zentralen Dokumente bei jedem relevanten Fortschritt weiterführen.

## 4.1.0 PLANUNG · Wappenpaket v1.4 vollständig (26.12.2026)

**Grafikbestand 211/211 ROW-Vereine vollständig**; private Grafikdateien bleiben außerhalb GitHubs. 8 fehlende Wappen ergänzt (Víkingur Gøta, Europa FC, St Joseph's FC, FC Ballkani, KF Dukagjini, FK Dečić Tuzi, FK Mornar Bar, OFK Petrovac), 7 historische 70px-Quellen ersetzt (Atlètic Escaldes, HB Tórshavn, KÍ Klaksvík, NSÍ Runavík, Floriana, Marsaxlokk, Valletta). Alle 15 über Bert Kassies' [Vereinsarchiv](https://kassiesa.net/uefa/clubs/index.html) als echte transparente PNG (400×400 bzw. NSÍ 400×399), visuell geprüft und verlustfrei WebP gespeichert. Wikipedia-Dateiseite Víkingur zusätzlich geprüft (nicht frei lizenziert); Quellenangaben je Datei in graphicsmap und [Vereinsliste](reports/v4.1.0/VEREINSLISTE.csv). Keine generelle Rechtefreigabe; nur private Verwendung, kein öffentlicher Vertrieb. Aktuelle offizielle Fassung nicht einzeln bestätigt.

860 Bilddateien, 2.296 ID-/Alias-Zuordnungen; alle 2.228 bisherigen Schlüssel unverändert, 68 neue, keine Alias-Kollision. 845 unveränderte bisherige Bilddateien byteidentisch, sieben ersetzt, acht neu. ZIP 15.491.158 Bytes; ZIP + Bildbytes 30.830.606 Bytes (ohne Browser-/DB-Overhead). SHA-256 `68097e6a6abe234938e735e570f9c03b8e522987fdfff7cc8b32c3b58fd560a4`. CRC, Bildprüfung, Quellen-/Pfad-/ID-Prüfung, ursprüngliche Import- und Resolverlogik 4.0.2 (isolierter Node-Harness) bestanden: 211/211 ROW, 670/670 DB-Club-IDs, 39/39 externe Bestandsaudit-IDs direkt zugeordnet. RDW-10 unverändert: nur 29/39 externe Bestandsaudit-IDs tatsächlich als Bild im bisherigen Resolver, zehn reale Pokalgegner durch legacySynthetic blockiert, Spielcodefix noch erforderlich.

**Chromium 4.0.2-TEST praktisch:** direkter Austausch v1.3.0 → v1.4.0 scheitert an „Zu wenig Browserspeicher. Das bisherige Paket bleibt erhalten.“ Ausschließlich altes QA-Grafikpaket zuerst exportiert (SHA identisch zum v1.3.0-Original), anschließend entfernt; Frischimport v1.4.0 erfolgreich, nach Reload weiterhin installiert, vorhandene Testkarriere FC Vaduz geladen, 10/10 Blob-Wappen dekodiert. Datenbank und QA-Spielstand erhalten. WebKit/physisches iPhone noch nicht geprüft. Keine Spielcodeänderung, keine privaten Dateien im Repository, kein Live-Merge. Kader/ROW-Hintergrundsimulation noch Planungsauftrag, nicht implementiert.

## 4.1.0 PLANUNG · Wappenpaket v1.3.1 (26.12.2026)

Fortsetzung des privaten Grafikpakets v1.3: zusätzlich FK Sutjeska Nikšić (Guardian PA-ID 32860, [GitHub-PNG](https://github.com/guardian/football-assets/blob/main/source/crests/32860.png), Blob `1527948f5e1cb7deda42bb09a5f0ded0b79efc29`, sichtgeprüft, 2000×2000 RGBA → 512×512 verlustfreies WebP; aktuelle offizielle Fassung nicht einzeln bestätigt). 852 Bilder, 2.228 ID-/Alias-Zuordnungen, 203/211 ROW-Vereine mit Bild (7 vorläufig); 8 offen: FRO Víkingur, GIB Europa und St Joseph's, KOS Ballkani und Dukagjini, MNE Dečić, Mornar, Petrovac. ZIP 15.274.477 Bytes, geschätzter Bedarf für ZIP plus Bildbytes 30.398.969 Bytes, SHA-256 `1df35386392eadc0ecdf6207b3b5b75378edfae651015c5ad7fd2cc126a0676d`. CRC/Bilddekodierung/Zuordnungen und originale 4.0.2-Importlogik (Node isoliert) bestanden: 670/670 DB-IDs, 39/39 externe Bestandsaudit-IDs, 29/39 echte Grafikquellen; RDW-10 unverändert. Chromium-Frischimport v1.3.0 früher praktisch bestanden; erneuter v1.3.1-Import nicht bestätigt (lokaler Chromium schließt beim Start; Cloud-Browser nur vorherigen isolierten QA-Stand geprüft). WebKit-Binary fehlt. FFK-Verbandsseite zeigte Ballkani/Dukagjini, Bildquellen luden nicht, alternative Quelle zeigte Sicherheitsprüfung. Keine falschen Ersatzwappen. [QA-Bericht](reports/v4.1.0/QA_WAPPENPAKET_V1.3.md) · [Vereinsliste](reports/v4.1.0/VEREINSLISTE.csv). Privater ZIP und Backup bleiben außerhalb GitHubs. Keine Spielcodeänderung oder Live-Veröffentlichung.

## 4.1.0 PLANUNG · Wappenpaket v1.3 und Gegnerinventur (26.12.2026)

[QA-Bericht v1.3](reports/v4.1.0/QA_WAPPENPAKET_V1.3.md) · [aktualisierte Vereinsliste](reports/v4.1.0/VEREINSLISTE.csv). 211 eindeutig ermittelte ROW-Vereine, 202 Grafikzuordnungen (davon sieben vorläufige historische Wappen), neun ohne geeignete Datei. 94 neue Bildquellen, 851 deduplizierte Bilder, 2.219 Schlüssel; alle 670 DB-Club-IDs und 39 externe IDs des privaten Bestandsaudits im Grafikpaket vorhanden. ZIP 15,23 MB (−25,5 %), keine Grafiken oder Spielstanddateien im Repo. Chromium 4.0.2-TEST: direkter Austausch des vorhandenen Pakets scheitert weiterhin an Browserquota, Frischimport nach gesichertem Entfernen ausschließlich des alten QA-Grafikpakets erfolgreich; Reload und neun dekodierte Wappen bestanden. WebKit offen. **RDW-10 (P0):** legacySynthetic-Filter in kernel.js 545–553 blockiert trotz korrekter Zuordnung zehn reale deutsche Pokalgegner ohne referenceData.AMATEUR_CLUBS. 29/39 echte Grafikquellen im originalen Resolver-Test; stabile geprüfte Club-ID-Migration nötig. Keine Spielcodeänderung; kein Live-Merge, kein zusätzlicher Entwicklungsstart. Frühere 4.0.2-Abnahme unverändert.

## 4.1.0 PLANUNG · Rest der Welt (26.12.2026)

**Kein Entwicklungsstart, keine Live-Freigabe.** Nach unabhängiger Bestandsprüfung des 4.0.2-Kandidaten ist das [technische Konzept mit QA-Befunden RDW-01–09](reports/v4.1.0/KONZEPT_REST_DER_WELT.md) und die [Vereinsliste mit 198 externen realen Vereinen](reports/v4.1.0/VEREINSLISTE.csv) vorbereitet. Alle 42 SPFL-Teams berücksichtigt; 108 externe Wappen zugeordnet, 90 offen. Privates Grafikpaket v1.2: 779 Bilder, 1.875 Zuordnungen, alle 670 nativen Club-IDs und alle zehn fehlenden Screenshot-Wappen im Resolver geprüft. ZIP nicht im Repository. Chromium: Zwischenpaket und isolierte Vaduz-Karriere erfolgreich; finaler Austausch wegen Browserquota abgebrochen, bisheriges Paket erhalten. Frischimport des Endpakets und WebKit offen. P0: stabile IDs, fr_-Doppelidentitäten, Speicherbedarf. Weitere P1: echte Kader, Transfers/Verträge/Entwicklung, Nationaleligibilität, Qualifikation, Trainerwahl sperren, vollständige Wappen. Der private Datenbank-ZIP fehlt referenceData; aktuelles Spielstand-Backup zur vollständigen Gegnerinventur noch erforderlich. Keine realen Kader behaupten, bevor Quellen abgeglichen sind. Bestehende 4.0.2-Abnahme bleibt separat verbindlich; 4.1.0 erst nach persönlicher Freigabe auf einem isolierten Kandidaten umsetzen.

## 4.0.2 TEST · Ausgeliefert und geprüft

Michi hat den Arbeitsbeginn bestätigt. Branch dev/v4.0.2, Build 4002, Kandidat candidates/v4.0.2. Basis 51be165c5f1d658418c524240e8b8bd210449c5d. Referenz 4.0.1 b3a16a74a2a55173bb41325e45f20637664a45ab und TEST-Pages-Ausgang 4d86ef5b38219b03157af6371c519cdb8521cbe4. [Auftrag](reports/v4.0.2/CODEX_AUFTRAG_4.0.2.md)

Fester Kandidat 2abe28efb46f82c319c6484799e099337ff87d97, TEST-Pages 3afc791b906dd17bd3f3639d0f528d0f2ce24215. Startseite und 34 Dateien stimmen byteweise überein, Chromium und WebKit öffnen Testkarrieren offline. Versionsgebundener Cache und getrennte Spielstand- und Paketdatenbanken bestätigt. [Geprüfte TEST-PWA](https://rublmc.github.io/FCM-TEST/test-v4002/) · [Auslieferung](reports/v4.0.2/AUSLIEFERUNG.md)

Bestätigtes Backup und Wiederherstellung, Ansprache-Humor, Nationaltrainerangebote und neutrale Vereinsembleme sind umgesetzt. Beide Browser prüften Backup und Sound. Fünf Testkarrieren erreichten 2028/29. Das GitHub-Protokoll verwendet neutrale Daten. Einzelbefunde zur privaten Wappenprüfung bleiben lokal. [Abnahme](reports/v4.0.2/ABNAHME.md)

Wiederherstellung über backups/FC_Manager_27_v4.0.2.zip und beigefügte SHA-256. Das entpackte ZIP startete in beiden Browsern offline und enthält die Dokumentation der eingefrorenen Kandidatenfassung. 4.0.1 und Live a2deab0 sind weiterhin unverändert. Nächster Schritt ist Michis persönliche iPhone- und Originalsound-Abnahme. Jede Live-Freigabe erfolgt gesondert.

## 4.0.2 · Codex-Auftrag vorbereitet · 25.12.2026

[Verbindlicher Auftrag mit Prioritäten und Abnahmekriterien](reports/v4.0.2/CODEX_AUFTRAG_4.0.2.md). Noch nicht umgesetzt, keine Spielcodeänderung oder Live-Freigabe.

- P1: Backup nach exakt fünf selbst absolvierten Spielen, dauerhafter slotbezogener Reset ausschließlich nach bestätigter Sicherung, nicht bei Abbruch/Fehler; Reload und Wiederherstellung testen.
- P2: Ansprache-Humor an zulässige Paketvarianten anschließen, Zufall und Soundregressionen prüfen; vorhandenen Vereinsmarkt schützen.
- Nationaltrainerangebote häufiger und abgestuft nach tatsächlicher Trainerleistung; vorgeschlagene Zielwerte 1–2/Spielzeit bei etablierten und 2–3 bei erfolgreichen Trainern, kein Leistungsbuff der Mannschaft. Kontrollierte statistische und echte Browser-Saisonläufe.
- Privates Grafikpaket separat erweitert: 671 Altdateien bytegleich, 41 neue Bilder (39 SPFL, 2 kleinere bereitgestellte FootyLogos-PNGs), 712 Bilddateien/776 Zuordnungsschlüssel. Chromium 151 und WebKit 26.5: Import, 42/42 schottische x_/fr_-IDs, Bilddekodierung und Celtic/Bodø/Rangers/Hearts-Aliasse ohne Warnungen. SHA-256 6d15bd4877448b40238ea9d05483d3a04cc4f4081cf8e17fde3d7d60df4a17e2. Keine Bildbytes auf GitHub. Acht fehlende IDs aus synthetischem Amateur-Fallback; keine fremden Originalwappen blind zuordnen. Stabile neutrale Ersatzwappen umsetzen; tatsächliche private Datenbank und Ansichten noch vollständig abgleichen. Keine neue schottische Liga beauftragt.
- Isolierter Build 4002 und persönliche Abnahme vor jeder Live-Freigabe.


## 4.0.1 TEST · Unabhängige Nachprüfung der vier Punkte · 25.12.2026

[Detailbericht mit reproduzierbaren Browserbefunden, Quellcodepfaden, Ursachen, Prioritäten und Abnahmekriterien](reports/v4.0.1/NACHPRUEFUNG-4-PUNKTE.md). Chromium 151 + WebKit 26.5, isolierte Testspielstände der unveränderten Kandidatenkopie `b3a16a74a2a55173bb41325e45f20637664a45ab`. Kein Spielcode, keine Live-/TEST-Pages-Änderung.

- **QA401-03 (P1, bestätigt):** Fünf absolvierte Spiele, nicht fünf Tage. Je Browser vier Nichtspiel-Fortschritte, danach zehn echte Spiele. Bei 0–4 keine Erinnerung, bei 5 sichtbar; simulierter Share-Abbruch korrekt ohne Reset. Tatsächlicher JSON-Download setzt lastBackup, aber nicht roundsSinceBackup; nach Reload weiterhin 5, anschließend 6–10, immer sichtbar. Fehler vor Freigabe beheben; Exportabbruch, Slottrennung, Persistenz, Wiederherstellung und neue Fünf-Spiele-Periode abnehmen. Nativer Desktop-Anchor kann tatsächlichen Downloadabbruch nicht erkennen. Nationalspiele umgehen den Zählpfad laut Code; Umfang mit Michi klären.
- **QA401-01 (teilweise bestanden):** Paket-RNG/Abwechslung für vier Vor- und vier Halbzeitkategorien mit 69 neutralen Testdateien in beiden Engines belegt, tatsächliche Mediaplay-/ended-Ereignisse beobachtet. „Humor“ ohne zufällige Paketzuordnung, festes Fallback; „keine Ansprache“ absichtlich stumm. Originalsound/IPhone nicht abgenommen.
- **QA401-02 (funktional bestätigt, natürlicher Langzeitnachweis begrenzt):** sechs Vereinsmarktangebote anfangs sichtbar, Wechsel nur zulässiger Sommer; kontrollierter abgeschlossener Saisonstand und Vereinswechsel in beiden Engines erfolgreich. Nationalangebot Zypern im Postfach und Nationalteam, Annahme mit erhaltenem Vereinsjob praktisch bestätigt. In 42 echten Spielen je Engine noch kein spontanes Nationalangebot (Saison 2026/27). In fünf kontrollierten Sommerübergängen mit synthetischen Karriereergebnissen, aber nicht erzwungenem Zufall, wurden jeweils mehrere Nationalangebote erzeugt; Ablauf der Frist geprüft. Vereinsmarktoptionen ≠ proaktive verbindliche Postfachangebote; keine neue Funktion ohne Zustimmung.
- **QA401-04 (Teilabdeckung):** Michis Grafik-ZIP 671/671 gültige RGBA-PNGs, Import in beiden Engines ohne Warnungen. Celtic (`celtic_fc`/Alias `x_celtic_glasgow`) und Bodø/Glimt (`x_bod_glimt`) 512², als externe Gegner aufgelöst. Acht externe Amateurvereins-IDs im neutralen Spielstand ohne Wappen (Liste im Detailbericht); 670 fiktive Vereins-IDs sind nicht mit Realwappen abgleichbar. Originaldatenbank/realer Save fehlt – keine Vollständigkeitsgarantie.

**Status:** keine Freigabe. Backup P1 vor Live korrigieren, Originalpakete/realen Save und persönliches iPhone separat abnehmen. Keine Programmierung oder Folgeversion durch diesen Prüfauftrag.


## 4.0.1 TEST · Auslieferung erfolgreich geprüft · 25.12.2026

[Spielbare TEST-PWA](https://rublmc.github.io/FCM-TEST/test-v4001/) · Kandidat `b3a16a74a2a55173bb41325e45f20637664a45ab` · TEST-Pages-Commit `4d86ef5b38219b03157af6371c519cdb8521cbe4` · [Workflow 51829920515](https://github.com/rublmc/FCM-TEST/actions/runs/51829920515) erfolgreich.

Chromium 151 und WebKit 26.5 haben echte eigene und gegnerische Treffer im aktuellen Ticker, vollständigen Verlauf und archivierten Bericht geprüft. Mobile 320/375/390/430 und PC 1280 px bestanden. Beide Browser starteten die öffentliche Adresse mit Build 4001 und legten getrennte Testkarrieren an. 34/34 Kandidatendateien plus Startseite stimmen über HTTPS byteweise überein; 4000 ebenfalls 34/34 unverändert. Chromium offline erfolgreich; WebKit mit echter Server-Nichtverfügbarkeit (503) erfolgreich, Playwright-Offline-Emulation hatte einen internen Navigationsfehler. Keine Änderung der Audio-/Simulationsfunktionen. Persönlicher Originalsound- und iPhone-Test offen. Live-Repository weiterhin `a2deab0c8cd2971b8c1eb5341f933078d1542b42`; keine Live-Freigabe.

Backup [ZIP](backups/FC_Manager_27_v4.0.1.zip) mit SHA-256 `ea31e10146c560ac95f584166942f15a3e50ef1b8bbaa408f9237e8b9437c919`, CRC und vollständiger Byte-Wiederherstellung geprüft. Die im ZIP enthaltene Kandidaten-Dokumentation wurde vor Pages-Veröffentlichung fixiert; das aktuelle Auslieferungsprotokoll steht im Entwicklungsbranch.

[Abnahme](reports/v4.0.1/ABNAHME.md) · [Auslieferung](reports/v4.0.1/AUSLIEFERUNG.md). Nächster Schritt: Michis persönliche Abnahme, kein eigenständiger Folgeauftrag oder Live-Release.

## 4.0.1 TEST · 25.12.2026 · Toranzeige (gezielter Auftrag von Michi)

Ausgangspunkt: technisch ausgelieferter 4.0.0-Kandidat `978ced283e8ad1b1e27c54f2fdc0c7fbcc304fe8`, aktueller Entwicklungsstand `86183813dc4f6a6a0516042ae31df70e9e7e6ae4`. Ausschließlich neuer Branch `dev/v4.0.1`, Kandidat `candidates/v4.0.1`, Build 4001. Zielpfad `/FCM-TEST/test-v4001/`; die erfolgreiche HTTPS-Prüfung wird separat im Auslieferungsprotokoll nachgetragen. Keine Live-Freigabe.

- `match.js`: gemeinsame Ereignisdarstellung für Liveticker, Live-Spielverlauf und gespeicherten Spielbericht. Eigene Tore grün, Gegentore rot; zusätzlicher Textmarker, ein Fußballsymbol, tatsächlicher Ereignis-Spielstand und vorhandener Torschützentext (inkl. etwaiger Vorlage). Neutrale Fremdspiele erhalten keine falsche eigene Zuordnung. Fehlende historische Daten werden nicht erfunden. Elfmeterschießen behält Klammern um den Zwischenstand.
- `design.css`: ausschließlich Zielzeilen im bestehenden Layout hervorgehoben. Andere Ereignisse unverändert; Spielername darf natürlich umbrechen.
- `kernel.js`: nur Versions- und Buildkonstante geändert, keine Änderung der Simulation, Audioereignisse, Spielstandstruktur oder Balance. Titel, PWA-ID, getrennte Datenbanken und Worker-Cache auf 4001 gesetzt; bestehende 4000/3603 bleiben unverändert.
- Abnahme: reale simulierte Spiele in Chromium und WebKit, Torarten und Originaldaten, vollständiger Verlauf und archivierter Bericht, mobile Breiten 320/375/390/430 und Desktop 1280 px. Persönliche iPhone-/Originalsound-Abnahme ausstehend; keine neue Soundprüfung beansprucht.
- Backup: `backups/FC_Manager_27_v4.0.1.zip` und SHA-256. Testskript und nähere Nachweise: `reports/v4.0.1/`. Erst nach tatsächlichem Pages-Bytevergleich und persönlicher Abnahme zur weiteren Freigabe vorlegen. Keine automatische Live-Veröffentlichung.

## Aktueller Einstieg · 4.0.0 TEST

Build 4000 ist als geprüfte [TEST-PWA](https://rublmc.github.io/FCM-TEST/test-v4000/) ausgeliefert. Branch dev/v4.0.0, Kandidat candidates/v4.0.0. Ausgangspunkt 9ab22ae auf dev/v3.6.3. Fester Kandidat 978ced283e8ad1b1e27c54f2fdc0c7fbcc304fe8, Pages-Commit 92945b5e4da7c7a1e538f908f61fd67a6ce06273. Build 3603 bleibt bei 6783be9. Der Live-Abgleich a2deab0 erfolgte ausschließlich lesend.

P61–P66 dokumentieren Spielsteuerung, Exportzeit und Speicheranzeige, Fantermine, Präsidium, Presse sowie mobile Präsidiumsanordnung. Der Browsernachweis umfasst neun Größen und 62 Unterreiter. Beide unabhängigen Karrieren wurden nach fünf Saisonwechseln bis 2031/32 erneut geöffnet. Spielstandkopien aus dem veröffentlichten Live-Stand und unterstützten TEST-Vorgängern wurden erfolgreich migriert. Der lokale Vor-Ort-Versuch hat die drei vorhandenen Paketarchive bytegleich erhalten. Die öffentliche App nutzt getrennte Karriere- und Paketdatenbanken und wurde in Chromium und WebKit offline wieder geöffnet. Funktionslücken, historische Altpfade und ungetestete Sonderkonstellationen sind in den [Versionsberichten](reports/v4.0.0/ABNAHME.md) einzeln eingeordnet.

Wiederherstellung aus backups/FC_Manager_27_v4.0.0.zip mit der beigefügten SHA-256 und geprüftem Offline-Neustart. Die aktuelle Kandidatenfassung von Roadmap und KI-Übergabe liegt im ZIP. [Auslieferung, Backup und Nachweise](reports/v4.0.0/AUSLIEFERUNG.md)

Nächster Schritt ist Michis persönliche iPhone-/Originalsound-Abnahme. Ein zusätzliches persönliches 3.6.3-Protokoll lag in den zugänglichen Quellen nicht vor. Die separate Live-Freigabe steht aus. Die Pflege der Roadmap und KI-Übergabe gilt unbefristet auch nach 4.0.0.


## Aktueller Einstieg – Version 3.6.3 TEST

rublmc/FCM-TEST · dev/v3.6.3 · candidates/v3.6.3 · Build 3603. Remote-Ausgangsstand 18a8c84fc47274a1b089afb51302e9cae7c1d2c4. Ausgelieferte Referenz 91dbaa4 in test-v3602 bleibt der Rückfall. Geprüfte [TEST-PWA](https://rublmc.github.io/FCM-TEST/test-v3603/) und [Nachweise](reports/v3.6.3/NACHPRUEFUNG.md).

JavaScript-PWA mit generiertem Kernel aus 2.3.3 und reports/v3.6.3. Extraktion benötigt Acorn und eslint-scope. Tests mit Playwright. Speicher und Cache je Build getrennt. Design 3.0.0, Spiellogik und 242 schützen. Persönliche Abnahme offen.

P59 · öffentliche TEST-PWA verifiziert. Fester Kandidat 6783be9b82f8c2d325052aaa9f05689bf6ac8374. Ausschließlich die freigegebene Crossfade-Auswahl ergänzt. Einstellungen mit neutralem MP3 in Chromium und WebKit nach Reload als 650 ms Paketvorgabe, 220 ms und 400 ms gemessen. Aktualisiertes ZIP und Offline-Wiederherstellung geprüft. Öffentlicher 3603-Pfad mit 34 Dateien bytegleich und offline in beiden Browsern geprüft. 3602 blieb bytegleich.

Nächster Schritt Persönliche iPhone-Abnahme und Hörtest mit lokalem Originalsound durch Michi abwarten.

### Entwicklungsprotokoll 3.6.3

#### A · Navigation und Spielbetrieb · nach 18a8c84

P44–P47 umgesetzt. Expliziter Route/Tab-Schlüssel, getrennte Seitennummern mit Begrenzung, fachlich gebundene Verhandlung und erhaltener Entwurf, erkennbare Wochen- und Vorbereitungsstufen. Chromium und WebKit prüften Vertragslink, Personal, Seite 2, Merkliste samt bestehender Obergrenze von 30, Sponsorentwurf sowie direkten Start bis zur Ansprache. Referenzmessung mit sämtlichen Ländern vor Änderungen abgelegt. Weitere Matrixfälle folgen.

#### B · Wettbewerbe und Spieldetails · nach 2bca35c

Chromium und WebKit prüften P29/P40/P52 sowie die wiederhergestellten Kader- und Ergebnisdetails aus P53. Reiter trennen Übersicht, Rangliste/Torschützen, offene und fertige Partien. Spieltagswahl je Reiter und Wettbewerb, eindeutige Ligabezeichnungen. Karten und Wechsel aus gespeicherten Berichten geprüft. Die 2.3.3-Fremdspielsimulation erfand fehlende Ereignisse nachträglich, was hier offen bleibt. Weitere Altpfade im Abgleich für F.

#### C–E · Bedienung, Darstellung und Projektionen · nach fa9e2cb

Entfernt sind der alte Layouteditor und seine Prototypdateien. Training, Kalender, Jugend, Sponsoren und Live-Ticker haben abgegrenzte Ansichten. NLZ-Projektstatus, Bank und Tribüne, Vertragsliste, Kapitänshistorie, Stärkedarstellung und Dock sind angepasst. P55: Detailberichte auf den betreffenden Termin begrenzt, damit eine Begegnung früherer Saisons nicht erscheint. Chromium hat C sowie sämtliche Unterregister erreicht. D bestand in Chromium und WebKit, darunter fünf Wechsel, NLZ-Abschluss und Wiederwahl. Performanceprüfungen und Mehrjahresläufe sind in Arbeit.

#### F · Zwischenstand technische Abnahme · nach 3bf1b45

Chromium und WebKit haben die Browserinventur erreicht. Beide haben C, D, isolierte Nationaltrainerpfade, Wappen mit Testgrafiken sowie 242 mit neutralem Tonsignal geprüft. Versionen 2.3.3 und 3.6.2 wurden mit JSON-Kopien geladen. Chromium prüfte getrennte Datenbanken und Service Worker für 3602/3603, Update und erneuten Offline-Start. Direkte ursprüngliche Aufgabenpfade für Länderspiel und Backup wieder erreichbar. Tests, Screenshots, Funktionsmatrix und Rückfallplan liegen unter reports/v3.6.3.

#### F · Funktionsregression und Sichtprüfung · nach 86d3ec0

Feldstärke bei 13 Formationen, Vor- und Halbzeitansprachen, Kredit und Transfer, Trainervertragsziele, Presse, EM-/WM-Turnier und Torwart-Platzverweis geprüft. P56 behebt den Wortumbruch der Schnellaktion Transfers. Die technische Matrix, Screenshots und Leistungsmesswerte sind erfasst. Nachgang für mehrjährige Karrieren, Wiederherstellung und Pages ist offen.

#### F · Spielvorbereitung aus der Zentrale · nach 8bcd615

P57 korrigiert die zentrale Fortsetzen-Aktion im Zustand der laufenden Vorbereitung. Chromium und WebKit haben die Kette Wochenplanung → Vorbereitung → Zentrale → Voransprache geprüft. Sponsorverlängerung, laufende Leihen und einmalige Rückkehr sind in der Regression belegt. Beide Mehrjahresläufe haben Saison 2030/31 erreicht.

#### F · Langzeitbefund zu Spieler-IDs · nach 78230d6

Seed 3303 hat 2031/32 erreicht. Seed 3302 erkannte am fünften Saisonwechsel eine doppelte Spieler-ID. P59 sichert die ID-Vergabe neuer Spieler gegen vorhandene IDs und lässt bestehende Spielerzuordnungen unangetastet. P58 erhält Kreditentwürfe beim Ansichtswechsel und ist in beiden Browsern geprüft. Die TEST-Auslieferung bleibt bis zur erfolgreichen Langzeitregression offen.

#### F · ID-Kollision reproduziert und gezielt geprüft · nach 9fcc098

Build 3602 reproduziert unter gleicher Testuhr und gleichem Zufallswert eine doppelte ID und lehnt den Testspielstand danach ab. Der korrigierte Build lädt beide Spieler mit getrennten IDs in Chromium und WebKit. Gezielter Saisonwechsel prüfte außerdem Aufstieg, Abstieg, Vertragsablauf und Kapitänshistorie. Eine eingegebene Verletzung blieb nach genau einer Meldung und Wiederaufnahme korrekt bestehen.

#### F · Technischer TEST-Kandidat freigegeben · nach f735db8

P01–P54 und neue Befunde P55–P60 sind mit Status und Belegen erfasst. Chromium und WebKit decken 62 Unterregister an neun Zielgrößen ab. Zwei Testkarrieren erreichten 2031/32. Seed 3302 bestand nach Korrektur der Spieler-ID-Kollision. P60 bündelt die Beobachtungsliste und ist in beiden Browsern geprüft. Die noch offenen Altwerkzeuge und Sonderdialoge sind in der Funktionsmatrix bewertet. Die physische iPhone-Abnahme steht aus.

#### 3.6.3 TEST · öffentliche Prüfung bestanden · nach d6fe4c7

Fester Kandidat d6fe4c77c63a5baaa4d535166c07ddca38e509f9. ZIP und SHA-256 geprüft, entpackter Kandidat offline in Chromium und WebKit gestartet und fortgesetzt. Öffentliche Startseite und 34 Dateien verglichen. 3602 weiterhin mit 37 Dateien identisch. 3603 startete und setzte eine Testkarriere in beiden Browsern offline fort. Installierbarkeit in regulärem Chromium-Profil ohne Fehler; getrennte Speicher und Worker-Scope belegt. Berichte, Screenshots und offene Altpfade unter reports/v3.6.3.

#### Ergänzender Auftrag · Stand aufgenommen · nach 01b394a

Neu zugewiesene P55 und P57–P60 sind in reports/v3.6.3/NACHPRUEFUNG.md dem jüngsten Auftrag zugeordnet. Finanzplanung, Spielstandherkunft, Warnungen im Paketspeicher und Live-Warnungen werden mit bestehenden Daten nachgezogen. P59 benötigt Michis Entscheidung zu den früheren Audiooptionen. Der bereits veröffentlichte Kandidat bleibt bis zur erneuten technischen Prüfung verfügbar.

#### Ergänzende Prüfung · technischer Kandidat fixiert · nach a85b5f8

P55, P57, P58 und P60 gemäß jüngstem Auftrag korrigiert und in Chromium und WebKit geprüft. 2.3.3 und 3.6.2 als JSON-Kopie erneut geladen, Update vom zuerst veröffentlichten 3603-Teststand und Offlinebetrieb geprüft. Sound 242 mit zwei Schleifenübergängen, Decoder-Fallback, großer WAV-Datei und Offline-Wiedergabe getestet. P59 und die persönliche Abnahme bleiben offen. Der frühere veröffentlichte Kandidat d6fe4c7 und sein Archiv bleiben über den Commit abrufbar.

#### Ergänzende Prüfung · TEST-PWA aktualisiert und verifiziert · nach 3de007d

Fester Kandidat 3de007de6a75bb45328dab2624b7ecf60134ef6e. ZIP und Wiederherstellung verifiziert. Die öffentliche PWA ist bytegleich, Chromium und WebKit setzen gespeicherte Karrieren offline fort. 3602 ist unverändert. P55, P57, P58 und P60 gemäß jüngstem Auftrag sind mit Nachweisen abgeschlossen. P59 wartet auf Michis Entscheidung über zwei historische Audiooptionen.

#### P59 · Crossfade-Auswahl technisch geprüft · nach 9a2df53

Michi hat ausschließlich die Auswahl der Überblenddauer freigegeben. Einstellungen → Sound bietet Paketangabe, 220 ms und 400 ms. In Chromium und WebKit wurden die Speicherung nach Reload und die tatsächlichen Audiofenster mit neutralem Testton gemessen. Der Worker-Update-Test vom vorherigen 3603-Kandidaten bestätigt erhaltene Spielstände und getrennte Caches neben 3602. Die persönliche iPhone-Abnahme mit Originalsound bleibt offen.

#### P59 · öffentliche TEST-PWA verifiziert · nach 6783be9

Fester Kandidat 6783be9b82f8c2d325052aaa9f05689bf6ac8374. Ausschließlich die freigegebene Crossfade-Auswahl ergänzt. Einstellungen mit neutralem MP3 in Chromium und WebKit nach Reload als 650 ms Paketvorgabe, 220 ms und 400 ms gemessen. Aktualisiertes ZIP und Offline-Wiederherstellung geprüft. Öffentlicher 3603-Pfad mit 34 Dateien bytegleich und offline in beiden Browsern geprüft. 3602 blieb bytegleich.

## Aktueller Einstieg – Version 3.6.2 TEST

rublmc/FCM-TEST · dev/v3.6.2 · candidates/v3.6.2 · Build 3602. Ausgangsbranch dev/v3.6.1 bei 4e004b5ad74fa2e7d1f9b92ff8e2d9304435e57f, ausgelieferte Referenz e2fa210. Das geprüfte Archiv 3.6.1 und /FCM-TEST/test-v3601/ dienen der Wiederherstellung. Ziel /FCM-TEST/test-v3602/.

Eigenständige statische PWA, Service Worker und versionsgebundene IndexedDB. kernel.js wird aus 2.3.3 und den Bridges unter reports/v3.6.2 mit acorn und eslint-scope erzeugt. cache.py aktualisiert die Integritätsliste. Playwright prüft Chromium und WebKit. Michi bestätigte 242 für 3.6.1. Die laufende Entwicklung folgt ausschließlich P21–P27. Dauerregel zur KI-Übergabe gilt unbefristet. Persönliche Abnahme und Live-Freigabe offen.

Aktuell 3.6.2 TEST · öffentliche Prüfung bestanden. Ausgelieferter Kandidat 91dbaa496462a32a120851d2996999185e8cda14, FCM-TEST Pages Workflow 7aae955, Lauf 51166886155. Testlink https://rublmc.github.io/FCM-TEST/test-v3602/. HTTP 200 und 37 Dateien bytegleich. 3.6.1 weiterhin verfügbar und 35 Dateien bytegleich. Installierbarkeit in regulärem Chromium-Profil ohne Fehler, Offline-Wiederaufnahme der öffentlichen PWA in Chromium und WebKit, eigener Scope sowie Karriere- und Paketdatenbanken bestätigt. ZIP c312768972c38235e03713d3a2f406684ce4d27ca0a78f45ac5d4a863375d6ce, 37 Dateien und Offline-Start nach Wiederherstellung geprüft. Vollständige KI-Übergabe und Roadmap im versionierten Quellstand und seinem ZIP. Nachweise, Wappenlücken und Vorher-Nachher-Bilder unter reports/v3.6.2. Live-Zugriffe und Veröffentlichungsfreigabe waren nicht Teil des Deployments.

Nächster Schritt Persönliche Abnahme durch Michi abwarten. Die ursprünglichen offenen Funktionsbereiche der Roadmap bleiben einer späteren gemeinsamen Entscheidung vorbehalten.

### Entwicklungsverlauf 3.6.2

#### Auftrag und Ausgangsstand · nach 4e004b5

Michi hat die Umsetzung autorisiert. Der Remote-Stand enthält seit 00368f9 ausschließlich Dokumentation. Alter Kandidat und Archiv bleiben verfügbar.

#### A · P21 Taktik · nach 4e004b5

team.js trennt die vier Reiter und öffnet Rollen über die volle Breite. Spielphilosophie verwendet applyTacticalPhilosophy und bleibt erhalten. Die echte gespeicherte Vorlage war im Live-Menü erneut sichtbar und wurde nur dort aus der Oberfläche genommen. Stärkedarstellung bleibt auf dem Feld bis zwei Stellen, Kaderwerte bleiben im bisherigen Format. Chromium prüfte Reiterwechsel, Einstellungen und Positionsstärke. Bildvergleich in reports/v3.6.2/screens.

#### B · P22–P25 Spielertabellen · nach 6ed62da

club.js, club-bridge.js, ui.js und design.css verwenden vorhandene flexible Tabellen mit Wappen und vollständigen zugänglichen Vereinsnamen. Vertragsrestlaufzeit samt Datum und Alarmstufe wiederverwendet. Leihgeber und Leihnehmer aus tatsächlicher Leihbeziehung. Chromium und WebKit prüften freien Spieler, beide Leihrichtungen und Verleihaktionen. Vorher und Nachher in screens.

#### C · P26 Sponsoren · nach 940e3a1

Sponsor-Kacheln bis 600 CSS-Pixel untereinander. Verlängern und Stadionnamensrechte bleiben als ganze Wörter lesbar. Browserprüfung bei 320 Pixeln öffnete in beiden Engines die reguläre Verlängerungsverhandlung für Stadionnamensrechte. Vergleichsbilder abgelegt. Vertragsmechanik unverändert.

#### D · P27 Wappen und Flaggen · nach 7d49f9f

Ursache ist die Beschränkung der Projektion auf GameState.clubs. Externe IDs werden nun offline über dieselben Grafikpakete aufgelöst. Celtic-Aliase sind an Identität und Eindeutigkeit gebunden. Wappen in Match-, Markt-, Tabellen- und Archivprojektionen angebunden. Chromium und WebKit bestanden mit neutralen Paketgrafiken für Celtic und Bodø sowie mit Fallback und vier britischen Flaggen. Originalwappen im geprüften Bestand fehlen, siehe WAPPEN.md.

#### E · Technische Abnahme · nach df91658

P21–P27 in Chromium und WebKit mit fünf mobilen Breiten und PC geprüft. Reiter, Rollenwert, echte Leihe und Sponsorverlängerung, Paketwappen und Fallbacks bestanden. Live, Positionen, Wettbewerbe, Stadion, Training, Postfach und Nationalpfad gezielt regressionsgeprüft. Audioroutinen bytegleich, 242 mit neutraler MP3 technisch geprüft. Getrennte Datenbanken, Offline-Grafik, Worker-Update und JSON-Kopie 3.6.1 bestanden. Berichte und Screenshots unter reports/v3.6.2.

#### 3.6.2 TEST · öffentliche Prüfung bestanden · nach 91dbaa4

Ausgelieferter Kandidat 91dbaa496462a32a120851d2996999185e8cda14, FCM-TEST Pages Workflow 7aae955, Lauf 51166886155. Testlink https://rublmc.github.io/FCM-TEST/test-v3602/. HTTP 200 und 37 Dateien bytegleich. 3.6.1 weiterhin verfügbar und 35 Dateien bytegleich. Installierbarkeit in regulärem Chromium-Profil ohne Fehler, Offline-Wiederaufnahme der öffentlichen PWA in Chromium und WebKit, eigener Scope sowie Karriere- und Paketdatenbanken bestätigt. ZIP c312768972c38235e03713d3a2f406684ce4d27ca0a78f45ac5d4a863375d6ce, 37 Dateien und Offline-Start nach Wiederherstellung geprüft. Vollständige KI-Übergabe und Roadmap im versionierten Quellstand und seinem ZIP. Nachweise, Wappenlücken und Vorher-Nachher-Bilder unter reports/v3.6.2. Live-Zugriffe und Veröffentlichungsfreigabe waren nicht Teil des Deployments.

## Aktueller Einstieg – 22.12.2026, Version 3.6.1 TEST

Maßgeblicher Stand: dev/v3.6.1, zuletzt vor dieser Dokumentationsänderung 00368f92aa2a7a2a34696e2f58f8265b8184995b. Ausgelieferter Kandidat e2fa2107490c3b3ac06296a6273a28ef082b5aa3, candidates/v3.6.1, Build 3601. [Test-PWA](https://rublmc.github.io/FCM-TEST/test-v3601/). Pakete A–E umgesetzt und technisch geprüft laut Codex-Berichten; persönliche Abnahme einschließlich Originalsound 242, iOS-Unterbrechungen und realer Geräteleistung offen. Keine Live-Freigabe, keine Folgeversion beauftragt. Nächster Schritt: Michis persönliche Prüfung und konkrete Rückmeldung abwarten. Die nachfolgenden historischen Abschnitte zu 3.6.0 sind keine aktuellen Arbeitsaufträge; die neueren Entscheidungen und Berichte am Ende sind maßgeblich. Dauerregel zur KI-Übergabe gilt unbefristet. Diese Aktualisierung ist ausschließlich Dokumentation im Versionsbranch; keine neuen Tests, kein Spielcode, kein Pages-Deployment und keine Änderung des bereits geprüften ZIP. Die Live-Unverändertheit ist in den Entwicklungsberichten dokumentiert, nicht hier unabhängig erneut getestet.

Stand 21.12.2026. Auftraggeber Michi. Projektpartner Dizzy Dot. Diese Datei ist Dokumentation, keine Freigabe zur Programmierung oder Veröffentlichung.

## Ausgangslage und nächster Schritt
3.6.0 ist der jüngste technisch geprüfte TEST-Kandidat, nicht automatisch persönlich abgenommen. Referenz fc47539822bc467afa48bb0f537798a989e1f66f; Pages-Commit ffb0d4439db6acb6d2d1fb8580d3feb7f5087a91. Branch dev/v3.6.0. Kandidat candidates/v3.6.0. Test https://rublmc.github.io/FCM-TEST/test-v3600/. ZIP und SHA in backups. Diese reine Dokumentationsänderung verändert den geprüften Kandidaten und sein ZIP nicht.
Roadmap: 3.5.0 persönliche Prüfung und Integration; 3.6.0 Restintegration und Korrekturen; danach persönliche Abnahme, gezielte Fehlerkorrekturen falls nötig, erst dann 4.0.0 als vollständige Live-Version. Keine automatische Freigabe. Vor Arbeitsbeginn aktuellen Remote-Stand und Nutzerfreigabe prüfen. Keine bereits bestandenen Tests ohne sachlichen Anlass wiederholen.
3.4.0 war bis auf Stadionsound und Crossfade persönlich abgenommen. 3.5.0 Anforderungen 010–017 technisch geprüft, fünf Langzeitläufe bis 2031/32. 3.6.0 Anforderungen 018–030 ohne zurückgezogene 028. Details und Nachweise unten. Historische Einzelanforderungen 010–017 sind hier nicht vollständig rekonstruiert; vorhandene 3.5.0-Berichte und Git-Historie konsultieren, nichts erfinden.

## Verbindlicher Entwicklungsprozess
Ideen, Priorisierung und Konzept mit Dizzy Dot im Chat, gebündelte kopierfertige Aufträge für Codex mit Version, Akzeptanzkriterien und Tests. Codex programmiert, testet, dokumentiert, erstellt GitHub-Zwischencommits und versionierte ZIP-Backups FC_Manager_27_vX.Y.Z.zip. Ausschließlich rublmc/FCM-TEST entwickeln, getrennte Spielstände, keine Änderungen an rublmc/FCM ohne ausdrückliche Live-Freigabe. Keine App-Store-Veröffentlichung; installierbare PWA. Credits sparen: Sol Mittel Standard, Astra 3 Mittel nur bei komplexem Kern/Speicher oder Tiefenprüfung. Erweiterte Übergabestruktur für Accountwechsel nur bis 12.01.2027; bei Limitabbruch Remote-Commit, Fortschritt, offene Aufgaben und Nachweise lesen, nicht von vorn anfangen. Keine Zugangsdaten speichern.

## Produktregeln
Eigenständiger Fußballmanager, kein Klon. Smartphone Hochformat primär, PC sekundär. Freigegebenes Design 3.0.0, kein Rückfall ins alte Design, keine Spielerporträts. Lesbare kompakte Tabellen und Kacheln, keine abgeschnittenen Texte. Moderne perspektivische Stadionansicht, datenabhängig. Taktik mit Rückennummer und Name, frei anordenbare Module, Dropdown und eigener Formationseditor. Einheitlich zehn Bankplätze in allen Wettbewerben. Kein zusätzliches Chancenmodell, kein Spielfeld im Liveticker, Statistikbalken und klassische Torschützenstatistik erhalten. Stärkesystem ausdrücklich unverändert, keine neue Max-100-Skala. Standardformationsknopf und Taktikvorlagen-UI entfernen, vorhandene Daten erhalten.
Drei getrennte importierbare ZIP-Pakete für Sound, Datenbank und Grafik; Spieler/Vereine importierbar. Spielstandexport als Backup-JSON, keine TXT. Keine privaten Originalsounds oder Zugangsdaten in öffentlichen Kandidaten. Sound 242 als Grundstadion, Startsound variieren, Crossfade und Ereignisrouting erhalten, Ticker bei Halbzeitansprache pausieren. Ausgeschlossene Sounddateien: Radio_Eigenwerbung.mp3, Werbung_Lokalwerbung_Hair.mp3, Trixi.mp3, Oma.mp3, Quiz03.mp3. Keine neue TTS-Teststation. 
Nationalteam gehört vollständig zum ursprünglichen Umfang: Angebote/Verträge, Doppelrolle, Nominierung, Aufstellung/Taktik, Freundschaft, Qualifikation, Turniere EM/WM, Ranglisten, Nachrichten, Rücktritt/Vertragsende, Historie/Statistiken und zusammenhängende Karriere. Keine bloße Menüattrappe. Bestehende Vereinskarriere und Rückkehr schützen.

## Freigabeschranke 4.0.0
Persönlicher Test durch Michi am physischen iPhone (Installation, Touch, Layout, Performance, Offline) und Hörtest mit privatem Originalsound 242 einschließlich Crossfade. Offene/teilweise integrierte Punkte aus Funktionsmatrix einzeln bewerten: seltene Spiel- und Nationalteamkonstellationen, Trainervertrags-Sonderziele, Presse/Präsidium, altes Administrationswerkzeug und Spezialdialoge. Nicht als vollständig erledigt behaupten; fehlende ursprüngliche Funktionen gezielt vervollständigen oder explizit vom Nutzer zurückstellen lassen. Keine neuen Mechaniken ohne Auftrag.
Für 4.0.0 separaten Auftrag und isolierten TEST-Kandidaten nach Update-/Rückfallplan erstellen; Spielstandkopien, Migration, Offline, Cache/Service-Worker, Import/Export, Browser, Regression, Langzeitsimulation bei Kernänderung, ZIP und SHA prüfen. Erst nach ausdrücklicher Freigabe nur erforderliche Spieldateien nach rublmc/FCM übernehmen, bestehende Live-Spielstände schützen, Live-Version und GitHub Pages prüfen, versioniertes ZIP bereitstellen. Keine Live-Veröffentlichung durch diese Datei.
Die folgenden Originalberichte sind eingebettet, damit eine andere KI Anforderungen und tatsächlichen Nachweisstand unterscheiden kann. Bei Widerspruch gelten neuere ausdrückliche Nutzerentscheidungen; unklare Punkte rückfragen.


## Ergänzung 21.12.2026 – persönliche Rückmeldung zu 3.6.0 und aktueller Plan

Status: persönliche Abnahme nicht bestanden/freigegeben; technische Nachweise bleiben historisch gültig für die geprüften Szenarien, belegen aber nicht die Behebung der folgenden Befunde. Remote-Stand vor dieser Dokumentation: 6bbd214806351239f0a641b6b797744a98b42528; Vorgänger f44ecedd9ca27d749c0174760028b466fda4614a (Pages-Nachweis), Kandidat fc47539822bc467afa48bb0f537798a989e1f66f. Öffentliche Testseite konnte in dieser Sitzung nicht erneut unabhängig geöffnet werden. Keine neuen technischen Tests durchgeführt.

### Ideensammlung / persönliche Befunde (offen, keine Programmierfreigabe)

| ID | Bereich | Anforderung / Befund | Bezug |
| --- | --- | --- | --- |
| P01 | Aufstellung | Spielerstärken anzeigen, bestehende Stärkeskala unverändert. | IMG_5521 |
| P02 | Aufstellung | Alternativpositionen aufgestellter Spieler anzeigen. | IMG_5521 |
| P03 | Zentrale | Zwei bis drei weitere Mannschaften in der kompakten Ligatabelle anzeigen. | IMG_5522 |
| P04 | Kopfbereich | Aktuelles Spieldatum generell oben sichtbar machen. | IMG_5523 |
| P05 | Training | Aktuellen Spieltag im Wochenplan deutlich markieren. | IMG_5524–5525 |
| P06 | Training | Übersicht und Trainingsplan haben dieselbe Funktion; sinnvoll trennen, bestehende Planung erhalten. | IMG_5524–5525 |
| P07 | Transfermarkt | Nationalitäten im Suchfilter vollständig ausschreiben statt Ländercodes; Daten nicht unbelegt ändern. | IMG_5526 |
| P08 | Nationalteams | Namens- und Tabellenumbrüche in Nationalkader, Qualifikation und Turnieren beheben. | IMG_5527–5528 |
| P09 | Wettbewerbe/Tabellen | Vereinsnamen und Spalten mobil lesbar, keine extremen Wortumbrüche. | IMG_5529–5533 |
| P10 | Wettbewerbe | Nur Wettbewerbe mit eigener Beteiligung anbieten. | IMG_5530–5531 |
| P11 | Wettbewerbe | Torschützenliste des gewählten Wettbewerbs unter Tabelle bzw. Paarungen; unter Reiter Tabelle alle anderen Wettbewerbe zugänglich machen. | IMG_5530–5533 |
| P12 | Jugend | Jugendspielerliste und Spalten/Vertragsaktion korrigieren. | IMG_5534 |
| P13 | Vereinsrekorde | Teuerste Transfers lesbar darstellen, Saison, Namen, Vereine und Geldbeträge ohne extreme Umbrüche. | IMG_5535 |
| P14 | Trainerarchiv | Vereins- und Nationaltrainerstationen einschließlich Saison und Zahlen lesbar darstellen. | IMG_5536 |
| P15 | Postfach | Frühere Funktionen zum Löschen und Sortieren von Nachrichten wiederherstellen. | IMG_5537 |
| P16 | Stadion | Realistische perspektivische Darstellung entsprechend tatsächlicher Kapazität, Dach und Ausbau; 75.000 Plätze dürfen nicht wie kleines Regionalligastadion aussehen. | IMG_5538 |
| P17 | Live-Spiel | Grundrauschen 242 durchgehend abspielen; bestehende Crossfade-, Ereignis- und Halbzeitpausenregeln erhalten. | Nutzerbericht |
| P18 | Live-Spiel | Ersatzbank direkt unter dem Spielfeld im Live-Team-Bereich, nicht neues Spielfeld im eigentlichen Ereignisticker; zehn Spieler, kompakte Liste, Wechselaktion erhalten. | IMG_5539 |
| P19 | Live-Spiel | Spielernoten anzeigen, Fitnessanzeige erhalten. | IMG_5539 |
| P20 | Ansprachen | Mehrere aufeinanderfolgende Halbzeitansprachen verhindern; Vor-Spiel-Ansprache auf denselben Fehler prüfen. | Nutzerbericht |

19 Screenshots IMG_5521 bis IMG_5539 und Bildschirmaufnahme ScreenRecording_12-21-2026 23-11-51_1.mp4 wurden im Chat bereitgestellt. Aufnahme noch nicht ausgewertet; Medien nicht in GitHub hochgeladen. IDs sind neue Dokumentationskennungen, keine Ersetzung der historischen Anforderungen 018–030. P11 fasst die beiden zusammengehörigen bisherigen Listenpunkte zusammen; alle Nutzeranforderungen bleiben erhalten. Bei P18 gilt die Unterscheidung zwischen Live-Team-Ansicht und eigentlichem Ticker; bei abweichendem Nutzerwunsch rückfragen.

### Weiterer Ablauf bis 4.0.0
1. Ideensammlung mit Michi abschließen, Befunde und ursprüngliche Funktionsmatrix abgleichen, offene/teilweise integrierte Sonderfälle (Nationalteams, seltene Spielkonstellationen, Trainervertrags-Sonderziele, Presse/Präsidium, Administration/Spezialdialoge) einzeln bewerten. Keine neuen Mechaniken ohne Auftrag.
2. Erst nach Freigabe einen gebündelten Codex-Auftrag mit eindeutigen IDs, Version (noch nicht festgelegt), Akzeptanzkriterien und gezielten Regressionstests erstellen. Modellwahl abstimmen; Sol Mittel für einfache Aufgaben, Astra 3 Mittel bei komplexen Fehlern/Tiefenprüfung erwägen. Keine pauschale Wiederholung bestandener Langzeitläufe; bei Kernänderungen oder konkreten Regressionen gezielt erneut testen.
3. Nur FCM-TEST, isolierte Spielstände, Zwischencommits, versioniertes ZIP und SHA. Für jeden offenen Befund tatsächliche Funktion und iPhone-Layout prüfen; Screenshots aus laufender Anwendung, nicht Mockups. Status erst nach Nachweis ändern. Bei Audio private Originaldatei durch Michi prüfen lassen. Bestehende Funktionen, Stärkeskala, Design 3.0.0 und ursprüngliche Mechaniken schützen.
4. Persönliche Abnahme der Korrekturen und verbleibenden offenen Punkte, physischer iPhone-/Hörtest. Danach separater Auftrag für isolierten 4.0.0-Kandidaten nach UPDATE-RUECKFALL.md; Migration, Offline, Cache, Import/Export und Rückfall prüfen. Live ausschließlich nach ausdrücklicher Freigabe durch Michi. Keine Programmierung, Veröffentlichung oder Änderung des Kandidaten durch diese Dokumentation.


## Originaldokument: uebergabe/AUFTRAG.md

# Auftrag 3.6.0 TEST

Nur FCM-TEST, Branch dev/v3.6.0. Basis 3.5.0, ursprünglicher Spielkern 2.3.3, Design 3.0.0. Smartphone-Hochformat und PC unterstützen. Bestehende Spielstände und Vorversionen schützen. Keine LIVE- oder App-Store-Veröffentlichung, keine zusätzlichen Spielmechaniken, keine Folgeversion. Erweiterte Übergabe bis 12.01.2027.

| Nr. | Anforderung und Abnahme |
| --- | --- |
| 018 | Modernes perspektivisches Stadion, reale Kapazitäts-, Platz-, VIP-, Dach- und Baustellenzustände, automatische und manuelle Drehung, Touch, Offline, keine laufende Animation außerhalb des Dialogs, Zentrale Variante B. |
| 019 | Kader als kompakte Tabelle, Filter/Sortierung/Profil, höchstens zwei kurze Zeilen mobil. |
| 020 | Spielerwerte mit einheitlichen Spalten, allen Originalattributen und Bonus, Legende und kompakter Zeile ohne horizontales Scrollen. |
| 021 | Datengetreue Flaggen einschließlich der britischen Verbände, Fallback, Ursache bei Kauã Santos prüfen. Stammdaten nur mit eindeutigem Beleg korrigieren. |
| 022 | Kompakte deutsche Geldbeträge, gerundete Einheiten und negative Werte, exakte Beträge in Details. |
| 023 | Zentrale: Rang, Wappen mit zugänglichem Namen, Spiele, Punkte. Eigener Verein markiert; vollständige Tabelle unverändert zugänglich. |
| 024 | Kompakte Tabellen und maximal zwei kurze Zeilen, keine horizontale Überbreite auch in Dialogen und kleinen Kacheln. |
| 025 | Restintegration nach 3.5.0-Matrix. Nationaltrainerpfad und seltene Konstellationen, Presse, Büro, Historien, Datenadministration, Transfers, Personal, Nachwuchs, Sponsoring, Kredit und Termin-Sonderfälle. Ausschließlich ursprüngliche Mechaniken. |
| 026 | Dokumentierte Design-, Funktions-, Spielkern-, Speicher-, Sound-, Offline- und Importprüfungen, messbare Performance und isolierter Update-/Rückfallplan. |
| 027 | Vertragsrestlaufzeit aus Spielkalender mit Text, Alarmstufen und exaktem Ende, Sortierung. |
| 028 | Zurückgezogen. Stärken, Entwicklung, Training, Marktwert und Balance beibehalten. |
| 029 | Separaten Knopf Standardformation entfernen, Dropdown und Formationseditor beibehalten. |
| 030 | Taktikvorlagen aus der UI entfernen, gespeicherte Vorlagen und aktive Taktik beim Import erhalten. |

A Stadion. B Listen, Tabellen, Nationalitäten, Geld und Wappen. C Vertrags- und Taktikoberfläche. D vollständige Restintegration nach vorhandener Matrix. E bestehende Sound- und Spielfunktionen schützen, Originalsound 242 bleibt privat. F Tests, Bildschirmbreiten 320/375/390/430/480 und 1280×720/1440×900/1920×1080 mit Chromium und WebKit, Screenshots, Langzeitspeicherprofil, Spielstandkopien aus 2.3.3 und 3.1.0–3.5.0, PWA und 4.0.0-Updateplan; fünfjährige Simulation nur bei relevanten Eingriffen wiederholen. G regelmäßige GitHub-Zwischenstände und fünf Übergabedateien, ohne Geheimnisse. H Kandidat, Changelog, sämtliche Berichte, geprüftes ZIP und SHA-256, GitHub Pages im FCM-TEST-Verfahren nach technischer Fertigstellung und abschließender öffentlicher Prüfung. Akustische und physische iPhone-Abnahme durch den Auftraggeber.


## Originaldokument: uebergabe/CHECKLISTE.md

# Checkliste

- [x] A · 018 Stadion und Performance
- [x] B · 019 Kader, 020 Spielerwerte, 021 Flaggen, 022 Geld, 023 Wappentabelle, 024 Tabellen und Überbreite
- [x] C · 027 Vertrag, 029 Standardformation, 030 Taktikvorlagen
- [x] D · 025 Nationalteams, Presse, Büro, Archive, Datenverwaltung, Vereins-Sonderfälle
- [x] E · Crossfade, Formation, Regeln und unveränderte Stärkeskala (028 zurückgezogen)
- [x] F · 026 Design, Browser, Vergleiche, Spielstandkopien, Langzeitprofil, Offline, Update/Rückfall
- [x] G · Ausgangsstand, Zwischencommits und aktualisierte Übergabe auf dev/v3.6.0
- [x] H · Kandidat, ZIP/Rückprüfung, SHA und öffentlicher GitHub-Pages-Test geprüft

- [x] D · Chromium und WebKit: Transferfenster mit und ohne Deckung, Kredit über Monatsgrenze und live gespieltes Nationalfinale
- [x] D · Finanzierung und Auswahl von Konkurrenzgeboten, Sponsorkündigung und Personalabfindung in beiden Browsern
- [x] F · Kopien aus sechs Vorversionen, Offline-Wiederaufnahme, erste Performance- und Heap-Messung in der Cloud, Update-/Rückfallplan
- [x] D · Vollständige EM-/WM-Turnierberechnung, Kalenderregeln, Nachwuchsfinanzen und Statistikzentrum
- [x] H · Versioniertes ZIP, Prüfsumme, bytegenaue Wiederherstellung und Offline-Start aus dem entpackten Kandidaten
- [ ] Persönliche Abnahme · Akustik mit privatem Originalsound und physischer iPhone-Test durch den Auftraggeber


## Originaldokument: ABNAHME.md

# Technische Abnahme 3.6.0 TEST

Die Abnahmeszenarien beziehen sich auf den isolierten Kandidaten und erzeugte Testspielstände. Die [Auftragsmatrix](uebergabe/AUFTRAG.md), die [Checkliste](uebergabe/CHECKLISTE.md) und die [Testergebnisse](uebergabe/TESTERGEBNISSE.md) enthalten die Detailanforderungen und Nachweise.

| Bereich | Nachweis |
| --- | --- |
| Oberfläche | Übernommene Layoutmatrix für 15 Routen in Chromium und WebKit, neue Statistikansichten und vollständige Nationalturniere zusätzlich in den acht Zielgrößen geprüft. |
| Stadion | Drehung, Inaktivität außerhalb des Dialogs, sechs Kapazitäten und abweichende Dach-, Ausbau-, VIP- und Stehplatzzustände. JS-Heap-Vergleich nach 50 zusätzlichen Öffnungen in Chromium. |
| Kern und Sound | Extraktion erneut erzeugt. Berechnung von Stärke, Form, Spieltick, Nationalturnieren, Transfers und Krediten sowie Sound-Routing und Crossfade gegen 3.5.0 auf unveränderten Quelltext verglichen. Der Formationseditor ist byteidentisch. Die vorhandenen 3.5.0-Nachweise zu Originalsound und fünf Spielzeiten gelten für die unveränderten Routinen weiter. |
| Spielstände | Importkopien aus 2.3.3 und 3.1.0–3.5.0, Rückkehr aus dem Nationaltrainerkontext, erneute Aktivierung, neutrale Datenbank-, Grafik- und Soundpakete. |
| Termin und Verein | Transferfenster, Konkurrenzgebote, Monatsrate und Sondertilgung, Personalabfindung, Sponsorkündigung, Terminabsage bei Unterdeckung und NLZ-Fertigstellung. |
| PWA | Getrennter Offline-Neustart nach Serverstopp; nach Änderungen legt die aus den aktuellen Assets erzeugte Worker-Liste einen neuen, versionsspezifischen Cache an. |
| Update | [Update- und Rückfallplan](UPDATE-RUECKFALL.md) für den getrennten späteren Test von 4.0.0. |

Die Profilwerte stammen aus der Cloud und messen JavaScript-Heap bzw. Renderaufrufe. Das tatsächliche Rendering und die Speichernutzung auf einem physischen iPhone bleiben Teil der persönlichen Abnahme. Der Hörtest mit dem privaten Originalsound 242 liegt ebenfalls beim Auftraggeber.

## Versioniertes Backup

`backups/FC_Manager_27_v3.6.0.zip` ist mit `reports/v3.6.0/backup.py` aus dem Kandidaten erzeugt. ZIP-Integritätsprüfung, Vollständigkeit des Dateiverzeichnisses, Bytevergleich nach dem Entpacken und Prüfung mit `sha256sum --check` sind bestanden. Chromium und WebKit haben eine neue Karriere aus dem entpackten ZIP nach Abschalten des Servers wieder aufgenommen.

Die Auslieferungsprüfung verwendet den festen Kandidaten-Commit und vergleicht den vorgesehenen FCM-TEST-Pfad über HTTPS mit allen Kandidatendateien. Der Workflow-Lauf 50900546795 und der unabhängige HTTPS-Vergleich bestanden. Chromium setzte eine auf dem öffentlichen Testpfad neu angelegte Testkarriere nach Umschalten auf Offlinebetrieb fort.


## Originaldokument: FUNKTIONSMATRIX.md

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


## Originaldokument: UPDATE-RUECKFALL.md

# Isolierter Update- und Rückfallplan für 4.0.0

1. Vor dem Test den bisherigen Kandidaten, seinen Commit und die ZIP-Prüfsumme festhalten. Jede Testkarriere separat als JSON exportieren und eine Kopie außerhalb des Browserprofils ablegen.
2. 4.0.0 in einem eigenen FCM-TEST-Pfad mit eigenem Service-Worker-Scope und neuem Speicherpräfix starten. Versions- und Speicherkennung bei Erstaufruf sowie beim erneuten Offline-Start prüfen.
3. Die JSON-Kopie in 4.0.0 importieren. Vor dem Weiterspielen Vereinszuordnung, Kalender, Kader, Taktik, Finanzen, Wettbewerbe und offene Entscheidungen mit dem referenzierten Export vergleichen. Nach einem Spieltag speichern, die App schließen und denselben Slot erneut laden.
4. Zum Rückfall den festen 3.6.0-Pfad bzw. das geprüfte ZIP öffnen. Den vorherigen 3.6.0-Slot oder dessen Originalexport verwenden. Daten aus 4.0.0 nur nach einem eigens geprüften Rückimport übernehmen.
5. Die Original- und Testspielstände mit getrennten Browserprofilen prüfen. Für einen Offline-Rückfall muss die jeweilige Version zuvor online vollständig geladen worden sein. Das Löschen von Website-Daten eines gemeinsam genutzten Origins kann auch andere Versionen betreffen.

Die Bereitstellung des Testpfads erfolgt ausschließlich in FCM-TEST. Eine Freigabe für 4.0.0 gehört in einen eigenen Auftrag.


## Originaldokument: uebergabe/UEBERGABE.md

# Technische Übergabe 3.6.0 TEST

Remote-Ref dev/v3.6.0 vergleichen, FORTSCHRITT und CHECKLISTE lesen. Die Anwendung liegt in candidates/v3.6.0; buildbare Extraktion und Browserwerkzeuge liegen in reports/v3.6.0. Nur auf isolierten TEST-Spielständen prüfen. Bereits dokumentierte Tests übernehmen. Erst nach vollständiger technischer Abnahme den vorhandenen Pages-Workflow im TEST-Repository um den festen Kandidaten-Commit erweitern.

Die neu belegten Fälle stehen in TESTERGEBNISSE. Als Nächstes die noch offenen Sonderfälle der Funktionsmatrix prüfen und anschließend die versionsbezogenen Prüfungen in F fortsetzen. Die neue WebKit-Ausführung benötigt zusätzlich zum Browser die in der Cloud fehlenden Systembibliotheken.

WebKit kann mit lokal geladenen Debian-Bibliotheken ausgeführt werden. Im Testarbeitsbereich liegen Browser und Bibliotheken unter `/workspace/scratch/pw` und `/workspace/scratch/apt/libs`. Die Chromium- und WebKit-Ergebnisse für die neuen Sonderfälle, Spielstandkopien und PWA-Offline-Wiederaufnahme stehen im Prüfprotokoll.

Die vorhandenen Spezialstatistiken aus 2.3.3 sind im Statistikzentrum zugänglich. Die Projektübersicht zur Abnahme steht in ABNAHME.md.


Technischer Abschluss: Kandidat `fc47539822bc467afa48bb0f537798a989e1f66f`, bereitgestellt ausschließlich als [FCM-TEST 3.6.0](https://rublmc.github.io/FCM-TEST/test-v3600/) über den bestehenden Pages-Workflow von FCM-TEST. [Workflow-Lauf 50900546795](https://github.com/rublmc/FCM-TEST/actions/runs/50900546795) bestanden. Der öffentliche Testpfad liefert die Startseite und alle 35 Kandidatendateien bytegenau aus. Ein separater Chromium-Kontext hat auf diesem Pfad eine Testkarriere angelegt, gespeichert und offline fortgesetzt.

Das geprüfte ZIP und die Prüfsumme liegen in `backups/FC_Manager_27_v3.6.0.zip` und `backups/FC_Manager_27_v3.6.0.zip.sha256`. Testspielstände in 3.6.0 liegen unter `fcm27-test-3600`. Die persönliche Abnahme von Audio 242 und Bedienung am physischen iPhone übernimmt der Auftraggeber.


## Originaldokument: uebergabe/TESTERGEBNISSE.md

# Testergebnisse

Ausgangsstand durch GitHub-Ref und die tatsächlich erreichbare Pages-Startseite verifiziert. Die geerbten Nachweise stehen in reports/v3.5.0. Darin enthalten sind der ursprüngliche Soundtest, der reproduzierbare Kernvergleich und der Fünfjahreslauf. Änderungen und neue Testergebnisse werden paketweise ergänzt.

A: BASE=http://127.0.0.1:3600/ node reports/v3.6.0/stadium-test.cjs chromium bzw. webkit. Beide bestanden. Screenshot visuell geprüft. Zusätzliche Ausbaustufen, Touch auf einem physischen Gerät und Vergleichsmessungen sind offen.

B/C: layout.cjs in beiden Browsern über 15 Routen und sämtliche geforderten Größen, 0 horizontal überbreite Elemente in den vermessenen Zuständen. Erste Läufe deckten überstehende Beträge und Nachwuchsaktionen auf; behoben durch gruppierte Tabellenzeilen und korrigierte Grid-Breiten. presentation.cjs in beiden Browsern prüft Geldbeispiele, Kalendergrenzen, Abzeichen statt Namen, kompakte Kaderzeilen, Trainingsflaggen, Attribute sowie das Fehlen der beiden entfernten Taktikaktionen.

D: national-path.cjs in beiden Browsern. Kontrolliert vorbereitetes Nationaltrainerangebot, danach regulärer Karrierefortschritt, Aufstellung, ein tatsächlich gespieltes sowie ein regulär berechnetes Länderspiel, Rückkehr zum eigenen Verein mit dem bisherigen Kapitän und identischer Wiederaufnahme. office-data.cjs in beiden Browsern. BR erhalten, Stärke 7,8 unverändert, Datenbank nach Neustart wieder geladen, Presse, Chronik und Terminweiterleitung geprüft. Der erste Chroniktest prüfte per mehrdeutigem Textselektor drei vorhandene Filtergruppen gleichzeitig; der Einzeltest wurde auf die geöffnete Gruppe eingegrenzt und bestanden.

D · `edge-cases.cjs chromium`, Startwert 3602, separater Browserkontext: Vorvertrag 30.06., Ausführung 01.07. Bei 599.999 € für 600.000 € Gesamtkosten endet der Transfer ohne Buchung. Mit Deckung wird der Betrag genau einmal abgezogen. Kredit: Doppelantrag abgelehnt, erste Monatsrate genau einmal gebucht, Sondertilgung mit Gebühr und Gesamtkosten von 1.336 €. Vorbereitetes EM-Finale über reguläre Aufstellung und Live-Steuerung gespielt (Deutschland 0:1 Frankreich). Ein Archiveintrag, Rückkehr mit unverändertem Vereinskapitän und identischer Stand nach erneutem Laden. WebKit wurde mit lokal bereitgestellten Bibliotheken lauffähig. Im aktualisierten Turnierfixture mit einer gespeicherten Gruppenrunde bestanden beide Browser. Im Finale gewann Frankreich in Chromium 1:0 bzw. Deutschland in WebKit 2:0. In beiden Browsern erschienen das Gruppenresultat und genau ein Turnierarchiveintrag.

D · `edge-cases.cjs <Browser> club-costs`: Chromium und WebKit. Die Sponsorauflösung belastet das Budget mit 1.700.000 €, die Entlassung des Co-Trainers mit 400.000 €. Danach meldeten sich drei Bewerber. Ein zahlungsfähiges Konkurrenzgebot blieb in der Auswahl. Das Gebot mit unzureichender Deckung und das Gebot des Verkäufervereins wurden ausgefiltert.

A/F · `stadium-profile.cjs <Browser>`: extrahierte Renderansicht bei 3.200, 9.000, 24.000, 40.500, 80.000 und 110.000 Plätzen, Auflösung 700 × 438. Dach und veränderter Bau-/VIP-/Stehplatzzustand ergaben jeweils eine abweichende Darstellung. 55 Öffnungs-/Dreh-/Schließvorgänge je Browser. In Chromium blieben nach Garbage Collection 503 DOM-Knoten vor und nach den 50 Messzyklen, der JS-Heap stieg von 15.279.644 auf 15.494.084 Byte. WebKit lief ohne CDP-Heap-Messung. Median je Renderaufruf 0,8–4,9 ms in Chromium und 2–5 ms in WebKit. Die Chromium-P95-Werte der drei großen Modelle lagen bei 115–128 ms während paralleler Testläufe. Das ist eine Browsermessung in der Cloud mit variabler Last.

F · `legacy-copy.cjs`: synthetische JSON-Kopien aus 2.3.3 und 3.1.0–3.5.0 in Chromium und WebKit geprüft. Vergleich der Spieler-, Vereins-, Liga-, Spielplan-, Taktik-, Trainings- und Kapitänsdaten sowie vorhandener Vereins- und Nationaldaten. 2.3.3 speicherte zunächst einmal über den normalen Spieleinstieg, damit bereits dort vorgesehene Initialisierungen im Referenzexport enthalten sind. Quell- und Zielstände lagen in getrennten TEST-Namensräumen.

F · `disconnect.cjs`: Chromium und WebKit öffneten nach Stoppen des lokalen HTTP-Servers einen neuen Tab im Testprofil und setzten die gespeicherte Karriere fort. Die Integritätsliste des Service Workers wurde nach den Änderungen neu erzeugt.

F · Projektion per `reports/v3.5.0/perf.cjs` im gleichen Cloud-Arbeitsbereich (3.5.0 → 3.6.0, Chromium, ms): Karriereanlage 4.917 → 2.664, Vertrag 0,7 → 2,3, Marktsuche 11,0 → 5,4. Einzelmessung unter variabler Auslastung. Aus den Zahlen lässt sich keine generelle Beschleunigung ableiten.

D · `edge-cases.cjs <Browser> tournaments`: vollständige Turniere aus kontrollierten, abgeschlossenen Qualifikationen über das reguläre Bedienfeld berechnet. EM mit 24 und WM mit 48 verschiedenen Teams. Je ein Archiveintrag und vollständige Gruppen- und K.-o.-Runden; alle K.-o.-Gleichstände in den Testläufen hatten ein Elfmeterschießergebnis. Keine horizontale Überbreite bei acht Zielgrößen.

D · `edge-cases.cjs <Browser> calendar-youth`: Termin in der Vergangenheit und nach sechs Wochen gesperrt, Weihnachtsfeier außerhalb Dezember/Januar gesperrt und Doppelbelegung abgelehnt. Nach späterer Budgetunterschreitung wurde der Teamabend ohne Abbuchung abgesagt. NLZ Stufe 3 → 4, ein Bauauftrag über 9 Mio. €, Fertigstellung und 600.000 € erwartete laufende Kosten. Chromium und WebKit bestanden.

E/F · `edge-cases.cjs <Browser> packages`: ungültiges ZIP abgelehnt, drei neutrale Referenzpakete über das reguläre Importformular installiert. Pakete und Vereinszuordnung nach Wiederaufnahme in beiden Browsern vorhanden. Die WebKit-Prüfung wartet auf die asynchrone Wiederaufnahme der Karriere. Der private Sound wurde durch den 3.5.0-Nachweis abgedeckt. Die Quelltexte von PackageAudio, SoundFX, Spieltick, Stärkeberechnung und Formupdate sowie die Formationseditor-Datei sind gegenüber 3.5.0 unverändert.

D/F · `edge-cases.cjs <Browser> statistics`: kontrolliertes Archiv mit zwei Saisons, 24 Gesamtpunkte und 14 Punkte nach Jahresfilter, Pokalsieger im Saisonarchiv, Scouting-geschützter Spielervergleich aus dem eigenen Kader und vorhandene Formation in der Taktikbilanz. Alle sieben Reiter in allen acht Zielgrößen in Chromium und WebKit ohne horizontalen Seitenüberlauf.

H · Finale Sicherung `FC_Manager_27_v3.6.0.zip`, SHA-256 `0ba16612189ff53e42396115c7b0ee6705a490030c072909ee3e9ecef3aeb563`. Alle Dateien im getrennt entpackten Verzeichnis bytegleich. Die aktuelle PWA beider Browser setzte aus dem entpackten ZIP nach Serverstopp dieselbe Testkarriere fort.

H · GitHub Actions `50900546795` erfolgreich. HTTPS-Vergleich durch Workflow und separaten Cloud-Lauf: HTTP 200, Startseite und 35 Kandidatendateien bytegleich. `pages-smoke.cjs` legte in Chromium bei 390 × 844 eine synthetische Karriere an, speicherte sie und lud sie nach Umschalten auf offline über die veröffentlichte URL erneut. Service-Worker-Scope exakt `/FCM-TEST/test-v3600/`, IndexedDB-Namen `fcm27-test-3600` und `fcm27-test-3600-packages`, keine Browserausnahmen.


## Dauerregel ab 21.12.2026 – versionsbezogene KI-Übergabe
Auf ausdrücklichen Wunsch von Michi dauerhaft, auch nach 12.01.2027 und über 4.0.0 hinaus: Jede Version erhält eine vollständige aktualisierte FCM_KI_UEBERGABE.md im jeweiligen Entwicklungsbranch und im versionierten Quellstand. Bei relevanten Zwischencommits ebenfalls aktualisieren, insbesondere vor Accountwechsel oder Unterbrechung. Inhalt: Version, Branch, Referenzcommit, Architektur, Abhängigkeiten, vollständige Roadmap, Entscheidungen, Anforderungen, erledigte und offene Aufgaben, Fehler, Tests und Nachweise, Backup/Spielstände, nächster konkreter Schritt, TEST/LIVE-Freigabestatus. Vor Versionsabschluss Aktualität prüfen und in künftige versionierte ZIP-Backups aufnehmen, ohne bestehende geprüfte Archive nachträglich zu verändern. Keine Geheimnisse. Jeder zukünftige Codex-Auftrag muss diese Regel enthalten. Die Übergabedatei ist keine Live-Freigabe.


# Aktuelle Entscheidungen und Entwicklungsverlauf 3.6.1 (aus Roadmap)

## Planungsfortschritt – Auswertung Bildschirmaufnahme und Vorschlag nächste Version

Verbindliche Arbeitsregel von Michi: bei jedem relevanten Planungs-/Entwicklungsfortschritt die Übergabedatei im jeweiligen Versionsbranch aktualisieren, einschließlich Entscheidungen, offenen Aufgaben, Nachweisen, Commits, Testlinks, Backups und Freigaben. Bei Wechsel von Chat/Account dort fortsetzen.

Bildschirmaufnahme ScreenRecording_12-21-2026 23-11-51_1.mp4 (11,1 s) lokal ausgewertet: Celtic Glasgow 0:2 Bayern, laufender Ticker ca. 63.–75. Minute, 1x, Halbzeitansprache bereits gewählt. Audioanalyse mit FFmpeg silencedetect bei -45 dB, Mindestdauer 0,15 s: 0–3,667 s und 9,132–11,052 s unter Schwelle. Erste Stille bei laufendem Spiel; am Ende wird iOS-Kontrollzentrum geöffnet, daher letzte Stille nicht vollständig dem Spiel zurechenbar. Ton zwischen den Intervallen vorhanden; Identität des Sounds 242 und technische Ursache nicht aus Aufnahme nachweisbar. P17 bleibt offen; gezielt kontinuierliche Audio-Wiedergabe während ereignisfreier Spielzeit, Ereignissounds, Halbzeitpause, Wiederaufnahme und Crossfade prüfen. Keine zusätzlichen Fehler aus Aufnahme als gesichert ableiten. Aufnahme nicht hochgeladen.

Vorschlag (noch nicht freigegeben): 3.6.1 gezielte Korrekturen P01–P20 in Paketen A Live/Sound/Ansprachen (P17–P20), B Tabellen (P08,P09,P12–P14), C Bedienung (P01–P07,P10,P11,P15), D Stadion (P16), E konkrete Akzeptanz-/Regressionstests. Gemeinsame Layoutursachen untersuchen; nicht nur horizontalen Überlauf messen, sondern tatsächliche Wortumbrüche und Lesbarkeit. Live-Bank gemäß früherer Übergabe: zehn kompakte Zeilen mit Name, Position, Stärke, Fitness und Wechselaktion, direkt unter Spielfeld der Live-Team-Ansicht. 3.7.0 optional für offene ursprüngliche Integration, 3.8.0 optional für abschließende Korrekturen, 4.0.0 erst nach persönlicher Abnahme und separater Freigabe. Astra 3 Mittel als Vorschlag für komplexe Korrekturen, Sol Mittel für einfache Aufgaben; Modellwahl vor Auftrag bestätigen. Keine Programmierung, kein neuer Branch und keine Veröffentlichung beauftragt.

## Abstimmung Arbeitspaket A

Michi bestätigt die vorgeschlagene Reihenfolge: Spielfeld, direkt darunter Ersatzbank (zehn Spieler, Position, Name, Stärke, Fitness, Wechselaktion), anschließend Live-Taktik. Layoutskizze dient ausschließlich der Reihenfolge, nicht als neues Design. Bestehendes Design, Trikots und Spielfeld erhalten. Auf dem Spielfeld Name, Rückennummer, Stärke, aktuelle Note und Fitness anzeigen. Sound 242 kontinuierlich während aktiven Spiels, Ereignissounds zusätzlich, bestehende Crossfade-Regeln erhalten. Je eine Ansprache vor Spiel und zur Halbzeit; Spielsimulation unverändert. Paket A fachlich abgestimmt, keine Programmierfreigabe. Nächster Schritt: Paket B Tabellen besprechen.

## Detailfreigabe Spieleranzeige auf dem Spielfeld

Michi bestätigt für normale Aufstellung und Live-Team: Rückennummer im bestehenden Trikot, ausschließlich Nachname darunter, anschließend Spielerstärke in Grün (bestehende Skala), danach in normaler Aufstellung Haupt- und Alternativpositionen, im Live-Spiel aktuelle Note und Fitness. Keine Überlappungen bei engen Formationen. Keine Änderung des bestehenden Designs. Fachlich abgestimmt, keine Programmierfreigabe. Paket B insgesamt noch nicht ausdrücklich bestätigt.

## Ergänzung P01 – dynamische positionsabhängige Spielerstärke

Michi verlangt ausdrücklich die dynamische Anzeige der effektiven Stärke auf der tatsächlich zugewiesenen Position, nicht einer statischen Grundstärke. Normale Aufstellung und Live-Team: sofortige Aktualisierung bei Positionswechsel, Formationsänderung und Auswechslung. Vorhandene positionsabhängige Berechnung wiederverwenden; keine neue Spielmechanik oder willkürlichen Abschläge einführen. Falls vorhandene Berechnung nicht eindeutig verfügbar ist, vor Umsetzung klären. Abnahmetest: denselben Spieler auf unterschiedliche Positionen setzen und Anzeige mit vorhandener effektiver Stärkeberechnung vergleichen. Keine Programmierfreigabe.

## Abstimmung Arbeitspaket B

Michi bestätigt Paket B: gemeinsame konsistente Tabellenlösung für Wettbewerbe, Nationalmannschaften, Jugendspieler, teure Transfers/Vereinsrekorde und Trainerarchiv. Wappen und Flaggen erhalten, Namen möglichst einzeilig, kompakte Zahlenspalten, keine Umbrüche innerhalb von Zahlen, Datums- und Saisonangaben; umfangreiche Tabellen auf iPhone untereinander statt nebeneinander; kompakte Ablösesummen; bestehendes Design und Schriftart erhalten. Alle betroffenen Tabellen auf iPhone-Bildschirmgröße prüfen. Fachlich abgestimmt, keine Programmierfreigabe. Nächster Schritt Paket C; P01/P02 bereits fachlich besprochen, übrige Punkte noch abzustimmen.

## Abstimmung Arbeitspaket C

Michi bestätigt Paket C mit P01–P07, P10, P11 und P15 gemäß bisherigen Festlegungen. Trainingsübersicht für Informationen und Auswertungen, Trainingsplan für Planung und Bearbeitung der Einheiten. Ursprüngliche Lösch- und Sortierfunktionen im Posteingang wiederherstellen, keine Neuentwicklung. Bestehende Funktionen erhalten. Fachlich abgestimmt, keine Programmierfreigabe. Nächster Schritt: Paket D Stadiondarstellung.

## Abstimmung Arbeitspaket D

Michi bestätigt P16: realistische, sichtbar unterschiedliche Stadiondarstellung abhängig von tatsächlicher Kapazität und Ausbaustufe, insbesondere glaubwürdiges voll ausgebautes Stadion mit 75.000 Plätzen und entsprechender Überdachung. Bestehenden grafischen Stil erhalten; keine Änderung an Ausbaukosten, Bauzeiten oder Stadionmechanik, keine Performanceverschlechterung. Gezeigte Kapazitätsstufen und Referenzbilder nur beispielhaft, keine neuen verbindlichen Ausbaustufen. Fachlich abgestimmt, keine Programmierfreigabe. Nächster Schritt Paket E Tests und Abnahme.

## Abstimmung Arbeitspaket E und Planungsabschluss 3.6.1

Michi bestätigt Paket E: P01–P20 einzeln mit nachvollziehbaren Ergebnissen prüfen; Design 3.0.0, bestehende Funktionen, Spielstände und iPhone-Performance schützen. Positionsstärke, Tabellen, Live-Wechsel, Noten, Fitness, Ansprachen, kontinuierlichen Sound und Stadionausbaustufen gezielt testen. Vorher-Nachher-Screenshots sichtbarer Änderungen. Tatsächliche Tests von nicht ausgeführten Tests unterscheiden. Alle fünf Pakete A–E fachlich abgestimmt. Nächster Schritt: vollständigen Codex-Arbeitsauftrag vorbereiten. Erst nach ausdrücklicher Programmierfreigabe separaten Entwicklungszweig 3.6.1 erstellen, umsetzen, einzeln testen und dokumentieren; separate spielbare iPhone-PWA-Testversion mit getrennten Spielständen bereitstellen. Persönliche Abnahme durch Michi und separate ausdrückliche Live-Freigabe erforderlich. Keine Programmierfreigabe erteilt, keine Live-Veröffentlichung.

## Codex-Arbeitsauftrag 3.6.1 – vorbereitet

Michi beauftragt die Erstellung des kopierfertigen Arbeitsauftrags, nicht die Programmierung. Arbeitsauftrag im Chat erstellt: vollständige Roadmap lesen, Ausgangsstand prüfen, nach ausdrücklicher Freigabe dev/v3.6.1 anlegen, Pakete A–E mit P01–P20 gemäß sämtlichen obigen Einzelentscheidungen umsetzen und einzeln testen; bestehende Mechanik, Design und Spielstände schützen. Fortschritte je Paket im jeweiligen Branch dokumentieren, Ausgangscommit und Wiederherstellungsmöglichkeit sichern. Abschlussbericht mit Einzelstatus, tatsächlichen Tests, Vorher-Nachher-Screenshots, Einschränkungen, Commit und geprüftem separatem iPhone-PWA-Testlink. Speicherbereiche, Service Worker und Cache sicher trennen; bei fehlender Trennung nicht veröffentlichen. Keine automatische Folgeversion, persönliche Abnahme und separate Live-Freigabe erforderlich. Empfohlene Einstellung Astra 3 Mittel, sofern verfügbar. Programmierfreigabe weiterhin ausstehend.

## 3.6.1 · Entwicklungsauftrag von Michi
Der anschließende ausdrückliche Auftrag autorisiert A–E ausschließlich auf dev/v3.6.1 in FCM-TEST. Ausgangsstand dev/v3.6.0 bei daa1f71c1178b9a8a02508132fca9f31bacbfcbb bleibt über diesen Commit und candidates/v3.6.0 wiederherstellbar. Eigener Kandidat candidates/v3.6.1 mit Build 3601, eigene Prüf- und Erzeugungsskripte reports/v3.6.1. Kein automatischer Zugriff auf ältere Spielstände. Befund vor A: Voransprache bereits geschützt, Halbzeit erlaubt erneute Anwendung. calculateSlotEffectiveRating ist die von calculateTeamStrength verwendete Formel. Keine Folgeversion oder Live-Freigabe. Persönliche Abnahme offen.

### A · P17–P20 · nach 7d871b6
- reports/v3.6.1/audio-loop.cjs und extract.cjs erzeugen den Kernel mit nativer Schleife als Absicherung des Crossfades, Wiederanlauf nach Medienpause und erneuter Auswahl nach Wiedergabefehler. Bisher konnte ein Fehler die Auswahl bis zur nächsten Pause sperren, beim Ausfall des zweiten Players konnte das Ende verloren gehen. Kein Kausalnachweis für die Aufnahme.
- match.js, team.js, design.css und zugehörige Bridges verwenden dasselbe Feld. Die Kollisionskorrektur betrifft nur die Anzeige. Note ab 15 Minuten nach bestehender Formel, vor vorhandener Zufallswertung vorläufig mit neutralem Rauschanteil, ohne den Simulationszufall anzutasten. Voransprache behält die Sperre, Halbzeit erhält eine zusätzliche Kernsperre. Verlängerung unverändert.
- acceptance.cjs chromium A Vergleich mit 3.6.0 bei 390 × 844: zehn Bankzeilen, echter Wechsel, Stärke mit Kern verglichen, Note und Fitness, zweiter Aufruf ohne Bonusänderung. Bilder in reports/v3.6.1/screens. audio.cjs chromium mit neutraler 242: 220 Stichproben ohne inaktive Schleife, Überblendung, Tor, erzwungene Medienpause, Spielpause und Halbzeit geprüft. WebKit erreichte im ersten Versuch keinen Wiedergabefortschritt. Private 242, Hörtest und iPhone bleiben offen. Weiter mit B.

### B · nach 156fe40
ui.js, design.css, match.js und statistics.js nutzen gemeinsame flexible Namensspalten, kompakte feste Werte und beschriftete Zeilen bei umfangreichen Datensätzen. Geldzellen behalten den genauen Wert im Titel und im zugänglichen Namen. acceptance.cjs B in Chromium und WebKit, 390 × 844: P08 mit 20 nominierten Spielern, EM-Qualifikation und Turnier, P09 mit 18 Vereinen, P12 Jugend, P13 Testablöse 85,5 Mio. €, P14 Trainerstation. Keine überbreiten sichtbaren Zellen im Prüfsatz. Vorher/Nachher in reports/v3.6.1/screens. Physisches iPhone offen. Nächster Schritt C mit bestehender Stärkeberechnung und historischem Postfach.

### C · nach 1a53b9f
- P01/P02 gemeinsames Feld aus A in der normalen Aufstellung geprüft. acceptance.cjs C, Chromium und WebKit, 390 × 844: derselbe Spieler von Platz 1 nach 10, alle 13 Formationen mit calculateSlotEffectiveRating verglichen (Anzeige auf zwei Dezimalstellen gerundet), keine überlappenden Schaltflächen. Tatsächliche Werte und Positionsabzüge unverändert.
- P03/P04 bridge.js und career.js liefern sieben Teams und das Simulationsdatum. P05/P06 team.js und team-bridge.js trennen Auswertung/Planung, der markierte Wochentag wechselt nach Datumsfortschritt. Manuelle Einheit geändert. P07 club-bridge.js verwendet die vorhandenen Nationalitätsnamen. Filter DE gewählt, Optionen ohne nackte Kürzel.
- P10/P11 match.js und match-bridge.js filtern auf Ligazugehörigkeit und Pokalteilnehmer, alle Auswahlen unter Tabelle. Gespeicherte Torereignisse je Pokal statt wettbewerbsübergreifender Summen. Gleichnamige Spieler desselben Vereins sind ohne gespeicherte ID nicht unterscheidbar. Teilnehmer, weitere Wettbewerbe und ein Test-Pokaltor geprüft.
- P15 Historie 816f13b und v2.3.3-release/club.js, world.js geprüft. Originale Gruppen und Priorität, gelesene Nachrichten nach Bestätigung löschen. actions.js, career.js, bridge.js, design.css. Test mit drei Nachrichten inklusive Aktionspriorität, Gruppenfilter, Löschung und korrektem Öffnen. Beide Browser bestanden. Bilder in screens. Weiter mit D, danach E.

### D · P16 · nach c9ffc4f
bridge.js, ui.js und stadium-scene.js nutzen Kapazität und Dachzustand in Übersicht und Drehansicht. Die räumliche Darstellung berücksichtigt auch Stehplätze, VIP-Bereich und Bauprojekt. Geschlossene Kurven für große Modelle, geringere Polygonzahl durch zusammengefasste Reihen. Keine Änderungen an Ausbaugrenzen, Kosten oder Zeit. Dachvorschau bleibt separat. Dokumentation in README.md.
acceptance.cjs D liefert zwölf Bildpaare bei 3.200 bis 105.000 Plätzen. stadium-profile.cjs Chromium: sieben Größen, jeweils Dach- und Bauvarianten, 55 Öffnungen. 75.000 Plätze bei 700 × 438 mit Median 3,5 ms, P95 20,8 ms. DOM-Knoten 507 vor und nach 50 Messzyklen, siehe performance-chromium.json. Keine iPhone-Messung. Nächster Schritt E einschließlich Speichertrennung und Regressionsfällen.

### E · nach b9a3107
[Einzelstatus P01–P20 und 29 Bildpaare](reports/v3.6.1/ABNAHME.md), [Testprotokolle](reports/v3.6.1/tests). WebKit meldete zunächst Wiedergabe ohne sicheren zweiten Player. audio-loop.cjs und kernel.js nutzen nun eine im Puffer gemischte 242-Schleife. Neutrale MP3 mit Originaldauer über die Schleifengrenze geprüft, keine stummen Messfenster in beiden Engines, Pause und Wiederaufnahme bestanden. WebKit-Stopp direkt am Knoten geprüft. Keine Originalton- oder Geräteabnahme.
Regressionen, alte JSON-Kopien, Cachewechsel mit kontrollierter Aktivierung und Offlinebetrieb bestanden. Die neue Paketdatenbank ist fcm27-test-3601-packages, die Karrieredatenbank fcm27-test-3601. [ZIP](backups/FC_Manager_27_v3.6.1.zip) mit SHA-256 9dd415a0904e0df50a2caa6670cf8e6d4c63f7d7d1b18ca147056e110ea89384 entpackt und byteweise geprüft. Nächster Schritt ist der isolierte Testpfad in FCM-TEST mit festem Commit und HTTPS-Abgleich. Persönliche Abnahme offen.

### 3.6.1 TEST · bereit für die persönliche Abnahme
[Direktlink](https://rublmc.github.io/FCM-TEST/test-v3601/) · [Übergabe und iPhone-Prüfliste](reports/v3.6.1/UEBERGABE.md) · [P01–P20 und Bilder](reports/v3.6.1/ABNAHME.md).

Ausgeliefert ist e2fa2107490c3b3ac06296a6273a28ef082b5aa3, festgelegt durch 80c7b7d im FCM-TEST-Pages-Workflow. [Lauf 50990320477](https://github.com/rublmc/FCM-TEST/actions/runs/50990320477) nach vorübergehendem 503 bei der 3.6.0-Kontrolle erfolgreich. Beide Versionen separat per HTTPS verglichen. 3.6.1 öffnet mit HTTP 200, Startseite und 35 Kandidatendateien stimmen. Chromium und WebKit legten eine Testkarriere an und öffneten diese offline. WebKit lieferte nach getrennter Verbindung die Startseite per Service Worker. Installierbarkeitsprüfung in regulärem Chromium-Profil ohne Fehler. Nachweise unter reports/v3.6.1/tests.

Die offenen Punkte betreffen die persönliche iPhone-Abnahme, Hörprobe mit privater 242 und reale Geräteleistung. Weiter erst nach Michis Rückmeldung. Keine Live-Änderung und keine Folgeversion.


# Aktueller technischer Abnahmebericht 3.6.1

Quelle: reports/v3.6.1/ABNAHME.md. Relative Links beziehen sich auf das ursprüngliche Berichtsverzeichnis.

# FC MANAGER 27 · 3.6.1 TEST

**Technischer Prüfkandidat für Michi.** Keine persönliche Abnahme, keine Live-Freigabe. Die [Roadmap](../../FCM_ROADMAP_BIS_4.0.0.md) enthält den Verlauf. Alle Tests nutzten neu erzeugte Testkarrieren oder deren Exporte.

[Testversion öffnen](https://rublmc.github.io/FCM-TEST/test-v3601/) · [Übergabe, Sicherung und iPhone-Prüfliste](UEBERGABE.md)

Der öffentliche Link lieferte HTTP 200. Chromium und WebKit legten jeweils eine Testkarriere an und öffneten denselben Verein offline. Der WebKit-Schalter für simulierten Netzausfall brach selbst die Navigation mit einem internen Fehler ab. Deshalb wurde beim erfolgreichen Test die lokale Verbindung zur HTTPS-Adresse nach dem Laden getrennt, ein nicht gespeicherter Abruf schlug fehl und der Service Worker lieferte die Startseite mit HTTP 200. Der Chromium-Privatmodus meldete die erwartete Installationssperre. Im separaten regulären Testprofil waren Manifest und Installierbarkeitsprüfung fehlerfrei. [HTTPS](tests/https.log) · [Chromium](tests/pages-chromium.log) · [WebKit](tests/pages-webkit.log) · [Installierbarkeit](tests/install.log)

## Einzelprüfung

A, B und C liefen mit Playwright in Chromium und WebKit, 390 × 844 CSS-Pixel. D nutzte zusätzlich den Canvas-Test. Die [Screenshots](screens) vergleichen Chromium mit 3.6.0. Bei langen Inhaltsaufnahmen ist die feste Navigationsleiste teilweise ausgeblendet. Turnier, Transfer und Nachrichten sind kontrollierte Testdaten.

| Punkt | Befund und Test |
|---|---|
| P01 | Bestanden. Spieler von Feldplatz 1 auf 10 versetzt. Anzeige gegen calculateSlotEffectiveRating für jeden besetzten Platz in 13 Formationen und nach Live-Wechsel geprüft. Auf zwei Nachkommastellen gerundet, Simulation unverändert. |
| P02 | Bestanden. Nummer, Nachname, Grünwert und Positionen im Bild, keine Überschneidungen der getesteten Schaltflächen. Sehr lange Namen können abgekürzt erscheinen, vollständig im zugänglichen Namen. |
| P03 | Bestanden. Sieben statt fünf Teams im Test mit 18 Vereinen. |
| P04 | Bestanden. Header entspricht formatiertem Simulationsdatum. |
| P05 | Bestanden. Markierung nach kontrolliertem Wechsel des Simulationsdatums um einen Tag aktualisiert. |
| P06 | Bestanden. Übersicht ohne Einheiteneditor, Montagvormittag im Plan auf frei gesetzt. |
| P07 | Bestanden. Keine bloßen Codes in den getesteten Optionen, Nationalitätsfilter DE auswählbar. |
| P08 | Bestanden. 20 nominierte Spieler, EM-Qualifikation und Turnier geprüft. |
| P09 | Bestanden. Ligatabelle mit 18 Einträgen, Wappen und kompakten Spalten. |
| P10 | Bestanden. Auswahl gegen aktuelle Liga und Pokalteilnehmerlisten verglichen. Nationalteams weiter im eigenen Reiter. |
| P11 | Bestanden. Zusätzliche Auswahl unter Tabelle, Testtorschütze unter Pokalspielplan. Nur gespeicherte Torereignisse sind auswertbar. Namensgleichheit im selben Verein ohne historische ID bleibt eine Grenze. |
| P12 | Bestanden. Jugendtabelle mit Flaggen und Vertragsaktion im mobilen Layout geprüft. |
| P13 | Bestanden. 85.500.000 Euro als 85,5 Mio. € angezeigt. Exaktbetrag als Titel und zugängliche Beschriftung. |
| P14 | Bestanden. Trainerstation mit Saison, Zeitraum und Bilanz in der schmalen Ansicht. |
| P15 | Bestanden. Handlungsaufforderung zuerst, Spielerfilter, gelesene Nachricht gelöscht, beide ungelesenen erhalten, Aktion nach Neusortierung geöffnet. |
| P16 | Browserprüfungen bestanden. Sechs Vergleichsgrößen in Übersicht und Drehansicht. Sieben Profile mit Dach-, VIP-, Stehplatz- und Bauvarianten. Drehung und Stopp in beiden Engines, 55 Öffnungen pro Engine. iPhone-Leistung offen. |
| P17 | Signaltest mit neutraler Mono-MP3 bei 24 kHz und 19,68 s über die Schleifengrenze. 650 ms Überblendung und Torereignis. Details unten. Persönlicher Hörtest und iOS-Unterbrechungen offen. |
| P18 | Bestanden. Zehn Bankzeilen unter dem Feld, anschließend Taktik. Wechsel per Feld- und Bankauswahl ausgeführt und Wechselzähler geprüft. |
| P19 | Bestanden. Note und Fitness gleichzeitig sichtbar. Unter 15 Einsatzminuten fehlt nach Kernregel die Note. Ohne gespeicherten Zufallsanteil zeigt die Vorschau die vorhandene Formel mit neutralem Anteil. Die Endnote kann abweichen. |
| P20 | Bestanden. Zweiter Aufruf vor Anpfiff und in der Halbzeit ohne Änderung von Auswahl, Motivation oder Halbzeitbonus. |

## Zusätzliche Prüfungen

- [Protokolle](tests) zu 3.6.1. Chromium prüfte Trainerabschluss mit allen vier Zieloptionen, Zielerreichung und Verfehlung, Vertragsablauf bei vier Präsidiumsstimmungen, Gehaltskürzung, Übergangsmandat, Sponsor- und Personalkosten. Dazu Torwart-Platzverweis mit Ersatz, ausgeschöpftes Kontingent, 100 entschiedene Elfmeterschießen, Kredit, aufgeschobener Transfer mit und ohne Deckung, Termin- und Budgetkonflikte, Nachwuchsausbau und Monatskosten.
- Nationaltrainerpfad mit Rückkehr zum Verein, EM und WM, EM-Finale mit Wiederaufnahme, Archiv und Kapitän. Ferner Presse, Chronik, Länderpaket, ungültiges ZIP, neutrale Testpakete und sieben Statistikansichten. Keine vollständige Kombinationsprüfung sämtlicher Zufallsereignisse.
- [Chromium](layout-chromium.json) und [WebKit](layout-webkit.json) prüften 15 Ansichten in acht Größen von 320 bis 1920 Pixeln, zusätzlich Unteransichten bei 320 und 390. Kein gemeldeter Überlauf im Prüfumfang. Die Tabellenprüfung B kontrolliert sichtbare Zellen zusätzlich.
- [Chromium-Profil](performance-chromium.json) und [WebKit-Profil](performance-webkit.json) zeigen bei 75.000 Plätzen Median 3,5 und 3 ms, P95 20,8 und 38 ms. Einzelne Ausreißer unter paralleler Last, insbesondere WebKit bei 40.500. Keine Garantie für reale Geräte.
- JSON-Kopien aus 2.3.3 und 3.6.0 geladen und wieder exportiert, Spieler, Taktik, Wettbewerbsplan, Training, Verwaltung und Originalexport verglichen. Chromium prüfte zwei Karrieren in einem Browserprofil, eigene Datenbanken samt Paketdaten, getrennte Worker und Caches, simuliertes Worker-Update und Offline-Start beider Versionen. Während des Updates bleibt der alte Cache bis zur Aktivierung bestehen. Beide Browser starteten die entpackte ZIP-Kopie nach Serverstopp erneut und öffneten den gespeicherten Verein.

## Wiederherstellung und Nachtest

Das [ZIP](../../backups/FC_Manager_27_v3.6.1.zip) enthält die Anwendung, keine Karrieren oder privaten Sounds. SHA-256 mit [Prüfsumme](../../backups/FC_Manager_27_v3.6.1.zip.sha256) abgleichen, entpackt in eigenem Verzeichnis per HTTPS oder localhost bereitstellen. Rückfall auf unverändertes candidates/v3.6.0 bei daa1f71. Vorher JSON exportieren, nur Kopien importieren. Websitedaten der gemeinsamen Domain nicht pauschal löschen.

Die Skripte verwenden Playwright, BASE als Serverwurzel mit test-v3600/ und test-v3601/. acceptance.cjs erhält Browser, Paketbuchstaben und optional before. Weitere Modi sind E und rare. neutral-mp3.py erzeugt mit ffmpeg ein separates Testpaket für AUDIO_FIXTURE. extract.cjs im Repository-Stamm nutzt acorn und eslint-scope, danach cache.py und backup.py im Stamm ausführen.

## Audio im Detail

Das Medienelement allein meldete unter WebKit Wiedergabe ohne zuverlässig beobachtbaren Übergang. Der finale Kandidat mischt den Beginn von 242 in das Ende des dekodierten Clips. Die Audio-Uhr wiederholt den Puffer ab Ende des eingemischten Anfangs. Der eingestellte Crossfade bleibt auf 800 ms und 10 % der Dauer begrenzt. Ohne passenden Audiokontext, bei Dekodierfehlern oder Dateien über 4 MB bleibt der Zwei-Player-Pfad mit nativer Schleife als Absicherung. Dieser Rückfallpfad ist unter WebKit nicht gleichwertig belegt.

Im Hauptpfad maßen die Tests 787 bzw. 791 nicht stumme Signalfenster am AudioBufferSourceNode in Chromium und WebKit. Ereigniston gestartet, Spielpause, Halbzeit, zweite Hälfte und künstlich suspendierter AudioContext geprüft. WebKit liefert nach Trennen des Knotens kein zuverlässiges ended-Ereignis. Deshalb wurden stop und disconnect am tatsächlichen Knoten sowie der Neustart geprüft. Kein Nachweis der physischen Lautsprecherausgabe, kein Zugriff auf den privaten Originalsound und kein Nachweis der exakten Ursache in der früheren Bildschirmaufnahme.

## Bildvergleich

| Bereich | 3.6.0 | 3.6.1 |
|---|---|---|
| P01-02 | [Vorher](screens/P01-02-vor.jpg) | [Nachher](screens/P01-02-nach.jpg) |
| P03-04 | [Vorher](screens/P03-04-vor.jpg) | [Nachher](screens/P03-04-nach.jpg) |
| P05 | [Vorher](screens/P05-vor.jpg) | [Nachher](screens/P05-nach.jpg) |
| P06 | [Vorher](screens/P06-vor.jpg) | [Nachher](screens/P06-nach.jpg) |
| P07 | [Vorher](screens/P07-vor.jpg) | [Nachher](screens/P07-nach.jpg) |
| P08-Quali | [Vorher](screens/P08-Quali-vor.jpg) | [Nachher](screens/P08-Quali-nach.jpg) |
| P08-Turnier | [Vorher](screens/P08-Turnier-vor.jpg) | [Nachher](screens/P08-Turnier-nach.jpg) |
| P08 | [Vorher](screens/P08-vor.jpg) | [Nachher](screens/P08-nach.jpg) |
| P09 | [Vorher](screens/P09-vor.jpg) | [Nachher](screens/P09-nach.jpg) |
| P10 | [Vorher](screens/P10-vor.jpg) | [Nachher](screens/P10-nach.jpg) |
| P11 | [Vorher](screens/P11-vor.jpg) | [Nachher](screens/P11-nach.jpg) |
| P12 | [Vorher](screens/P12-vor.jpg) | [Nachher](screens/P12-nach.jpg) |
| P13 | [Vorher](screens/P13-vor.jpg) | [Nachher](screens/P13-nach.jpg) |
| P14 | [Vorher](screens/P14-vor.jpg) | [Nachher](screens/P14-nach.jpg) |
| P15 | [Vorher](screens/P15-vor.jpg) | [Nachher](screens/P15-nach.jpg) |
| P16-105000-plan | [Vorher](screens/P16-105000-plan-vor.jpg) | [Nachher](screens/P16-105000-plan-nach.jpg) |
| P16-105000 | [Vorher](screens/P16-105000-vor.jpg) | [Nachher](screens/P16-105000-nach.jpg) |
| P16-24000-plan | [Vorher](screens/P16-24000-plan-vor.jpg) | [Nachher](screens/P16-24000-plan-nach.jpg) |
| P16-24000 | [Vorher](screens/P16-24000-vor.jpg) | [Nachher](screens/P16-24000-nach.jpg) |
| P16-3200-plan | [Vorher](screens/P16-3200-plan-vor.jpg) | [Nachher](screens/P16-3200-plan-nach.jpg) |
| P16-3200 | [Vorher](screens/P16-3200-vor.jpg) | [Nachher](screens/P16-3200-nach.jpg) |
| P16-40500-plan | [Vorher](screens/P16-40500-plan-vor.jpg) | [Nachher](screens/P16-40500-plan-nach.jpg) |
| P16-40500 | [Vorher](screens/P16-40500-vor.jpg) | [Nachher](screens/P16-40500-nach.jpg) |
| P16-75000-plan | [Vorher](screens/P16-75000-plan-vor.jpg) | [Nachher](screens/P16-75000-plan-nach.jpg) |
| P16-75000 | [Vorher](screens/P16-75000-vor.jpg) | [Nachher](screens/P16-75000-nach.jpg) |
| P16-9000-plan | [Vorher](screens/P16-9000-plan-vor.jpg) | [Nachher](screens/P16-9000-plan-nach.jpg) |
| P16-9000 | [Vorher](screens/P16-9000-vor.jpg) | [Nachher](screens/P16-9000-nach.jpg) |
| P18-19 | [Vorher](screens/P18-19-vor.jpg) | [Nachher](screens/P18-19-nach.jpg) |
| P20 | [Vorher](screens/P20-vor.jpg) | [Nachher](screens/P20-nach.jpg) |


# Aktuelle Übergabe an Michi 3.6.1

Quelle: reports/v3.6.1/UEBERGABE.md. Relative Links beziehen sich auf das ursprüngliche Berichtsverzeichnis.

# Übergabe 3.6.1 TEST an Michi

[Direkter PWA-Test](https://rublmc.github.io/FCM-TEST/test-v3601/) · [Einzelstatus und Bildvergleiche](ABNAHME.md) · [Roadmap](../../FCM_ROADMAP_BIS_4.0.0.md)

| Sicherung | Commit in rublmc/FCM-TEST |
|---|---|
| Stand von dev/v3.6.0 | daa1f71c1178b9a8a02508132fca9f31bacbfcbb |
| Projektstart auf dev/v3.6.1 | 7d871b6 |
| Live-Team und Ansprache | 156fe40 |
| Tabellen | 1a53b9f |
| Bedienung und Wettbewerbe | c9ffc4f |
| Stadion | b9a3107 |
| Ausgelieferter Kandidat mit Soundkorrektur, Testmatrix und ZIP | e2fa2107490c3b3ac06296a6273a28ef082b5aa3 |
| Pages im TEST-Repository, ausschließlich Workflow auf main | 80c7b7d1d5a88c768fba6f41df7d0472a2c0dd9d |

Die Anwendung auf Pages ist auf den Kandidaten-Commit festgelegt. Nachfolgende Dokumentation und Prüfskripte ändern die Auslieferung nicht. [GitHub Actions](https://github.com/rublmc/FCM-TEST/actions/runs/50990320477) meldete bei der ersten Kontrolle von 3.6.0 einen HTTP-503-Fehler. Bei der Wiederholung des fehlgeschlagenen Jobs wurden beide Versionen bestätigt. Die Startseiten und jeweils 35 Dateien wurden auch separat byteweise verglichen.

Die Installation auf dem persönlichen iPhone steht aus. In Safari den Link öffnen, „Zum Home-Bildschirm“ wählen und „FCM 3.6.1“ separat starten. Versionshinweis TEST · 3.6.1 prüfen. Für den ersten Test eine neue Karriere anlegen. Bei Bedarf vorher exportierte JSON-Kopie in einen freien Testplatz importieren. Soundpakete müssen für diese Version separat importiert werden. Der Test greift nicht automatisch auf vorhandene Karrieren zu.

## Noch durch Michi zu prüfen

- [ ] Start über das eigene Symbol, Installation und Aktualisierung auf dem Gerät, Offline-Start und erneutes Laden.
- [ ] Felddarstellung, enge Formationen, Bank, Wechsel und Traineransprachen mit Touch.
- [ ] Tabellen, Trainingsplan und Posteingang mit persönlichen Testdaten.
- [ ] Stadionleistung bei kleinen und großen Ausbauten.
- [ ] Eigener Sound 242, zwei Schleifen, Torereignis, Pause, Halbzeit, Kontrollzentrum und Fortsetzung im aktiven Spiel.
- [ ] Persönliche Abnahme oder konkrete Rückmeldung mit Gerät, iOS-Version und Spielminute.

Die Live-Version wurde nicht verändert. Kein Auftrag für eine Folgeversion. Eine Live-Veröffentlichung erfordert eine separate Freigabe.


## Dokumentationsabgleich 22.12.2026
Michi hat die Aktualisierung dieser zentralen Datei ausdrücklich freigegeben. Historie erhalten, aktuelle Roadmap-Entscheidungen, Entwicklungsverlauf, Einzelprüfungen, Einschränkungen und persönliche Prüfliste übernommen. Kein erneuter technischer Test. Bestehendes geprüftes ZIP unverändert; Aufnahme der aktualisierten Übergabe in künftige versionierte Archive gemäß Dauerregel. Offene Abnahme und Live-Freigabe unverändert.


## Persönliche Abnahme 3.6.1 – weitere Rückmeldung 22.12.2026, 15:45

Sieben Screenshots IMG_5543–5549 im Chat, nicht hochgeladen. Neue offene Befunde/Änderungswünsche (keine Programmierfreigabe):
- P21 (IMG_5543–5545): Taktikmodul zeigt unter Aufstellung zusätzlich Taktik, Standards und Kapitän trotz eigener Reiter. Inhalte je Reiter trennen, Funktionen erhalten.
- P22 (IMG_5546): Transfersuchtabelle Vereinsnamen durch Vereinswappen ersetzen, möglichst eine Zeile pro Spieler.
- P23 (IMG_5547): Spielerverträge ohne Vereinsspalte, da eigene Spieler.
- P24 (IMG_5548): Laufende Leihen mit Wappen des Leihvereins statt Vereinsname.
- P25 (IMG_5548): Eigene Spieler verleihen ohne Vereinsspalte.
- P26 (IMG_5549): Sponsoren-Schaltfläche Verlängern ohne Wortumbruch (aktuell Verlänger/n).
Ergänzende Vorschläge von Dizzy Dot, noch nicht abgestimmt: Vereinslos statt free und neutrales Symbol, abgeschnittene Rollenbezeichnungen/Prozentwerte korrigieren (IMG_5544), kompakte Tabellen bei Erhalt relevanter Informationen. Bestehendes Design und Mechanik schützen. Persönliche Abnahme weiterhin offen; keine neue Version festgelegt, keine Programmierung oder Veröffentlichung. Weitere Rückmeldungen sammeln.


## Persönliche Abnahme 3.6.1 – P27 und ergänzende Sichtprüfung 22.12.2026
Michi bestätigt P27: ligaunabhängige Vereinswappen für internationale Gegner (Beispiel Celtic Glasgow), bestehende Wappenzuordnung und tatsächliche Ursache zuerst prüfen. Vorhandenes importierbares Grafikpaket nutzen/erweitern, Zuordnung primär über stabile Vereins-ID, sekundär eindeutige Namensvarianten, neutraler Fallback. Offline, keine Änderung der Ligastruktur, Vereins-IDs oder Spielmechanik; alle relevanten Ansichten konsistent. Nur rechtmäßig nutzbare Grafiken. Keine Programmierfreigabe.
Weitere Vorschläge aus Sichtprüfung IMG_5543–5549, noch nicht abgestimmt: Taktikknopf Voreinstellung übernehmen gegen frühere Entfernung der Taktikvorlagen prüfen (nicht ungeprüft entfernen); abgeschnittene Rollenbezeichnungen und Prozentwerte; free durch Vereinslos ersetzen; Vertragsrestlaufzeit gegen ursprüngliche Anforderung prüfen; Sponsorüberschrift Stadionnamensrechte und enge Kacheln; unterschiedliche Genauigkeit der Stärkeanzeige prüfen, keine Änderung der Berechnung; zentrale konsistente Flaggenzuordnung und neutraler Fallback. Keine bestätigten Funktionsfehler allein aus diesen Beobachtungen ableiten. Weitere persönliche Abnahme offen.


## Persönliche Prüfung – vorläufiger Abschluss der Befundsammlung
Michi meldet, dass er nichts mehr Offensichtliches gefunden hat. Keine ausdrückliche vollständige Abnahme, kein bestätigter Originalsound-/Gerätetest und keine Live-Freigabe daraus ableiten. Vorschlag Dizzy Dot: 3.6.2 gezielte Korrektur P21–P27, Pakete A Taktik, B Tabellen/Verträge/Leihen, C Sponsoren, D Wappen, E gezielte Regression und Abnahme. Ergänzende Sichtprüfungsvorschläge weiterhin zur Zustimmung offen. Version und Arbeitsauftrag noch nicht freigegeben; keine Programmierung. Vor Folgeplanung insbesondere P17 Originalsound und verbleibende ursprüngliche Funktionsmatrix klären.


## Persönliche Rückmeldung P17 – 22.12.2026, 21:07
Michi bestätigt: „Das Grundrauschen funktioniert.“ P17 kontinuierliches Stadiongrundrauschen persönlich bestätigt; keine weitergehende Bestätigung sämtlicher Crossfade-, Unterbrechungs-, Offline- oder Geräteprüfungen daraus ableiten. Für vorgeschlagene 3.6.2 funktionierendes Soundsystem schützen, keine unnötigen Änderungen, gezielte Regression. P21–P27 offen, ergänzende Vorschläge und Auftrag 3.6.2 noch abzustimmen. Keine vollständige Abnahme oder Live-Freigabe, keine Programmierung.


## Codex-Arbeitsauftrag 3.6.2 – vorbereitet
Michi beauftragt die Erstellung des Arbeitsauftrags einschließlich ergänzender Verbesserungsvorschläge. Ziel dev/v3.6.2, candidates/v3.6.2, Build 3602, vorgesehener Testpfad /FCM-TEST/test-v3602/. Sol Mittel empfohlen. Pakete A P21 Taktikreiter trennen, Rollen/Prozentwerte, Voreinstellung und Anzeigepräzision prüfen; B P22–P25 Wappen in Transfers und laufenden Leihen, eigene Vereinsspalten entfernen, Vereinslos, Vertragsrestlaufzeit prüfen; C P26 Sponsoren-Schaltfläche und Überschrift/Kacheln; D P27 zentrale ligaunabhängige Wappen über bestehendes Grafikpaket, stabile IDs, eindeutige Aliase, neutrale Fallbacks, Flaggen konsistent, keine neuen Ligen; E Einzeltests, gezielte Regression, mobile Lesbarkeit, Vorher-Nachher-Bilder, getrennte PWA/Spielstände/Cache/Worker, geprüftes ZIP und SHA. P17 persönlich bestätigt, Audiolösung schützen. Dauerhafte KI-Übergabe bei relevanten Zwischenständen und im neuen versionierten Quellstand/ZIP, alte Archive unverändert. Keine automatische Folgeversion, ursprüngliche Restintegration separat nach persönlicher Abnahme bewerten. Auftrag im Chat erstellt, keine Programmierung durch diese Dokumentation, keine Live-Freigabe. Programmierstart erst nach ausdrücklicher Beauftragung.


## Persönlicher Test 3.6.2 – 23.12.2026 / geplante 3.6.3
Keine Live-Freigabe. Screenshots IMG_5550–5557: P28 Zentrale nächstes Spiel nur Wappen; Celtic-Wappen persönlich sichtbar. P29 Wettbewerbe/Tabelle/Spielplan/Ergebnisse/Nationalteams entflechten; match.js 180–188 bestätigt doppelte Tabellen, Fixtures und Torschützen; bevorstehende Spiele vs abgeschlossene Ergebnisse trennen, eigene Wettbewerbe im Wettbewerbe-Tab, alle Tabellen/Torschützen im Tabelle-Tab, Pokale ohne Tabelle sinnvoll behandeln. P30 NLZ-Ausbau prüfen: club.js 168–169 zeigt Ausbauaktion nur ohne laufendes Projekt; Screenshot zeigt laufenden Ausbau bis 25.02.2028. Status und Sperrgrund klar anzeigen, Start nach Abschluss und tatsächlichen Ausbau prüfen, keine parallelen Projekte erfinden. P31 Training Übersicht rein informativ, Trainingsplan editierbar; team.js 206–207 trennt bereits Inhalte im Quellcode, Nutzer meldet dennoch Doppelung: realen Ablauf/Navigation/Altpfade prüfen. P32 funktionslose individuelle Layoutkonfiguration samt Zahnrädern und alten Zugängen entfernen, keine anderen Einstellungen oder Spielstände beschädigen. P33 Stärke auf Bank/Tribüne ergänzen, vorhandene Bewertungsformel nutzen. P34 Vertragsliste einheitliches responsives Raster, keine zeilenabhängigen Layoutwechsel. P35 Live-Bank nach Wechsel: Freier Platz über volle Breite kompakt, keine Buchstabenumbrüche; Wechselregeln unverändert, auch 0–5 Wechsel testen. P36 vollständige systematische Prüfung aller Routen und Untertabs auf doppelte, tote oder alte UI und fehlende Aktionen, inklusive Jugend/Scouting, Kapitänshistorie (aktueller Kapitän erscheint auch als ehemaliger: Historie prüfen, nicht blind löschen), Trainingsspaltenabstände. Bestehende Funktionen erhalten. Keine neuen großen Features in diesem Korrekturpaket. Technische Abnahme Chromium/WebKit und persönliche iPhone-Abnahme vor Live; keine Veröffentlichung ohne separate ausdrückliche Freigabe. Restumfang der ursprünglichen Roadmap bleibt offen und ist vor Live-Entscheidung transparent zu bewerten. Noch keine Programmierung beauftragt oder ausgeführt.


### Ergänzende Prüfung 3.6.2 / 3.6.3
P37 Trainingsspalten mit langen Einheiten und ausreichendem Abstand. P38 Jugendkarten kompakt und konsistent, Aktionen erhalten. P39 Kapitänshistorie bei Wiederwahl prüfen (bereits Teil P36). P40 Ergebnisse initial zuletzt abgeschlossenen Spieltag, Spielplan nächsten offenen Termin; match.js 177 und 292 bestätigen Default Index 0; manuelle Auswahl erhalten. P41 Überschrift Aktuelle Nachrichten ohne unschöne Worttrennung. P42 durchscheinende untere Navigation auf iPhone prüfen, Inhalte und Safe Area sauber trennen. P43 einheitliche Anzeigepräzision je Ansicht ohne Änderung der Berechnung. Ergänzende P36-Quellcodeprüfung: club.js Jugend/Talentsichtung mehrfach, Sponsoren Verhandlungen enthalten Verträge/Angebote, Finanzansichten überschneiden sich; match.js Live-Ticker und Spielverlauf gleiche Ereignisliste; career.js Einstellungen enthalten alte Layoutaktion; team.js Kader-Verträge vs Transfer-Vertragsverwaltung. Funktionale Doppelungen entfernen, sinnvolle Zusammenfassungen und Querverweise erhalten. Keine ungeprüfte Löschung von Funktionen. Vollständige Laufzeitprüfung weiterhin offen; keine Live-Freigabe oder Programmierung.

## KI-Übergabe – unabhängige QA v3.6.2, 23.12.2026 (aktuell)

**Status: keine Live-Freigabe, keine Spielcodeänderung, kein neuer Feature-Auftrag.** Michi hat nur die unabhängige Prüfung und Aktualisierung dieser beiden zentralen Dokumente beauftragt. Nicht automatisch programmieren, keine Veröffentlichung und keine Änderung von Kandidat, ZIP, Pages oder Live-Pfad. Nächsten Auftrag ausdrücklich abstimmen; Vorschlag reines Stabilisierungs-/Regressionspaket 3.6.3, keine großen Erweiterungen.

### Verbindliche Befundquelle
`FCM_ROADMAP_BIS_4.0.0.md`, Abschnitt „Unabhängige Qualitätsprüfung 3.6.2 – 23.12.2026 (Fortsetzung, keine Live-Freigabe)“, Commit c3735683b957305cc063e25335510ca3576aac25: vollständige priorisierte Liste P28–P54 mit Reproduktion, Dateipfad/Zeilen, Ursachen bzw. Hypothesen, Lösungsrichtung und Abnahmekriterien, P01–P43 Status, Abdeckungsmatrix und offene Prüfungen. Frühere Abschnitte/Historie bleiben gültige historische Belege, neuere Statusangaben gehen bei Widerspruch vor. B = Browser bestätigt, Q = Quellcode, N = Nutzer, H = historisch, O = offen, I = sinnvolle Überschneidung; Prio A vor Live.

- Branch dev/v3.6.2 vor Dokumentation 1634f61236b96cf4017e56a9009a89dda3676fc0; Kandidat `candidates/v3.6.2/`, Test https://rublmc.github.io/FCM-TEST/test-v3602/ (91dbaa496462a32a120851d2996999185e8cda14), Referenz `candidates/v2.3.3-release/`. Kandidaten sind Verzeichnisse, keine Branch-Refs.
- Isolierter QA 3602, SV Darenhain, fiktive Datenbank alle Länder, Desktop Chrome 1363×936. 17 Hauptbereiche und 62 Untertabs sichtbar geöffnet, nicht jede Aktion/Zustandskombination. Vollständiges erstes Spiel (08.08.2026, 2:1 für Ravelried), Wechsel, Halbzeit, Interview, Bericht, Autosave/Reload und Öffnen. Keine echten/persönlichen Spielstände benutzt. Kein neu durchgeführter realer iPhone-, WebKit-, Offline-, Migrations- oder Langzeittest. Historische Nachweise `reports/v3.6.2/ABNAHME.md` davon unterscheiden. Neue Belege sind reproduzierbare DOM-/Textbefunde plus Quellcode, keine neuen Screenshotdateien.

### Wichtigste Befunde vor Live
1. P44 (A, B/Q): Vertragsaufgabe aus Zentrale springt in zuvor gewählten Markt-Tab Personal statt Verträge. `career.js:44–46`, `app.js:113`; verbindliche Route+Tab-Ziele für Aufgaben/Querverweise.
2. P45 (A, B/Q): Suche Seite 2, Spieler Wiranas Sorungrund beobachten; Transfer-Beobachtung leer, Scouting-Merkliste enthält ihn. `club.js:31,50–80,246`, `kernel.js:22592–22602`; getrennte/geklammerte Seitennummern, Grenzwerte 0/1/40/41+.
3. P46 (A, B/Q): Sponsorenverhandlung erscheint samt Aktionen auch auf Finanzen, potenzielle Formularüberschneidung. `club.js:33–48,196–200,247–253`; ein eindeutiger Zuständigkeitsbereich, Zustand/Abbruch/Angebot und genau-einmal Buchung testen; keine falsche Buchung bisher belegt.
4. P47 (A, B/Q): Direktvorbereitung zweites Spiel – drei Klicks (Zur Begegnung → Zur Spielvorbereitung → Zur Begegnung) bis zum Live-Ansprachebildschirm. `app.js:76–89`, `kernel.js:22115–22129,16098–16158,22168`, Referenz `navigation.js:121–125`; Zustandsübergänge vereinheitlichen, kein Doppelstart.
5. P29/P40 (A, B/Q/N): Tabelle, Spielplan, Ergebnisse und Torschützen im Wettbewerbsbereich redundant; nach ST1 Default weiterhin ST1 im Spielplan. `match.js:173–188,292`, `kernel.js:22304–22322`; klare fachliche Trennung, zuletzt beendet vs nächster offener Termin, manuelle Auswahl erhalten.
6. P32 (A, B/Q/N): altes Zentrale-Layout-Zahnrad tatsächlich wirksam und persistent. `app.js`, `career.js`, `team-actions.js`, `team.js`; nach Michis Wunsch alte individuelle Layoutkonfiguration entfernen, Save-Kompatibilität/übrige Einstellungen schützen.
7. P33/P35 (A, Q/N bzw. B/Q/N): Stärke auf Aufstellungsbank/Tribüne fehlt; nach Wechsel freie Live-Bankzeile ca.86 statt 44 px, schmale 20,8-px-Spalte. `team.js:116–120`, `match.js`, `design.css`; gleiche Stärkeprojektion und kompakter freier Platz, Wechselregeln unverändert.
8. P53 (A, Q/O): Referenz `league.js:1262,1404` Vereins-/Spieldetails, Kandidat `match.js:180–182` keine entsprechenden Zelllinks. `actions.js:129–130` Platzhalter. Alte Fan-/Trainer-/Karriere-/Verwaltungswege aus 2.3.3 noch nicht vollständig zugeordnet. Funktionsmatrix je Altaktion einschließlich Alternativweg, absichtlicher Auslassung oder Regression prüfen; keine unautorisierte Neuerfindung.
9. P30 NLZ ist nicht grundsätzlich kaputt: Start 9 Mio. bei Stufe3 erfolgreich, Fertig 03.12.2026, Kosten 70k monatlich; paralleler Ausbau beabsichtigt gesperrt. Status/Sperrgrund verbessern und Abschluss praktisch testen. P31 Training im frischen Spiel keine Doppelbedienung bestätigt; manuelle Modi offen.
10. P48 Kalender Übersicht/Monat identisch, P49 Jugend/Talentsichtung mehrfach, P50 Sponsorangebote/Verhandlungen mehrfach, P51 Live-Ticker/Spielverlauf identische Liste; P52 gleichnamige Liga-Staffeln mehrdeutig; P54 Talentsichtung kann im Grenzfall still abbrechen (Code). P28/P34/P37–43 siehe Roadmap. Legitimes Lesen vs Handeln (Kader/Markt, Zentrale/Postfach, Finanzenübersicht) nicht blind entfernen. P39 Kapitän kann nach Wiederwahl legitim in Historie und aktuell stehen.
11. Performance-Risiko: Konferenz 40 Querbegegnungen, 53 Tabellenzeilen insgesamt, 885 Elemente im Hauptbereich; vollständige Tick-Renderpfade `app.js:28–38,193–208`. Noch kein nachgewiesener Performancefehler auf iPhone. Vor Optimierung messbare Baseline. P17 Grundrauschen von Michi bestätigt, schützen.

### Nächste Schritte und Übergaberegel
- A-Punkte in Roadmap bestätigen/beheben lassen, B-Punkte planen; erst danach isolierte technische Abnahme und persönliche iPhone-Abnahme. Status und Reproduktionsbelege je P-ID fortschreiben. Keine neue Version erzeugen ohne Auftrag.
- Noch offen: alle Dialogzweige, manuelles Training, Kapitänsperioden, NLZ-/Stadionfertigstellung, echte Transfers/Leihen/Verlängerungen/Sponsorabschluss/Kredit, Nationalteams, Pokal/Europa/Saisonwechsel/Langzeit, alle Altpfade 2.3.3, Live-Sonderfälle und Genau-einmal-Abrechnung, Import/Export und Migration, Speichertrennung einschließlich Offline/Worker, Grafik-/Soundpakete, tatsächliche mobile Darstellung und belastbare Performance. Keine vollständige unabhängige Funktionsparität behaupten.
- Persönliche Abnahme plus separate ausdrückliche Live-Freigabe zwingend. Keine automatische Veröffentlichung. Historische P01–P27-Befunde nicht überschreiben oder ungeprüft erneut als bestanden markieren. Die vollständige Roadmap ist maßgebliche Mängelliste; diese Übergabe dient dem schnellen, konsistenten Wiedereinstieg.


## Codex-Arbeitsauftrag 3.6.3 – vorbereitet am 23.12.2026
Michi beauftragt die Erstellung des Arbeitsauftrags für eine reine Stabilitätsversion. Auftrag im Chat erstellt, keine Programmierung durch diese Dokumentation. Ziel dev/v3.6.3, candidates/v3.6.3, Build 3603, separater TEST-Pfad /FCM-TEST/test-v3603/. Pakete A kritische Fehler P44–47; B Wettbewerbe P29/P40/P52 und Funktionsparität P53; C Doppelungen/Alt-UI P32/P31/P37/P48–51/P54/P36; D Darstellung P28/P30/P33–35/P38–39/P41–43; E messbare Performance und gezielte Bereinigung; F technische Abnahme P01–54, neue Befunde ab P55, Funktionsmatrix 2.3.3, Chromium/WebKit, Mehrjahresläufe bis mindestens 2031/32, Spielstandkopien/Migration, isolierte PWA/Offline/Worker/Pakete, Soundregression. Eindeutige Bestandsregressionen beheben, unklare oder bewusst entfernte Funktionen vor Wiedereinführung abstimmen. Design 3.0.0, Stärke, Balance, Audio und persönliche Spielstände schützen. Zwischencommits, beide zentralen Dateien laufend aktualisieren, Berichte reports/v3.6.3, versioniertes ZIP mit SHA und aktueller Übergabe, tatsächliche TEST-Auslieferung verifizieren. Persönliche iPhone-Abnahme und separate Live-Freigabe zwingend; keine automatische Folgeversion oder Live-Änderung. Empfohlen stärkstes verfügbares Codex-Programmiermodell mit hohem Denkaufwand. Programmierstart erst durch ausdrücklichen Auftrag an Codex.
