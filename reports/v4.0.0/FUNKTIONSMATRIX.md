# Funktionsmatrix 2.3.3 → 4.0.0 TEST

Referenz ist der veröffentlichte Quellstand unter [candidates/v2.3.3-release](../../candidates/v2.3.3-release). Die Tabelle unterscheidet den Integrationsstand vom Testnachweis. Die Browserinventur öffnet alle 62 Unterregister. Zustandsabhängige Dialoge und Sonderereignisse sind einzeln dort belegt, wo sie ausgelöst wurden. Historische Belege ergänzen die neue [4000-Abnahme](ABNAHME.md) und die [Matrix 3.6.0](../v3.6.0/FUNKTIONSMATRIX.md).

| Ursprüngliche Funktion | Übernommener Weg aus 3603 | Beleg / offene Entscheidung |
| --- | --- | --- |
| Karrierestart, Länder und Ligen auswählen, Klub und Managername | Vollständig vorhanden. Start → Neue Karriere. | Browserinventur, Langzeitdaten. |
| Speicherplätze, Fortsetzen, Wechseln und Löschen | Vollständig vorhanden. Start → Spielstände. | Testprofile und Kopien, kein Zugriff auf persönliche Profile. |
| JSON sichern und wiederherstellen | Gleichwertiger Weg. Start → Export/Import. | Versionskopien und PWA-Isolation. |
| Unabhängige Datenbank-, Grafik- und Soundpakete | Vollständig vorhanden. Einstellungen → Datenpakete. | Paket- und Audiotests, internationale Testwappen. |
| Zentrale, Aufgaben, Trend, nächste Begegnung und Mini-Tabelle | Vollständig vorhanden. Managerzentrale. | P28/P44, Browserinventur. |
| Kaderliste, Filtern, Spielerprofil, persönliche Ansprache, Sperren, Vertragsübersicht | Vollständig vorhanden. Kader → Kader / Verträge / Status. | Browserinventur und Spielerprofil aus Vertragslisten. |
| Formation, eigene Formation, Rotation, Positionen, Rückennummern, Bank und Tribüne | Vollständig vorhanden. Taktik → Aufstellung. | Bisherige Editorabnahme, aktuelle Positionsprüfung. |
| Taktik, Rollen, Standards, Kapitän und Historie | Vollständig vorhanden. Eigene Taktik-Unterregister. | P21 und P39, Wiederwahl A→B→A. |
| Training automatisch/manuell, Tagesplan, Auswertungen und Entwicklung | Vollständig vorhanden. Training → Trainingsplan, Übersicht, Spielerwerte, Einheiten. | C und Browserinventur. |
| Kalender mit Monats-/Wochenansicht, eigene Termine, Termin ändern/streichen | Vollständig vorhanden. Kalender → Monat / Woche / Termine; Tagesdialog. | Monatsnavigation und Tagesdialog in C, Termin- und Budgettest. |
| Fanveranstaltungen, Pressetag, Präsidiumstermin und Stabsbesprechung | Gleichwertiger Weg über den Terminplaner. | Ursprüngliche Terminmechanik in Agenda-Adapter und Kernel vorhanden. Nicht jede Veranstaltungswirkung erneut ausgelöst. |
| Freundschaftsspiel ansetzen, Gegnerwahl, Zusatztermine und Ligasaison | Vollständig vorhanden. Kalender und Spielvorbereitung. | Historische Termintests, aktueller Fortschritt mit regulären Ligaterminen. |
| Wochenabschluss, Co-Trainer, Aufstellungsprüfung, Spielvorbereitung und Ansprache vor Anstoß | Vollständig vorhanden. Zentrale und Spielvorbereitung. | A, reguläre Spiele im Langzeittest. |
| Livespiel, Tempo, Wechsel, Pause, Halbzeit, Halbzeitansprache und Live-Taktik | Vollständig vorhanden. Live-Ticker und Aufstellungen. | A/D und Audiotest. |
| Live-Konferenz und Ereignisse | Vollständig vorhanden. Konferenz bei Aufstellungen, Kurzchronik im Ticker und ausführlicher Spielverlauf. | Browserinventur, P51. |
| Spielbericht, Torschützen, Karten, Wechsel, Spielerbewertungen und Statistik | Vollständig für eigene gespeicherte Spiele. Ergebnisse → Begegnung und Spielauswertung. | B und Langzeitdaten. |
| Vereinsdetails und fremde Vereinsaufstellungen aus Ranglistenzeilen | Wiederhergestellt. Tabelle → Vereinsname → Kader. | B testet Zugriff und Inhalte. |
| Ergebnisdetails einer fremden Begegnung | Teilweise integriert. Ergebnisse → Begegnung zeigt vorhandene Ereignisse. | Der alte Detailpfad konnte fehlende Ereignisse synthetisieren. Historische Daten ohne Ereignisse bleiben offen. |
| Ligastaffeln, Spieltage, Pokal, europäische Wettbewerbe, Aufstieg/Abstieg | Vollständig vorhanden. Liga- und Turnierkernel, Wettbewerbsregister. | B und Langzeitdaten. |
| Ewige Tabellen, Saisonarchiv, Rekorde, Spielervergleich, Taktikbilanz | Gleichwertiger Weg. Statistikzentrum. | Browserinventur und historischer Funktionsnachweis. |
| Nationaltrainerangebote annehmen/ablehnen, Nominierung, Nationaltaktik, Länderspiel und Rückkehr | Vollständig vorhanden. Postfach, Nationalteams und reguläre Taktik. | Nationaltrainerpfad und dokumentierte nationale Spielzustände. |
| Qualifikationsrunden, EM/WM, Rangliste und internationale Archive | Vollständig vorhanden. Nationalteams und Statistikzentrum. | Historische Nachweise sowie Turnierfixture. Kombinationen von Ersatz-/Abbruchzuständen offen. |
| Trainerprofil, Trainervertrag, Vereinsangebote und Vereinswechsel | Vollständig vorhanden. Büro, Trainer- und Karriereentscheidungen. | Bewerbung/Angebot über Bestandspfad; Sonderzielszenarien nicht vollständig neu abgedeckt. |
| Kabinenentscheidungen, Präsidiumsziele, Pressekonferenz, Zeitung und Vereinschronik | Teilweise integriert. Büro → Presse/Chronik, separater Pressekonferenz- und Trainervertragsdialog. | Bestehende Entscheidungen und Datenpfade; vollständige Parität aller Sonderdialoge bleibt offen. |
| Postfach mit Kategorien, Lesestatus, Löschen und Angeboten | Vollständig vorhanden. Büro → Nachrichten. | Browser- und historische Aktionstests. Abgelaufene Angebote behalten ihren Nachrichtentext. |
| Transferliste, Suche, Merkliste, Kauf, Verkauf, Bieterverfahren, Verträge und Leihen | Vollständig vorhanden. Transfers → Suche / Beobachtung / Verhandlungen / Verträge / Leihen. | A, Vertragsraster und gezielte Fälle. |
| Personalangebote, Vertragsverhandlung, Abfindungen, Scouting und Jugend | Vollständig vorhanden. Transfers → Personal sowie Jugend & Scouting. | A/C/D, Kostentest und Langzeitdaten. |
| Sponsoren, Verlängerung, Angebote und Kündigung | Vollständig vorhanden. Sponsoren → Verträge / Angebote / Verhandlungen. | A/C, Kostentest und Langzeitdaten. |
| Finanzen, Zahlungsdetails, Gehaltsauswertung, Kredite und Tilgung | Vollständig vorhanden. Finanzen → Übersicht / Einnahmen / Ausgaben / Gehälter / Transfers. | Finanz- und Verhandlungstests, Abrechnungskontrolle. |
| Stadiondarstellung, Ausbau, Infrastruktur, Eintritt, Wartung | Vollständig vorhanden. Stadion & Infrastruktur. | Historische Canvas-Prüfung und aktueller Ausbau über Kalender. |
| Klangsteuerung, Ereignisse, Tonpaket und Halbzeit | Vollständig vorhanden. Einstellungen und Livespiel. | Synthetisches Testpaket. Originalsound auf physischem iPhone bleibt persönlich zu prüfen. |
| Spieleinstellungen, Spielstandverwaltung und App-/Offline-Status | Gleichwertige Wege über Einstellungen und Start. | Installations- und Offline-Nachweis. |
| Speicherstatistik, letzte Backup-Zeit und globales Löschen sämtlicher Spielstände und Länderpakete | Teilweise integriert. Einzelne Lösch- und Paketaktionen sind verfügbar. Die alte Sammelaktion und die vollständige Statusansicht bleiben offen. | Rücksprache erforderlich, bevor destruktive Altaktionen wieder zugänglich werden. |
| Individuelle Anordnung, zusätzliche Designvarianten, Porträts und separates Chancenmodell | Bewusst entfallen. Standardanordnung mit bestehender Kompaktoption, freigegebenes Design 3.0.0. | P32 und frühere Roadmap-Entscheidungen. |

Beim Abgleich eindeutig wiederhergestellt sind fremde Kader und vorhandene Spieldetails. Für seltene Trainervertragsziele, Präsidiums-/Presse-Sonderdialoge und die alte Verwaltungsoberfläche bleibt eine fachliche Entscheidung zur vollständigen Parität offen. Eine Änderung der Mechaniken erfordert eine getrennte Freigabe.

## Historische Ergänzung der 3.6.3-Nachprüfung

| 2.3.3-Funktion | Zustand bei Nachprüfung | Aktueller Stand |
| --- | --- | --- |
| Vollständige Aufschlüsselung des Finanzplans | Vorhanden, aber fehlerhaft | Anzeige aller gelieferten Posten wiederhergestellt |
| Import als separate Spielstandkopie | Vorhanden und funktionsfähig | Vergabe eines separaten Platzes geprüft. Neue Einträge tragen eine Herkunftskennzeichnung |
| Warnungen für nicht automatisch genutzte Paketzuordnungen | Fehlend im vorher ausgelieferten Kandidaten | In der Datenverwaltung wieder sichtbar |
| Verletzungs- und Platzverweiswarnungen | Vorhanden, aber fehlerhaft | Live-Anzeige und getrennte Bedienung von Hinweis und Pause wiederhergestellt |
| Manuelle Wahl für Sound 242 und Crossfade | Fehlend in der Oberfläche | Paketangabe, 220 ms und 400 ms wieder auswählbar. Manuelle Grundsoundwahl laut Michis Entscheidung weiterhin ohne Bedienfeld. |
| Ursprüngliche Verwaltungs- und Präsidiums-Sonderdialoge | Nicht ausreichend geprüft | Einzelfälle und vorhandene Alternativpfade siehe Hauptmatrix |


## Abschließende Einordnung für 4.0.0

| Altpfad | Bewertung |
| --- | --- |
| Trainervertragsziele, Gehaltsstufen, Vertragsablauf und Entlassung | Die Referenz bietet keine Zielvorgabe sowie Mittelfeld, obere Tabellenhälfte und Spitzengruppe. Alle vier sind im vorhandenen Vertragssystem zugänglich. Die Prüfungen verwenden diese Originalziele. |
| Präsidium und Presse | Drei Präsidiumskurse und die bisherigen Presse- und Kabinenabläufe sind vorhanden. Nachwuchsvoraussetzung wird transparent. Geprüfte Szenarien und Abgrenzung seltener Konstellationen stehen im Abnahmebericht. |
| Fremde Begegnungen | Gespeicherte Resultate und Ereignisse erreichbar. Keine erfundenen Szenen für Spielstände, die nur ein Resultat enthalten. |
| Speicherstatistik und Backup | Umfang, bestätigte Speicherpersistenz und erfolgreicher JSON-Export pro Platz wieder in der Oberfläche nachvollziehbar. Kein neues globales Löschen. |
| Saisongebundene Fanveranstaltungen | Originale Buchungs- und Ausführungsmechanik im Kalender zugänglich. Datumsgesteuerte Einzeltermine behalten ihren bestehenden Weg. |
| Nationalteams | Angebote, Nominierung, Freundschaft, Turnier, Rückkehr und Doppelrolle in den Testprotokollen. Jede mögliche historische Turnier- und Abbruchkombination ist nicht vollständig abgedeckt. |
| Formationseditor und Sound | Formationseditor bleibt erhalten. Individuelle Layoutanordnung und manueller Grundsoundwähler bleiben absichtlich entfernt. |
