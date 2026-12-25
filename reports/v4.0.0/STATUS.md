# Befundzuordnung · 4.0.0 TEST

| Befund | Zuordnung |
| --- | --- |
| P01–P54 | Historische Einzelnachweise in der [3.6.3-Abnahme](../v3.6.3/ABNAHME.md#p01p54). Neue Prüfungen auf 4000 folgen unten. |
| Ursprüngliche Reihe P55–P60 | Fremdberichte, Wortumbruch, Spielvorbereitung, Kreditentwurf, Spieler-ID und Scouting-Liste. [Historisches Protokoll](../v3.6.3/ABNAHME.md#neue-befunde) |
| Ergänzende Reihe P55–P60 | Finanzplan, ursprünglicher P56 ohne Neuzuordnung, Spielstandherkunft, Soundwarnungen, Crossfade und Live-Warnungen. [Ergänzende Prüfung](../v3.6.3/NACHPRUEFUNG.md) |
| P61 | „Bis zur Pause“ war auch nach der Halbzeit sichtbar. UI verwendet Spielabschnitt, Verlängerung und Elfmeterschießen aus dem bestehenden Live-Zustand. |
| P62 | Die Speicheransicht zeigte nur eventuell vorhandene historische Backup-Metadaten. Erfolgreicher JSON-Export schreibt jetzt ein Datum in den Index des zugehörigen Platzes. |
| P63 | Saisongebundene Fanbuchungen aus 2.3.3 waren ohne Bedienelement. Kalender zeigt die vorhandenen Buchungsfenster, Ausgaben, Status und Stornierung an. |
| P64 | Präsidium bot Nachwuchszusage trotz fehlender U21-Spieler an. Diese Auswahl ist jetzt mit Begründung gesperrt. |
| P65 | Die Pressekonferenz verwechselte eine weitere Auswahl mit „Weiter“, solange eine Antwort bereits registriert war. Beide Aktionen sind im Adapter getrennt. |

## Prüfpunkte auf Build 4000

Die Tabelle verweist auf neu ausgeführte Nachweise. Wo der verlinkte Test mehrere Punkte prüft, gelten die tatsächlich geprüften Szenarien aus dem Testbericht.

| Punkt | Test und Umfang |
| --- | --- |
| P01 Dynamische Feldstärke | [Bestanden im dokumentierten Umfang](tests/acceptance-C.log).  |
| P02 Positionen, Nachname, Trikot | [Bestanden im dokumentierten Umfang](tests/acceptance-C.log).  |
| P03 Mini-Ligatabelle | [Bestanden im dokumentierten Umfang](tests/acceptance-C.log).  |
| P04 Simulationsdatum | [Bestanden im dokumentierten Umfang](tests/acceptance-C.log).  |
| P05 Trainingswoche / Heute | [Bestanden im dokumentierten Umfang](tests/acceptance-C.log).  |
| P06 Trainingsansichten | [Bestanden im dokumentierten Umfang](tests/acceptance-C.log).  |
| P07 Nationalitätsnamen | [Bestanden im dokumentierten Umfang](tests/acceptance-C.log).  |
| P08 Nationalkader, Quali, Turnier | [Bestanden im dokumentierten Umfang](tests/acceptance-B.log).  |
| P09 Wettbewerbs- und Ligatabellen | [Bestanden im dokumentierten Umfang](tests/acceptance-B.log).  |
| P10 Eigene Wettbewerbe | [Bestanden im dokumentierten Umfang](tests/acceptance-C.log).  |
| P11 Torschützen | [Bestanden im dokumentierten Umfang](tests/acceptance-C.log).  |
| P12 Jugendtabellen | [Bestanden im dokumentierten Umfang](tests/acceptance-B.log).  |
| P13 Teuerste Transfers | [Bestanden im dokumentierten Umfang](tests/acceptance-B.log).  |
| P14 Trainerarchiv | [Bestanden im dokumentierten Umfang](tests/acceptance-B.log).  |
| P15 Postfach | [Bestanden im dokumentierten Umfang](tests/acceptance-C.log).  |
| P16 Stadionausbaustufen | [Bestanden im dokumentierten Umfang](tests/acceptance-D.log).  |
| P17 Stadiongrundrauschen 242 | [Bestanden im dokumentierten Umfang](tests/audio-chromium.log). Neutraler Audiobeleg. Private Hörabnahme offen. |
| P18 Zehn Live-Ersatzplätze | [Bestanden im dokumentierten Umfang](tests/acceptance-A.log).  |
| P19 Spieleranzeige im Live-Spiel | [Bestanden im dokumentierten Umfang](tests/acceptance-A.log).  |
| P20 Mannschaftsansprachen | [Bestanden im dokumentierten Umfang](tests/acceptance-A.log).  |
| P21 Taktikmodule | [Bestanden im dokumentierten Umfang](tests/check-chromium-A.log).  |
| P22 Transfersuche mit Wappen | [Bestanden im dokumentierten Umfang](tests/check-chromium-B.log).  |
| P23 Vertragsrestlaufzeit | [Bestanden im dokumentierten Umfang](tests/check-chromium-B.log).  |
| P24 Laufende Leihen | [Bestanden im dokumentierten Umfang](tests/check-chromium-B.log).  |
| P25 Eigene Spieler verleihen | [Bestanden im dokumentierten Umfang](tests/check-chromium-B.log).  |
| P26 Sponsorenverlängerung | [Bestanden im dokumentierten Umfang](tests/check-chromium-C.log).  |
| P27 Wappen/Flaggen | [Bestanden im dokumentierten Umfang](tests/check-chromium-D.log). Neutrale Wappen und Flaggen, kein privates Grafikpaket. |
| P28 Nächstes Spiel | [Bestanden im dokumentierten Umfang](tests/functional-C.log).  |
| P29 Wettbewerbe entflechten | [Bestanden im dokumentierten Umfang](tests/functional-B.log).  |
| P30 NLZ | [Bestanden im dokumentierten Umfang](tests/functional-D.log).  |
| P31 Training trennen | [Bestanden im dokumentierten Umfang](tests/functional-C.log).  |
| P32 Layouteditor | [Bestanden im dokumentierten Umfang](tests/functional-C.log). [Formationseditor](tests/formation-chromium.log) separat gespeichert und wieder geladen.  |
| P33 Bank/Tribüne | [Bestanden im dokumentierten Umfang](tests/functional-D.log).  |
| P34 Verträge | [Bestanden im dokumentierten Umfang](tests/functional-D.log).  |
| P35 Freie Bankplätze | [Bestanden im dokumentierten Umfang](tests/functional-D.log).  |
| P36 Gesamtes Spiel | [Bestanden im dokumentierten Umfang](tests/chromium-browser.log). Browserinventur und Tastfälle. Sonderdialoge zusätzlich in der Funktionsmatrix. |
| P37 Lange Trainingseinheiten | [Bestanden im dokumentierten Umfang](tests/functional-C.log).  |
| P38 Jugendkarten | [Bestanden im dokumentierten Umfang](tests/functional-C.log).  |
| P39 Kapitänshistorie | [Bestanden im dokumentierten Umfang](tests/functional-D.log).  |
| P40 Default-Termin und Auswahl | [Bestanden im dokumentierten Umfang](tests/functional-B.log).  |
| P41 Überschrift | [Bestanden im dokumentierten Umfang](tests/chromium-browser.log). Darstellungsprüfung in beiden Browsern. |
| P42 Navigationsleiste | [Bestanden im dokumentierten Umfang](tests/chromium-browser.log). Darstellungsprüfung. Physische Safe Area und Bedienung offen. |
| P43 Stärkepräzision | [Bestanden im dokumentierten Umfang](tests/functional-D.log).  |
| P44 Direkte Navigation | [Bestanden im dokumentierten Umfang](tests/functional-A.log).  |
| P45 Seiten-/Merkliste | [Bestanden im dokumentierten Umfang](tests/functional-A.log).  |
| P46 Verhandlungen | [Bestanden im dokumentierten Umfang](tests/functional-A.log).  |
| P47 Spielvorbereitung | [Bestanden im dokumentierten Umfang](tests/functional-A.log).  |
| P48 Kalender | [Bestanden im dokumentierten Umfang](tests/functional-C.log).  |
| P49 Jugend / Scouting | [Bestanden im dokumentierten Umfang](tests/functional-C.log).  |
| P50 Sponsoren | [Bestanden im dokumentierten Umfang](tests/functional-C.log).  |
| P51 Live-Ticker / Spielverlauf | [Bestanden im dokumentierten Umfang](tests/chromium-browser.log). Liveticker und Verlauf in Browserinventur; Datenquelle im Quellvergleich geprüft. |
| P52 Gleichnamige Staffeln | [Bestanden im dokumentierten Umfang](tests/functional-B.log).  |
| P53 Ursprüngliche Details | [Bestanden im dokumentierten Umfang](tests/functional-B.log). Gespeicherte Resultate und Ereignisse erreichbar. Vergleich der Altpfade in der Funktionsmatrix. |
| P54 Talentsichtung | [Bestanden im dokumentierten Umfang](tests/functional-C.log).  |

## Doppelt vergebene Nummern aus 3.6.3

| Punkt | Ursprünglicher Eintrag | Ergänzender Eintrag |
| --- | --- | --- |
| P55 | Saisonzuordnung fremder Spielberichte · [Saisonwechsel](tests/functional-season-boundary.log) | Finanzplanung · [Regression](tests/functional-followup.log) |
| P56 | Schnellzugriff „Transfers“ ohne Wortbruch · [Browser](tests/chromium-browser.log) | Kein eigener zusätzlicher Befund definiert |
| P57 | Vorbereitungsweg über die Zentrale · [Regression A](tests/functional-A.log) | Herkunft importierter Kopien · [Regression](tests/functional-followup.log) |
| P58 | Kreditentwurf und Einmalverarbeitung · [Finanztest](tests/edge-default.log) | Sichtbare Hinweise zu nicht verwendeten Soundzuordnungen · [Regression](tests/functional-followup.log) |
| P59 | Eindeutige Spieler-IDs beim Saisonwechsel · [Lauf 3302](tests/season-1.json) und [Lauf 3303](tests/season-2.json) | Crossfade mit Paketangabe, 220 ms und 400 ms · [Soundbericht](SOUND.md) |
| P60 | Verweis von Scouting zur Beobachtungsliste · [Chromium](tests/scout-chromium.log) und [WebKit](tests/scout-webkit.log) | Verletzung, Platzverweis und Auto-Pause · [Funktionsprüfung](tests/functional-followup.log) |

## 4.0.0-Korrekturen

| Punkt | Verifikation |
| --- | --- |
| P61 | Spielabschnitte und Übergangsaktionen in Chromium und WebKit, einschließlich gezieltem Spielstand am K.-o.-Schwellenwert. |
| P62 | Erfolgreicher Download, späteres Öffnen, zugeordnetes Datum und zusätzliche Speicherstatistik in beiden Browsern. |
| P63 | Buchung, Doppelaufruf, Rückzahlung, einmalige Ausführung und Wiederaufnahme in beiden Browsern. |
| P64 | Vorher verfügbarer ungültiger Zugriff, jetzt deaktivierte Nachwuchsaktion und einmaliger zulässiger Präsidiumsbeschluss. |
| P65 | Unter 3603 reproduziert. Chromium und WebKit prüfen eine einzige Antwortwirkung, Chromium zusätzlich den Übergang ab Spielende. |
| P66 | Mobile Präsidiumsschaltflächen über die gesamte Breite. Die Anordnung ist in Chromium und WebKit über fünf Mobilbreiten und eine PC-Größe geprüft. |
