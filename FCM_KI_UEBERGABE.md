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
