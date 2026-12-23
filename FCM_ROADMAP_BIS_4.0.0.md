# FC MANAGER 27 – verbindliche KI-Übergabe und Roadmap bis 4.0.0

## Unabhängige praktische Nachprüfung 3.6.2 · 23.12.2026 – Ergänzung zum vorbereiteten Auftrag 3.6.3

**Status: keine Live-Freigabe.** Diese Nachprüfung ergänzt P01–P54; diese bleiben unverändert gültig, soweit nicht ausdrücklich anders belegt. Keine Spielcodeänderung, kein Deployment, keine neuen Features. Prüfobjekt: öffentlicher Testpfad https://rublmc.github.io/FCM-TEST/test-v3602/ und Branch dev/v3.6.2, candidates/v3.6.2. HTTP 200; alle 30 im veröffentlichten sw.js aufgeführten Dateien selbst heruntergeladen und die SHA-256-Werte erfolgreich verglichen. Git-Blob-Abgleich veröffentlichter Dateien gegen Branch: actions.js, career.js, club.js, match.js, kernel.js, sw.js stimmen exakt überein. Das ist keine neue Prüfung aller 37 historischen Archivdateien.

### Neue Befunde (Nummern fortlaufend, B = Browser, Q = Quellcode, O = offen)
P55 **B / A für transparente Finanzinformation** – Finanzplanung zeigt unvollständige Saldenlogik. In neuer fiktiver Karriere QA 3602 Neu, SV Elvarmark DE, 06.07.2026, Basis 2027: Spieltagserlöse 11.764.000 €, Sponsoren 0 €, Fixkosten 31.483.400 €, Saldo **+7.568.424 €**. Sichtbare Teilbeträge ergeben −19.719.400 €, Differenz 27.287.824 €. Ursache: candidates/v3.6.2/club.js:99–101 zeigt nur tickets/sponsors/fixed/net/cash. kernel.js:8752–8796 berechnet zusätzlich tvAndMerch, matchCosts und debtService. Berechnung ist damit nicht widerlegt; es fehlt die nachvollziehbare Darstellung. Referenz 2.3.3 finance.js:267–313 nutzt dieselben vollständigen Komponenten. Lösung: bestehende übrige Einnahmen, Spieltagskosten und Schuldendienst im kompakten Plan oder eindeutig verlinkten Detail ergänzen; keine Formeln/Balance ändern. Abnahme beide Szenarien, mit/ohne Kredit/negativem Kontostand, Zeilensumme entspricht Saldo bis auf klaren Rundungscent; Kontostandsfortschreibung stimmt, mobil lesbar. Keine fiktiven Erlöse erfinden.

P56 **B/Q / B** – Spielsteuerung in der zweiten Halbzeit beschriftet die Aktion weiter „Bis zur Pause“. QA-Testspiel SV Elvarmark – SV Quiranfels NO: nach Halbzeit 1:1, Ansprache, Start zweite Hälfte: Knopf „Bis zur Pause“; Klick führt tatsächlich bis ABPFIFF 1:1. candidates/v3.6.2/match.js:94–100 setzt statisch dieselbe Beschriftung in FIRST_HALF und SECOND_HALF; kernel.js:15997–16021 skipLiveToNextBreak läuft bis Unterbrechung bzw. Ende. Lösung: phasen-/wettbewerbsspezifisch passende Bezeichnung, z. B. „Bis zum Abpfiff“ oder „Bis zur nächsten Unterbrechung“ bei möglichen Auto-Pausen/Verlängerung; Abnahme erste/zweite Hälfte sowie K.-o.-Sonderphasen, Auto-Pause und keine übersprungene Ansprache.

P57 **B/Q / B** – Importierte Spielstandkopie und Original sind nicht unterscheidbar. Browser: JSON-Backup QA 3602 Neu exportiert und als Kopie importiert, Erfolgsmeldung; es erscheinen zwei exakt gleich beschriftete Schaltflächen „SV Elvarmark DE QA 3602 Neu · 2026/27 · 27.07.2026 Laden“, beide eigene Lösch-/Backup-Schaltflächen. Die Kopie ist vorhanden (kein Datenverlust); verwechslungsgefährdende Bedienung. candidates/v3.6.2/actions.js:9–16 zeigt nur Verein, Manager, Saison, Spieltagdatum; kernel.js:272–287 hat savedAt, 445–470 erzeugt neue Slot-ID; 345–349 Dateiname je Verein identisch (bewusstes Ersetzen laut Kommentar, nicht blind ändern). Lösung: bestehende Slot-Metadaten nutzen, eindeutige Kennzeichnung von Kopie, Speicherzeit oder stabiler Kurz-ID; aktuelle Karriere klar markieren. Abnahme Original und zwei Kopien mit gleichem Verein/Datum eindeutig identifizierbar und getrennt ladbar/exportierbar; keine versehentliche Überschreibung/Löschung, alte Sicherungen weiter kompatibel. Dateinamenskonvention nur nach Nutzerentscheidung ändern.

P58 **B/Q / B** – Soundpaket meldet ausgeschlossene Zuordnungen nicht. Eigenes zulässiges Test-ZIP mit synthetischen Sinustönen: Manifest schemaVersion 1, packageType sound, 7 Einträge, 242 (5s, 220 Hz), kickoff/halftime/goal/motivate/praise (3s, 440 Hz) sowie ein bewusst ausgeschlossener synthetischer Eintrag mit Dateiname Oma.mp3 (kein Originalmaterial). UI meldete ausschließlich „QA synthetic tones installiert.“ und Name/Version, keinerlei Warnung. candidates/v3.6.2/kernel.js:3972–3986 gibt warnings zurück; isSupportedPackageSound :3236–3244 sperrt die bekannte Ausschlussliste. actions.js:23–30,55–60 zeigt warnings nicht. Referenz 2.3.3 packages.js:432–447 zeigte Anzahl und Detailwarnungen. Abnahme: wieder klare Übersicht aktiver/nicht benutzter Zuordnungen und Gründe; korrektes Paket bleibt nutzbar, Warnung nicht als kompletter Importfehler ausgeben; ausgeschlossene Dateien nie spielen. Originaldatei oder private Sounds nicht veröffentlichen; tatsächliche Routing-Ausschlussprüfung zur Laufzeit noch offen.

P59 **B/Q / A für Sound-Funktionsparität (Nutzerentscheidung zur Bedienung)** – Referenz 2.3.3 settings.js:168–189,293ff. enthielt Soundstatus, Auswahl „Stadion-Grundsound“ (automatisch 242 bevorzugen oder installierte Alternative) und „Schleifen-Crossfade“ (Paketangabe / 220 / 400 ms). Aktuelle Einstellungen in candidates/v3.6.2/career.js:61–66 und im Browser zeigen nur Hauptschalter, Kategorien und Lautstärke. Kernel :3320–3340,3402–3405 liest weiterhin stadiumSound242 und stadiumCrossfade. Die Bedienmöglichkeiten fehlen in der aktuellen Ansicht. Kein Beleg, dass Audio deshalb generell fehlschlägt. Lösung: klären, ob diese alten Bedienelemente absichtlich entfernt wurden; bei gewünschter Parität in fachlich zuständigen Soundeinstellungen vorhandene Optionen wieder zugänglich machen, 242-Standard und funktionierenden Crossfade schützen. Abnahme mit mindestens zwei neutralen Ambienteclips und Override, Rückkehr zur Automatik, Paketentfernung, Reload; keine neue TTS-Station. Kein eigenmächtiges neues Feature oder Wiedereinführen bewusst entfernter Einstellungen.

P60 **Q/O / A zur gezielten Regression** – Live-Warnungsdetails nicht gerendert. kernel.js:16449–16459,17319,17377 erzeugt ein inAppAlert-Objekt bei kritischen Ereignissen, :22206 projiziert title/text und :22232 kennt Aktion alert. match.js:94–116 zeigt nur pauseInfo und Ereignisliste, aber keine live.alert-Detailanzeige bzw. Schaltfläche. Quellcodebefund, konkrete rote Karte/Verletzung nicht neu ausgelöst; nicht als blockierter Spielablauf behaupten. Abnahme: bei reproduzierbarer Verletzung bzw. Platzverweis mit Auto-Pause alle bestehenden Informationen und nötigen Aktionen sichtbar, eindeutig bestätigen oder Aufstellung ändern, dann fortsetzen; kein zusätzlicher Eingriff ins Ereignismodell. Falls Ticker plus Pauseinfo alle Infos gleichwertig abdecken, beabsichtigte Abweichung dokumentieren. Mit P53 Funktionsmatrix prüfen.

### Neu tatsächlich praktisch erprobt, nicht historische Abnahme
- Öffentliche Chrome-Testseite, 1363 × 936 CSS-Pixel, QA-Karriere SV Elvarmark DE angelegt (alle Länder, eigener Slot; ursprünglicher QA-Slot blieb vorhanden). Kredit 2,2 Mio. € / 1 Jahr: Konto 38.163.600 → 40.363.600 €, 12 Raten à 188.336 €, frühzeitige Tilgung 38.141.600 €, 22.000 € als Zinsaufwand gebucht, Kreditformular wieder verfügbar. Kein Doppelbetrag in diesem Szenario. Monatliche Rate über Monatswechsel nicht erneut geprüft.
- Kalender automatische Vorbereitung tatsächlich ausgeführt, Camp und Freundschaftsspiel erzeugt, Vorbereitung mehrfach fortgesetzt. Testspiel SV Elvarmark DE – SV Quiranfels NO (Berichtsdatum 01.08.2026): Voransprache „Motivieren“ einmal gewählt, alle fünf Wahlbuttons danach gesperrt; Anpfiff, normaler Lauf, Sprung zur Halbzeit, 1:1, Ereignisse und Tore sichtbar. Bei „Loben“ mit importiertem synthetischen Sound: zweite Hälfte und alle fünf Ansprachebuttons zunächst deaktiviert, „Wiedergabe beenden“ sichtbar; nach kurzer Zeit Start wieder aktiviert, Ansprachebuttons weiter gesperrt. Kein weiterer Bonus per erneutem Klick möglich. Zweite Hälfte gestartet und bis Abpfiff 1:1, Ergebnis übernommen, Spielanalyse mit Torschützen und Statistik, nach Reload und explizitem Laden weiterhin vorhanden. Das belegt Ablauf und Audio-Wartezustand, nicht tatsächliche akustische Qualität, exakte Clipdauer oder Crossfade.
- Soundpaket erfolgreich importiert; Hauptschalter und Kategorien sichtbar. Stadionatmosphäre und Spielereignisse ausgeschaltet, Reload, beide Einstellungen weiterhin aus; wieder eingeschaltet. Offline-Dialog meldet „Offline-Cache aktiv“. Kein echter Netzabbruch in dieser Sitzung. Synthetische Testtöne nur lokal/Cloudbrowser, nicht veröffentlicht. Keine Messung des hörbaren 242-Loops, Crossfade-Naht, Ereignisclip-Wahl oder Audiounterbrechung; das Vorspulen mutet Ereignisse bewusst (kernel.js:16013–16020), deshalb kein Routing-Nachweis durch Sprung.
- JSON-Export tatsächlich heruntergeladen und wieder als Kopie importiert; neue Slotzeile sichtbar und separat geladen. Kredit-/Vorbereitungszustand und Teamwerte in Kopie plausibel, 23 Spieler. Kein vollständiger struktureller Vorher-Nachher-Vergleich jedes Save-Feldes; kein Vorgängerimport. Reload verlangt bewusst explizites Laden, beobachtet, kein Datenverlust behauptet.
- Erneut 55 Unteransichten in zwölf Modulen aufgerufen: Kader 3, Taktik 4, Training 4, Jugend/Scouting 4, Markt 6, Büro 6, Wettbewerbe 5, Statistik 7, Sponsoren 3, Stadion 4, Finanzen 5, Kalender 4 (Summe 55). Jede zeigte erwarteten Routentitel und nichtleeren Inhalt; kein globaler horizontaler Seitenoverflow in dieser Desktopmessung. Andere Hauptseiten (Start, Zentrale, Einstellungen, Live-Ticker, Spielauswertung) im obigen Ablauf benutzt. Das bedeutet **nicht** jede Aktion oder jeden internen Tabellenumbruch bestanden. Wieder bestätigt: P48 Kalender Übersicht/Monat 235 DOM-Elemente und gleicher Anfangstext; P49 Jugend/Talente gleiche Spielerliste; P50 Sponsoren Angebote/Verhandlungen erneut sichtbar. Kein neuer Doppelbefund dafür nummeriert. Performance: Spielersuche 1835, Vereinsrekorde 1516, Nationalteams 1198, Trainingswerte 913 DOM-Elemente; nur Strukturindikator, keine Framerate-/Heap-Messung, kein Performancefehler daraus abgeleitet. Benutzeroberfläche bei 1363px, kein neues iPhone-Breitenraster.
- Lokale Browserautomation vorbereitet, aber Chromium ausführbare Datei (/usr/lib/chromium/chromium) fehlt, kein installierter Playwright-Browser. Deshalb Cloud-Chrome für echte Interaktionen benutzt, dessen API keine Viewport- oder Offline-Umschaltung bzw. Audioinstrumentierung bereitstellt. Keine mehrbreitige, WebKit-, physische iPhone-, PWA-Neustart-, Speicherprofil- oder Originalsound-Abnahme behaupten. Keine neue Gesamtprüfung aller seltenen Nationalteam-, Transfer-, Leih-, Vertrags-, Sponsor-, Ausbau-, Saisonende-, K.-o.- und Offline-Sonderfälle. Vorherige Tests P01–54 gelten nur in ihren dokumentierten Grenzen.

### Ergänzung des vorbereiteten Codex-Auftrags 3.6.3 (kein Programmierstart)
Zusätzlich P55–P60 aufnehmen: P55 transparente Finanzprojektion ohne Kernänderung; P56 eindeutige Live-Beschriftung; P57 unterscheidbare Slots; P58 vorhandene Importwarnungen sichtbar; P59 Soundparität mit Michi abstimmen; P60 rote Karten/Verletzungen gezielt reproduzieren und vorhandene UI-Funktion erhalten. P01–P54 und ursprüngliche Priorisierung unverändert. Alle P55–60 vor Live entscheiden und regressionsprüfen; A zuerst. Ergänzende Audio-Abnahme: neutrale Dateien mit bekanntem Signal und deutlich verschiedenen Ereignissen, 242 mit >2 Schleifen, Audiopuffer-Start/LoopStart/LoopEnd und samplegenaue Blendung sowie Medien-Fallback >4 MB/Decodefehler, Lautstärke, Mute, Ereignisse bei normalem Spieltempo, Startvariation, Ausschlussliste, Halbzeit-Sperre/Abbruch, Resume nach Tabwechsel und Offline. Messung nicht durch stilles UI-Bestehen ersetzen. Echtes iPhone/privater Originalsound ausschließlich durch Michi. Neue Browser-Matrix 320/375/390/430/480 und Desktop; echte Dialogaktionen, Scrollen, Tastatur/Fokus, lange Namen, Wortumbrüche, Überlappungen, Abschluss und genau-einmal-Persistenz. Alle noch offenen Punkte des vorherigen QA-Berichts und dieser Nachprüfung mit explizitem Teststatus; keine Live-Freigabe, bevor Michi persönlich abgenommen hat. Keine Spielcodeänderung, kein Deployment, keine neuen Features durch diesen Bericht.


## Maßgebliche Klarstellung zum vorbereiteten Auftrag 3.6.3 – erneuter Abgleich 23.12.2026
Diese Klarstellung hat Vorrang vor widersprechenden historischen Abschnitten. Aktueller Kandidat 3.6.2, persönliche Prüfung mit weiteren Befunden, keine Live-Freigabe. 3.6.3 vorbereitet, Programmierung erst nach ausdrücklichem Auftrag. Individuelle Layoutanordnung entfernen (P32), eigenen Formationseditor und sonstige Einstellungen erhalten. Dauerhafte KI-Übergabe ohne Frist. P28–P54 bearbeiten, P01–P27 gezielt regressionsprüfen. Priorität A zuerst; ungelöste A-Punkte blockieren technische Abnahme und Live-Empfehlung. Pokale ohne Tabelle behalten Torschützenliste unter passenden Paarungen; keine Informationsverluste. Rückennummern, dynamische Positionsstärke, Statistikbalken, Noten, Fitness, zehn Bankplätze und klassische Torschützenstatistik schützen. Nationalteam vollständig einschließlich Doppelrolle, Rücktritt, Vertragsende, Historie und Vereinsrückkehr prüfen. Startsoundvariation, Ereignisrouting, Halbzeitpause und Ausschlussliste aus Produktregeln erhalten. Import eigener Spieler/Vereine prüfen. Stadionkapazität, Dach, VIP, Stehplätze, Baustelle, Drehung und Inaktivität außerhalb des Dialogs schützen. Vor/nach Migration fachliche Daten vergleichen. Tastatur/Fokus/zugängliche Namen prüfen. Je Fehler Reproduktion, Korrektur, gleicher Regressionstest; sichtbare Schaltflächen tatsächlich ausführen, visuelle Prüfung von Umbrüchen/Abständen/Überdeckung, Mehrfachklick, schnelle Reiterwechsel, Abbruch, Reload und genau-einmal-Persistenz. Keine Korrektur durch bloßes Ausblenden benötigter Informationen. Abschließender gemeinsamer Regressionstest aller Pakete. Keine echte iPhone-/Originalsound-Abnahme durch Cloudtests behaupten. Historische Nachweise von neuen Tests trennen. Keine Spielcodeänderung oder Veröffentlichung durch diese Klarstellung.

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

#### Auftrag und Ausgangsstand · nach 4e004b5

Michi hat die Umsetzung autorisiert. Der Remote-Stand enthält seit 00368f9 ausschließlich Dokumentation. Alter Kandidat und Archiv bleiben verfügbar.

Nächster Schritt Paket A mit Taktikreitern prüfen.

#### A · P21 Taktik · nach 4e004b5

team.js trennt die vier Reiter und öffnet Rollen über die volle Breite. Spielphilosophie verwendet applyTacticalPhilosophy und bleibt erhalten. Die echte gespeicherte Vorlage war im Live-Menü erneut sichtbar und wurde nur dort aus der Oberfläche genommen. Stärkedarstellung bleibt auf dem Feld bis zwei Stellen, Kaderwerte bleiben im bisherigen Format. Chromium prüfte Reiterwechsel, Einstellungen und Positionsstärke. Bildvergleich in reports/v3.6.2/screens.

Nächster Schritt P22–P25 auf vorhandene Markt- und Vertragsprojektionen anwenden.

#### B · P22–P25 Spielertabellen · nach 6ed62da

club.js, club-bridge.js, ui.js und design.css verwenden vorhandene flexible Tabellen mit Wappen und vollständigen zugänglichen Vereinsnamen. Vertragsrestlaufzeit samt Datum und Alarmstufe wiederverwendet. Leihgeber und Leihnehmer aus tatsächlicher Leihbeziehung. Chromium und WebKit prüften freien Spieler, beide Leihrichtungen und Verleihaktionen. Vorher und Nachher in screens.

Nächster Schritt Sponsorenkacheln und Verlängerung prüfen.

#### C · P26 Sponsoren · nach 940e3a1

Sponsor-Kacheln bis 600 CSS-Pixel untereinander. Verlängern und Stadionnamensrechte bleiben als ganze Wörter lesbar. Browserprüfung bei 320 Pixeln öffnete in beiden Engines die reguläre Verlängerungsverhandlung für Stadionnamensrechte. Vergleichsbilder abgelegt. Vertragsmechanik unverändert.

Nächster Schritt Externe Vereins-IDs im vorhandenen Grafikpaket und allen betroffenen Projektionen durchgängig auflösen.

#### D · P27 Wappen und Flaggen · nach 7d49f9f

Ursache ist die Beschränkung der Projektion auf GameState.clubs. Externe IDs werden nun offline über dieselben Grafikpakete aufgelöst. Celtic-Aliase sind an Identität und Eindeutigkeit gebunden. Wappen in Match-, Markt-, Tabellen- und Archivprojektionen angebunden. Chromium und WebKit bestanden mit neutralen Paketgrafiken für Celtic und Bodø sowie mit Fallback und vier britischen Flaggen. Originalwappen im geprüften Bestand fehlen, siehe WAPPEN.md.

Nächster Schritt Gezielte Regression, Breitenmatrix, Speichertrennung und ZIP prüfen.

#### E · Technische Abnahme · nach df91658

P21–P27 in Chromium und WebKit mit fünf mobilen Breiten und PC geprüft. Reiter, Rollenwert, echte Leihe und Sponsorverlängerung, Paketwappen und Fallbacks bestanden. Live, Positionen, Wettbewerbe, Stadion, Training, Postfach und Nationalpfad gezielt regressionsgeprüft. Audioroutinen bytegleich, 242 mit neutraler MP3 technisch geprüft. Getrennte Datenbanken, Offline-Grafik, Worker-Update und JSON-Kopie 3.6.1 bestanden. Berichte und Screenshots unter reports/v3.6.2.

Nächster Schritt Versionsstand samt vollständiger Übergabe und Roadmap sichern, entpackt prüfen und ausschließlich als FCM-TEST-Preview bereitstellen.

#### 3.6.2 TEST · öffentliche Prüfung bestanden · nach 91dbaa4

Ausgelieferter Kandidat 91dbaa496462a32a120851d2996999185e8cda14, FCM-TEST Pages Workflow 7aae955, Lauf 51166886155. Testlink https://rublmc.github.io/FCM-TEST/test-v3602/. HTTP 200 und 37 Dateien bytegleich. 3.6.1 weiterhin verfügbar und 35 Dateien bytegleich. Installierbarkeit in regulärem Chromium-Profil ohne Fehler, Offline-Wiederaufnahme der öffentlichen PWA in Chromium und WebKit, eigener Scope sowie Karriere- und Paketdatenbanken bestätigt. ZIP c312768972c38235e03713d3a2f406684ce4d27ca0a78f45ac5d4a863375d6ce, 37 Dateien und Offline-Start nach Wiederherstellung geprüft. Vollständige KI-Übergabe und Roadmap im versionierten Quellstand und seinem ZIP. Nachweise, Wappenlücken und Vorher-Nachher-Bilder unter reports/v3.6.2. Live-Zugriffe und Veröffentlichungsfreigabe waren nicht Teil des Deployments.

Nächster Schritt Persönliche Abnahme durch Michi abwarten. Die ursprünglichen offenen Funktionsbereiche der Roadmap bleiben einer späteren gemeinsamen Entscheidung vorbehalten.


## Persönlicher Test 3.6.2 – 23.12.2026 / geplante 3.6.3
Keine Live-Freigabe. Screenshots IMG_5550–5557: P28 Zentrale nächstes Spiel nur Wappen; Celtic-Wappen persönlich sichtbar. P29 Wettbewerbe/Tabelle/Spielplan/Ergebnisse/Nationalteams entflechten; match.js 180–188 bestätigt doppelte Tabellen, Fixtures und Torschützen; bevorstehende Spiele vs abgeschlossene Ergebnisse trennen, eigene Wettbewerbe im Wettbewerbe-Tab, alle Tabellen/Torschützen im Tabelle-Tab, Pokale ohne Tabelle sinnvoll behandeln. P30 NLZ-Ausbau prüfen: club.js 168–169 zeigt Ausbauaktion nur ohne laufendes Projekt; Screenshot zeigt laufenden Ausbau bis 25.02.2028. Status und Sperrgrund klar anzeigen, Start nach Abschluss und tatsächlichen Ausbau prüfen, keine parallelen Projekte erfinden. P31 Training Übersicht rein informativ, Trainingsplan editierbar; team.js 206–207 trennt bereits Inhalte im Quellcode, Nutzer meldet dennoch Doppelung: realen Ablauf/Navigation/Altpfade prüfen. P32 funktionslose individuelle Layoutkonfiguration samt Zahnrädern und alten Zugängen entfernen, keine anderen Einstellungen oder Spielstände beschädigen. P33 Stärke auf Bank/Tribüne ergänzen, vorhandene Bewertungsformel nutzen. P34 Vertragsliste einheitliches responsives Raster, keine zeilenabhängigen Layoutwechsel. P35 Live-Bank nach Wechsel: Freier Platz über volle Breite kompakt, keine Buchstabenumbrüche; Wechselregeln unverändert, auch 0–5 Wechsel testen. P36 vollständige systematische Prüfung aller Routen und Untertabs auf doppelte, tote oder alte UI und fehlende Aktionen, inklusive Jugend/Scouting, Kapitänshistorie (aktueller Kapitän erscheint auch als ehemaliger: Historie prüfen, nicht blind löschen), Trainingsspaltenabstände. Bestehende Funktionen erhalten. Keine neuen großen Features in diesem Korrekturpaket. Technische Abnahme Chromium/WebKit und persönliche iPhone-Abnahme vor Live; keine Veröffentlichung ohne separate ausdrückliche Freigabe. Restumfang der ursprünglichen Roadmap bleibt offen und ist vor Live-Entscheidung transparent zu bewerten. Noch keine Programmierung beauftragt oder ausgeführt.


### Ergänzende Prüfung 3.6.2 / 3.6.3
P37 Trainingsspalten mit langen Einheiten und ausreichendem Abstand. P38 Jugendkarten kompakt und konsistent, Aktionen erhalten. P39 Kapitänshistorie bei Wiederwahl prüfen (bereits Teil P36). P40 Ergebnisse initial zuletzt abgeschlossenen Spieltag, Spielplan nächsten offenen Termin; match.js 177 und 292 bestätigen Default Index 0; manuelle Auswahl erhalten. P41 Überschrift Aktuelle Nachrichten ohne unschöne Worttrennung. P42 durchscheinende untere Navigation auf iPhone prüfen, Inhalte und Safe Area sauber trennen. P43 einheitliche Anzeigepräzision je Ansicht ohne Änderung der Berechnung. Ergänzende P36-Quellcodeprüfung: club.js Jugend/Talentsichtung mehrfach, Sponsoren Verhandlungen enthalten Verträge/Angebote, Finanzansichten überschneiden sich; match.js Live-Ticker und Spielverlauf gleiche Ereignisliste; career.js Einstellungen enthalten alte Layoutaktion; team.js Kader-Verträge vs Transfer-Vertragsverwaltung. Funktionale Doppelungen entfernen, sinnvolle Zusammenfassungen und Querverweise erhalten. Keine ungeprüfte Löschung von Funktionen. Vollständige Laufzeitprüfung weiterhin offen; keine Live-Freigabe oder Programmierung.

## Unabhängige Qualitätsprüfung 3.6.2 – 23.12.2026 (Fortsetzung, keine Live-Freigabe)

### Prüfstand und Beleggrenzen
- Repository rublmc/FCM-TEST, Branch dev/v3.6.2, Prüfstand des Branchs vor dieser Dokumentation: 1634f61236b96cf4017e56a9009a89dda3676fc0; Kandidat im Verzeichnis `candidates/v3.6.2/`, öffentlich ausgelieferter Stand 91dbaa496462a32a120851d2996999185e8cda14, Test-URL https://rublmc.github.io/FCM-TEST/test-v3602/. Vergleichsquelle `candidates/v2.3.3-release/`. Verzeichnis ist kein Git-Ref. Dateipfade unten relativ zum jeweiligen Kandidatenverzeichnis; Zeilen beziehen sich auf den geprüften Stand. Keine Codeänderungen, Veröffentlichung oder neue Features beauftragt.
- Unabhängiger Desktop-Chrome-Browsertest 1363 × 936 CSS-Pixel, fiktive Datenbank, sämtliche Länder ausgewählt, isolierter Testspielstand QA 3602, SV Darenhain. Keine produktiven/persönlichen Spielstände verändert. Belege: beobachtete Texte, DOM-Messungen, beschriebene reproduzierbare Klickfolgen und statischer Quellcode, keine neu abgelegten Screenshotdateien. Frühere Codex-Abnahme und Nutzerbilder bleiben getrennte Belege. `reports/v3.6.2/ABNAHME.md` berichtet historische Chromium/WebKit-, Breiten-, Offline/PWA-, Datenbank-/ZIP-Prüfungen; ZIP-Hash und bytegleiche Veröffentlichung wurden diesmal nicht selbst nachgemessen.
- Status: **B** = im Browser bestätigt, **Q** = im Quellcode bestätigt (nicht zwingend zur Laufzeit), **N** = Nutzerbefund, **H** = historischer Abnahmebeleg, **O** = offen/Vermutung, **I** = beabsichtigte sinnvolle Überschneidung. Priorität **A** = vor Live korrigieren bzw. verbindlich entscheiden/prüfen, **B** = wichtig für stabile Bedienung, **C** = nachrangig; neue Nummern P44–P54 ergänzen P01–P43, keine Umnummerierung. Keine bestätigten Datenverluste oder vollständig blockierten Spielabläufe; fehlende Reproduktion ist keine Entwarnung.

### Priorisierte Befunde und Abnahmekriterien

| ID / Prio / Status | Beleg / Ursache / Pfad | Lösung und messbare Abnahme |
|---|---|---|
| P44 A B/Q – Aufgaben führen zum falschen Untertab | Transfermarkt zuletzt Personal öffnen, Zentrale öffnen, „6 Verträge laufen zum Saisonende aus“ antippen: wieder Personal statt Verträge. `career.js:44–46`, `app.js:113` gehen nur zur Route, gewählter Tab bleibt gespeichert. NLZ-Personalverwaltung und weitere Links gleiches Risiko (`club.js:169`); `actions.js:97` hat bereits explizite Tabnavigation. | Für jede Aufgabe/Nachricht/Querverlinkung eindeutiges Route+Tab-Ziel verwenden. Vertrag, Scouting, Personal, Postfach, NLZ jeweils aus absichtlich falsch vorgewähltem Tab testen; direkt Ziel und richtige Aktion erreichen, Rücknavigation und normale Tab-Erinnerung erhalten. |
| P45 A B/Q – Merkliste versteckt Spieler | Transfermarkt Suche Seite 2 von 56, Wiranas Sorungrund geöffnet, „Auf Merkliste setzen“; Dialog zeigt danach „Von Merkliste entfernen“, Beobachtung zeigt trotzdem „Keine passenden Spieler“. Jugend & Scouting → Scouting-Merkliste zeigt denselben Spieler. Gemeinsames state.page in `club.js:31,50–80,246`; `kernel.js:22592–22602` schneidet Merkliste mit Seite 2 ab, Pager bei <=40 Treffern ausgeblendet. | Getrennte Seitennummern pro Liste oder gezielt zurücksetzen und immer gültigen Seitenindex begrenzen; bei Filter/Sortierung/Hinzufügen/Entfernen ebenso. 0/1/40/41+ Einträge, Suche ab Seite 2, Rückkehr, Persistenz und Entfernung testen. Kein gespeicherter Spieler darf unsichtbar werden. |
| P46 A B/Q – Verhandlungsformular auf fachfremden Seiten | Sponsoren → Angebote → Apex Financial Group → Verhandeln, danach Finanzen: identisches aktives Sponsorenformular inkl. Angebot abgeben/Abbrechen über Finanzansicht; dort zwei verschiedene Laufzeit-Auswahlen. `club.js:33–48,196–200` rendert negotiation() global vor jeder Clubansicht; `:247–253` weiterer Dialogpfad (gleichzeitige Doppelinstanz nicht praktisch nachgewiesen). | Eine fachlich zuständige Formularinstanz; außerhalb höchstens klarer Status/Link, Entwurf erhalten, eindeutig Abbrechen/Fortsetzen. Sponsor/Spieler/Personal/Kredit zwischen Tabs wechseln, nur zuständiges Formular bedienbar, kein versehentliches oder doppeltes Angebot/Abbuchen. |
| P47 A B/Q – Spielvorbereitungs-Übergang inkonsistent | Am zweiten Spiel (15.08.2026) direkte Vorbereitung mit „Zur Begegnung“: erster Klick bleibt in Vorbereitung, Text „Zur Spielvorbereitung“; zweiter Klick bleibt dort, Text wieder „Zur Begegnung“; dritter Klick erreicht Mannschaftsansprache im Livespiel. Erstes Spiel zuvor über zentrale Fortsetzen-Aktion erfolgreich. `app.js:76–89` Hashroute und `kernel.js:22115–22129,16098–16158,22168` unterscheiden interne UI-/Wochen-/Prep-Zustände; genauer auslösender Zustandsübergang durch Regressionstest verifizieren. Referenz `navigation.js:121–125` setzt Prep-Kontext beim Direktaufruf. | Eindeutiger Zustand für Wochenfortschritt/Vorbereitung/Match; jeder beschriftete Klick sichtbarer Übergang oder verständliche Sperre. Test Zentrale, Direktmenü, Co-Trainer-Modus, Vor jedem Spiel/Bei Bedarf, Rückkehr, Reload; kein Hängen, kein doppelter Spielstart oder übersprungene Ansprache. |
| P29 A B/Q/N – Wettbewerbe mehrfach | `match.js:173–188`: in Wettbewerbe/Tabelle/Spielplan/Ergebnisse gleiche Tabelle, Paarungen und Torschützen. Nach absolviertem ST1 in Spielplan und Ergebnisse dieselben Resultate; Nationalteams `kernel.js:22304–22322` mischt offene/abgeschlossene Partien. Referenz `league.js:1238ff.` klarere Trennung. | Wettbewerbe = eigene Teilnahme/Übersicht, Tabelle = Rangliste/Torschützen, Spielplan = bevorstehend, Ergebnisse = abgeschlossen; Ergebniszusammenfassung an sinnvoller Stelle erhalten, Detail einmal. Liga, Pokal, Gruppenphase, Nationalteam, spielfreie Tage testen; kein Verlust relevanter Infos. |
| P40 A B/Q/N – Spieltag initial falsch | Nach ST1 und Datum 15.08.2026 weiterhin ST1 Standard im Spielplan; `match.js:177,292` Default 0. | Ergebnisse den letzten abgeschlossenen, Spielplan den nächsten offenen Termin initial auswählen. Vor Saisonbeginn, nach ST1, bei Nachholspiel/Spieltagwechsel und Saisonende korrekt; bewusst gewählten Spieltag nicht überschreiben. |
| P32 A B/Q/N – alte Layoutkonfiguration weiterhin wirksam | Zentrale-Zahnrad, Tabellenreihenfolge vertauscht, nach Reload weiter vertauscht. Also nicht durchgehend funktionslos! `app.js:58,95–101,156–169,221–225`; `career.js:54,97`; `team-actions.js:17–55`; `team.js:34–40`. | Auf Nutzerwunsch individuelle Layoutsortierung, Zahnräder und alte Handler konsistent entfernen; sichere Standardordnung, alte Save-Felder ignorieren/kompatibel lesen statt Saves löschen. Normale Einstellungen/Dichte getrennt bewerten. Alte und neue Spielstände testen, kein Layoutdialog mehr erreichbar, Sound und übrige Optionen unverändert. |
| P35 A B/Q/N – freie Wechselbank-Zeile | Livetest 08.08.2026, Sorunbach für Pavelau bei 1', Wechselzähler 1/5; „Freier Platz“ nach Wechsel 85,56 px hoch statt ca.44 px, schmale 20,8-px-Spalte. `match.js` Bank-/Zeilenrenderer, `design.css` Grid. | Freien Slot über gesamte Zeile oder semantisch passenden Platz rendern. 0–5 Wechsel, leere/volle Bank, lange Namen, 320/375/430/1366 px; kompakte lesbare Zeile, richtige Wechselregeln und Zähler. |
| P33 A Q/N – Stärke Bank/Tribüne fehlt | `team.js:116–120` Aufstellung Bank/Tribüne ohne Stärke; Live-Bank hat Stärke. | Vorhandene Stärkeprojektion und einheitliches Format übernehmen, keine neue Formel. Bei Spielerwechsel zwischen Feld/Bank/Tribüne richtige Stärke und Position, mobile Spalte lesbar. |
| P34 B Q/N – wechselnde Vertragsumbrüche | Nutzerbilder; flexible Zeilen in `design.css:395–402` sowie Vertragsdarstellung `club.js`. Schmale Breiten nicht erneut unabhängig getestet. | Konsistentes responsives Raster mit stabiler Zuordnung von Spieler, Restlaufzeit und Aktion; lange Namen, ein-/mehrjährige Verträge, 320–430 px und Desktop; keine ungewollte Wortzerlegung. |
| P30 B B/Q/N – NLZ Ausbau nicht verständlich | QA: „Ausbau prüfen“ bei Stufe 3 funktioniert, Start 9 Mio., Fertigstellung 03.12.2026, 70.000 monatlich, Stufe bis Abschluss unverändert; Knopf während Bau weg. Nutzerbild ebenfalls laufender Bau (25.02.2028). `club.js:161–172`, `kernel.js:20068–20101`. „Nächster Ausbau 9 Mio.“ während laufenden Baus missverständlich. | Laufendes Projekt, Termin, Kosten, Sperrgrund klar zeigen; kein zweites Projekt erlauben. Bis Fertigstellung spielen: Stufe steigt einmal, korrekte Buchung, nächster zulässiger Ausbau und Obergrenze; fehlendes Budget sinnvoll erklären. Abschluss noch nicht praktisch geprüft. |
| P28 B B/Q/N – Nächstes Spiel | In Zentrale Namen unter Wappen vorhanden; `career.js:17–24`. | Vereine visuell nur als Wappen, Ergebnis/Datum/Wettbewerb erhalten. Namen als Alternativtext bzw. sinnvoller Fallback bei fehlendem oder neutralem Wappen; Celtic/Bodø, ohne Grafikpaket, schmaler Bildschirm. |
| P48 B B/Q – Kalender doppelt (P36) | Übersicht und Monat lieferten exakt denselben beobachteten Text (838 Zeichen); `match.js:219–237`. | Eine maßgebliche Monatsansicht; Übersicht nur eigenständige Zusammenfassung/kommende Termine oder redundanten Tab entfallen lassen, ohne Kalenderfunktionen zu entfernen. Auswahl, Monatswechsel, Termindetails und sonstige Kalenderreiter erhalten. |
| P49 B B/Q – Jugend/Scouting doppelt (P36) | Jugendspielerliste und Talentsichtung in bis zu drei Untertabs; `club.js:161–172`. | Jugendübersicht = Bestandszusammenfassung; Jugendkader = Spieler/Aktionen; Scouting = Suche/Beobachtung/Talentsichtung. Jede Aktion einmal auffindbar, Aufstieg/Sichtung und Bestand unverändert. |
| P50 B B/Q – Sponsoren doppelt (P36) | Angebote in Angebote und Verhandlungen; Verhandlungen wiederholt auch Verträge; `club.js:123–135`. | Angebote ausschließlich geeigneter Einstieg, Verträge bestehender Bestand/Verlängern, Verhandlungen aktive Vorgänge; aussagekräftige Übersicht darf bleiben. Angebot, Gegenangebot, Ablauf/Verlängerung je einmal aufrufbar. Mit P46 zusammen lösen. |
| P51 B B/Q – Live-Ticker und Spielverlauf gleich (P36) | Nach Wechsel identische vier Ereignisse in beiden Ansichten, `match.js:89–116`; Feld und eigene Aufstellung ebenfalls wiederholt. | Eine Ereignisquelle und eine primäre Anzeige; Live-Überblick kurz und Detailchronik sinnvoll abgegrenzt, kein Ereignisverlust. Aufstellungsduplikat nur behalten, wenn es taktischen Mehrwert bietet. |
| P52 B B/Q – Liga-Auswahl mehrdeutig | Browser: „3. Liga Spanien“ zweimal, „3. Liga Italien“ dreimal; `kernel.js:22285–22302` nutzt Namen ohne Gruppe. | Bestehende Staffel-/Gruppen-/Regionsbezeichnung oder andere eindeutige vorhandene Identität anzeigen; stabile IDs unverändert. Alle gleichnamigen Staffeln einzeln auswählen, korrekte Tabelle/Spiele. |
| P53 A Q/O – fehlende Detailaktionen gegenüber 2.3.3 | Referenz `league.js:1262,1404`: Vereinszeile führt zum Kader, abgeschlossenes Spiel zu Details (Tore/Karten/Wechsel). Kandidat `match.js:180–182` einfache Tabellen-/Resultatzellen ohne diese Links. `actions.js:129–130` enthält „Weiterführende Aktion noch nicht integriert.“; nicht jede Meldung praktisch ausgelöst. Referenz `navigation.js:32–59,99–137`, `life.js:253–368`, `settings.js:323–373` zeigen weitere direkte Altpfade (Fanveranstaltungen, Trainer-/Karriere-/Verwaltungsfunktionen); heutige Alternativwege noch nicht vollständig belegt. | 2.3.3-Funktionsmatrix je Aktion mit neuem Ziel/alternativem Weg/fehlend/absichtlich entfällt vervollständigen. Kader- und Matchdetails aus Tabelle/Resultat wieder erreichbar machen, sofern nicht bereits gleichwertig erreichbar; keine neuen Features. Für jede erreichbare Platzhalteraktion funktionalen Bestandsweg oder ausdrücklich abgestimmte Nichtverfügbarkeit; Fan-/Karrierepfade nicht pauschal als verloren deklarieren. |
| P54 B Q/O – Talentsichtung ohne Rückmeldung | `kernel.js:22655–22661` kehrt bei Budget <250k bzw. vollem Bestand still zurück; `club.js:171–172` zeigt Aktion weiter. Grenzfälle im Browser noch offen. | Sperre mit Grund oder klare Rückmeldung; Tests knapp unter/exakt am Budget, voll/frei, Doppelklick, Kosten und neue Spieler genau einmal. |
| P37–38 B N/O – Trainingsspalten/Jugendkarten | Nutzerbilder; `team.js`, `club.js`, `design.css`; Desktop nicht repräsentativ für iPhone. | Lange Trainingsnamen und Jugendkarten auf 320–430 px sowie PC prüfen; keine Überschneidung/unnötigen Leerabstände, alle Aktionen erhalten. |
| P39 B Q/N/O – Kapitänshistorie | Referenz `captain.js:119,149` speichert ID/Name/Amt bis Saison; wiedergewählter Spieler kann legitimerweise in Historie und aktuell erscheinen. | Frühere getrennte Amtsperioden erhalten, echte Doppelbuchung verhindern. A→B→A, erneute gleiche Wahl, Reload/Saisonwechsel prüfen. |
| P41 C Q/N – Überschrift Nachrichten | `design.css:13,63` aggressive Worttrennung/anywhere. | „Aktuelle Nachrichten“ sauber an Wortgrenze umbrechen, bei 320/375px ohne Overflow. |
| P42 B Q/N/O – Dock durchscheinend | `design.css:55` Hintergrund #02101bee; keine physische iPhone-Nachprüfung. | Ruhiger blickdichter Dockhintergrund, Bottom-Padding und Safe Area, kein verdeckter letzter Button; iPhone PWA Hoch-/Querformat mit Scrollen. |
| P43 C B/Q/N – Stärkedarstellung | Auf dem Feld unterschiedliche Genauigkeit, in QA z.B. 7.7 vs 6.97 (Dezimale Punkt trotz Deutsch); `team.js`, `match.js:24,28`, `club.js` num. | Anzeigepräzision pro fachlich vergleichbarer Ansicht und deutsche Dezimaldarstellung vereinheitlichen; Berechnung/Sortierung unverändert, Vorher-Nachher Werte prüfen. |
| P31 B B/Q/O – Training | Übersicht zeigt kommende Einheiten informativ, Trainingsplan eigene Co-Trainer-Einstellung; im frischen Spiel keine identische Bedienung reproduziert. `team.js:179–207`; manuelle Modi und Altpfade offen. | Übersicht rein informativ, Bearbeitung nur im Plan; Co-Trainer/Manuell/Umschalten, Änderungen und Reload prüfen. Kein pauschales Löschen. |

### Sinnvolle Überschneidungen und Performance (P36)
- **I:** Kader-Vertragsübersicht vs Transfermarkt-Vertragsverlängerung (Lesen vs Handeln), Zentrale-Aufgaben vs Büro-Postfach (Priorität vs vollständige Nachrichten), Finanzübersicht vs Detailkonten, Stadionübersicht vs Einnahmen. Keine Funktion entfernen, nur echte Doppelbedienung vermeiden. Stadion-Ticketpreis-Aktionen an Übersicht und Einnahmen (`club.js:103–121`) einmal primär zuständig, übrige Stelle Zusammenfassung/Link. Nachweis: Preisänderung erreicht korrekten Bestand, keine Doppelbuchung.
- **O/Q:** Live-Konferenz enthält im Browser 40 Querbegegnungen (u.a. Österreich, Belgien, Brasilien), 53 Tabellenzeilen insgesamt und 885 Elemente im Hauptbereich in beobachtetem Zustand. `app.js:28–38,193–208` rendert große Bereiche pro Tick. Risiko für mobile Framerate/Verbrauch, keine nachgewiesene Geräteverlangsamung. Desktop-Navigation nach verifiziertem Titel grob 77–172 ms pro Aktion inklusive Browsersteuerung; keine belastbare Renderbenchmark. Vor Optimierung messbare Baseline mit Voll-Datenbank, Live 90 min, schneller Simulation, langer Karriere, Speicher/Long Tasks/Interaktionslatenz auf realem Gerät; gezieltes Aktualisieren von Tick-Inhalten und nur nötige Konferenzdetails erwägen, Audio und Simulationsregeln unangetastet lassen.
- **Q/O:** Alte Layout- und generische Alt-/Fallback-Handler in `app.js:28–37,119–155`, `actions.js:112–130` inventarisieren; erreichbare vs historische Pfade trennen. Keine blinde Entfernung des Legacy-Kernels oder gespeicherter Daten; alle Bestandsfunktionen auf klare UI-Aktion abbilden. Kleine Sprachkorrektur „1 Ligen“ (`actions.js:37–40`) nachrangig.
- **O:** Postzähler und übrige Querverweise beim Wiederaufruf mit abweichenden zuletzt gewählten Tabs nach P44 testen; nicht als zusätzlich reproduzierter Fehler zählen.

### Abdeckung Hauptfunktionen und Regression P01–P43
Praktisch alle 17 Hauptbereiche geöffnet, 62 Untertabs (sichtbare Navigation und Inhalt, nicht jede Aktion):
| Bereich / Untertabs | Unabhängig praktisch geprüft | Rest / Grenzen |
|---|---|---|
| Start / Karriere / Zentrale | Dialog neue Karriere, fiktive Datenbank alle Länder, Spielstand angelegt, Reload und explizit geöffnet, Zentrale/Layout/Tasklinks | Import/Export, alte Save-Migration, vereinsspezifische Datenbanken, Grafiken/Originalsound, Fehlerfälle |
| Kader (3), Taktik (4) | Reiter sichtbar und getrennt, Feldstärke/Position, Aufstellung/Bank/Tribüne | Positionswechsel/Drag&Drop auf Touch, Standard-/Kapitänsspeicherung und Wiederwahl, alle Dialoggrenzen |
| Training (4), Jugend & Scouting (4) | Übersicht/Plan, Scouting-Merkliste, NLZ-Ausbau gestartet | Manuell/Co-Modi, Saisonabschluss NLZ, Jugendbeförderung/Sichtung und Budgetgrenzen |
| Spielvorbereitung, Livespiel (4), Spielbericht (3) | Erstes Spiel 08.08.2026 SV Ravelried 2:1 SV Darenhain (HZ 0:1), Voransprache, Wechsel 1/5 bei 1', Halbzeit, zweite Hälfte, Ende, fünf Interviewfragen, Bericht/Statistiken/Torschützen, Autosave am 15.08. und erneut geöffnet. Ergebnisübernahme mit Tool-Timeout, aber Folgezustand/Autosave beobachtet. Zweite Vorbereitung mit inkonsistentem Übergang P47. | Alle Ansprachevarianten, Wechsel 0–5, Abbruch, rote Karte/Verletzung, Verlängerung/Elfmeterschießen, Simulation/Co-Modus, Doppelinterview/-buchung, Pause/Reload mitten im Spiel, Soundgerät |
| Wettbewerbe (5), Statistik (7), Kalender (4) | Alle Tabs sichtbar; Tabellen/Spieltag/Torschützen/Terminüberschneidung, gleichnamige Staffeln | Pokal-/Europagruppen, Auf-/Abstieg, Nationalteam-Berufung/Spiel und Archiv/Details, späte Saison |
| Markt (6), Büro (6) | Suche/Seite 2, Spielerprofil/Merkliste, Personal, Aufgaben, Postfachansichten | Vollständige Transfers, Auktionen/Fristen, Verträge verlängern, beide Leiharten und Rückkehr/Kaufoption, Personalverhandlungen, alle Nachrichtentypen |
| Finanzen (5), Sponsoren (3), Stadion (4) | Ansichten, Sponsorenverhandlung geöffnet und fachfremde Darstellung P46; Stadion/Finanzseiten sichtbar | Angebotsannahme/Verlängerung, Zahlung exakt einmal, Kreditablösung, Stadionausbauabschluss, Tickets, Bilanz/Saisonwechsel |
| Einstellungen | Ansicht und Layout-Altmechanik, normaler Reload | Physisches iPhone/PWA, Offline, Dichte/Sound, Export/Import, Speicher/Worker, Accessibility/Tastatur vollständig |

P01/P02 Feldstärke/Position sichtbar; P03 sieben Ligazeilen; P04 Datum vorhanden; P05 Heute-Markierung im Code; P06/P31 im getesteten Zustand keine Trainingsdoppelbedienung; P07 Länderauswahl vollständig sichtbar; P08/P09/P12/P13/P14/P16 nur frühere technische Belege, hier keine erneute Vollabnahme; P10 Filter eigene Wettbewerbe im Code; P11 Torschützenüberschneidungen P29; P15 Postfachaktionen sichtbar, nicht alle ausgeführt; P17 Michis Grundrauschen persönlich bestätigt, Crossfades/Offline/Unterbrechung neu offen; P18–P20 vollständiger Spielablauf im QA-Spiel einmal erfolgreich, Wiederholungssperren nicht umfassend getestet; P21 getrennte Taktik-Untertabs sichtbar; P22 Wappen-/Tabellenansicht, P23 eigene Vertragsliste und P25 eigene Verleihliste statisch nachvollzogen; P24 nichtleere laufende Leihen und P26 echte Sponsorverlängerung hier nicht neu ausgeführt (historische Tests vorhanden); P27 Celtic-Wappen von Michi bestätigt, externe Zuordnung und Fallback als historische technische Abnahme, kein neues Originalpaket eingespielt. P28–P43 siehe priorisierte Liste. P36 breite Inspektion erfolgt; vollständige Aktions-, Zustands-, Geräte- und Funktionsparität ausdrücklich noch nicht abgeschlossen.

### Verbindliche nächste Abnahmeschritte vor Live
1. A-Punkte zuerst (P44/P45/P46/P47, P29/P40, P32, P33/P35, P53), belastbare Funktionsmatrix 2.3.3 → 3.6.2 und dokumentierte Entscheidung zu jeder fehlenden Altaktion. Kein Feature-Ausbau. Danach übrige B-Punkte; C nur risikoarm. Keine bestätigten Fehler mit Datenverlust, aber Datenintegrität noch nicht ausreichend getestet.
2. Technische Abnahme isoliert auf Desktop Chromium/WebKit und mobilen Breiten 320/375/390/430 CSS-Pixel plus echtes iPhone (Safari und installierte PWA), Hoch-/Querformat, Tastatur/Fokus/Screenreader, ohne und mit Grafik-/Tonpaket. Keine überdeckten Aktionen, kein horizontaler unerwarteter Overflow, keine unklaren Zustände. Jede relevante Korrektur mit konkretem Vorher-Nachher-Beleg.
3. Neuanlage, bestehende Testsave-Kopie, Export/Import/Migration von unterstützten Vorgängern, getrennte Datenbanken/Cache/Scope, Offline-Neustart und Update; Live-Pfade und persönliche Originalspielstände unangetastet. Saisonwechsel, mehrere Wettbewerbsarten, Nationalteams, negativer Budgetfall und Langzeitsimulation; bei Bau/Transfer/Vertrag/Leihe/Sponsor/Kredit/Auswechslung/Matchabrechnung genau einmal korrekte Persistenz prüfen.
4. Sound P17 schützen; Performance-Baseline und Regressionsmessung, Fehlerkonsole + Speicher, Paket-/ZIP-/Datei-Hash und veröffentlichter Kandidat erneut prüfen, falls neuer Testbuild ausdrücklich beauftragt wird. Historische Abnahme nicht automatisch als aktuelle unabhängige Zertifizierung werten.
5. Michis persönliche iPhone-Abnahme erst nach dokumentiert behobenen A-Punkten und Restentscheidung. Live-Veröffentlichung nur separat ausdrücklich freigeben. Stand jetzt: **keine Live-Empfehlung**. Diese Prüfung und Dokumentation sind kein Programmierauftrag.


## Codex-Arbeitsauftrag 3.6.3 – vorbereitet am 23.12.2026
Michi beauftragt die Erstellung des Arbeitsauftrags für eine reine Stabilitätsversion. Auftrag im Chat erstellt, keine Programmierung durch diese Dokumentation. Ziel dev/v3.6.3, candidates/v3.6.3, Build 3603, separater TEST-Pfad /FCM-TEST/test-v3603/. Pakete A kritische Fehler P44–47; B Wettbewerbe P29/P40/P52 und Funktionsparität P53; C Doppelungen/Alt-UI P32/P31/P37/P48–51/P54/P36; D Darstellung P28/P30/P33–35/P38–39/P41–43; E messbare Performance und gezielte Bereinigung; F technische Abnahme P01–54, neue Befunde ab P55, Funktionsmatrix 2.3.3, Chromium/WebKit, Mehrjahresläufe bis mindestens 2031/32, Spielstandkopien/Migration, isolierte PWA/Offline/Worker/Pakete, Soundregression. Eindeutige Bestandsregressionen beheben, unklare oder bewusst entfernte Funktionen vor Wiedereinführung abstimmen. Design 3.0.0, Stärke, Balance, Audio und persönliche Spielstände schützen. Zwischencommits, beide zentralen Dateien laufend aktualisieren, Berichte reports/v3.6.3, versioniertes ZIP mit SHA und aktueller Übergabe, tatsächliche TEST-Auslieferung verifizieren. Persönliche iPhone-Abnahme und separate Live-Freigabe zwingend; keine automatische Folgeversion oder Live-Änderung. Empfohlen stärkstes verfügbares Codex-Programmiermodell mit hohem Denkaufwand. Programmierstart erst durch ausdrücklichen Auftrag an Codex.
