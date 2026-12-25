# Technischer Prüfbericht · 4.0.0 TEST

## Stand

Ausgangsbranch dev/v3.6.3, Commit 9ab22ae. Technischer Testkandidat Build 4000 auf dev/v4.0.0. Der aktuelle Live-Stand ist a2deab0 und wurde ausschließlich lesend geprüft. Der technische 3.6.3-Nachweis und die damaligen persönlichen Anforderungen sind historisch dokumentiert. Ein zusätzliches persönliches iPhone-Protokoll von 3.6.3 liegt in den zugänglichen Quellen noch nicht vor.

## Geänderte Funktionen

- P61 · Abschnittsabhängige Vorspul- und Fortsetzbeschriftung bei unverändertem Ablauf. Erster und zweiter Abschnitt, Verlängerung und Elfmeterschießen sind getrennt.
- P62 · JSON-Export stempelt den zugehörigen Platz erst nach erfolgreichem Export. Die Speicheransicht zeigt außerdem Paketarchivgröße und Speicherbestätigung. Ältere Metadaten bleiben lesbar.
- P63 · Liga- und saisongebundene Fanveranstaltungen über Kalender → Termine. Die Originalmechanik für Buchung, Ausführung, Kosten und Rückzahlung wird aufgerufen.
- P64 · Nachwuchszusage im Präsidium hat bei fehlenden U21-Spielern keine aktive Schaltfläche. Die übrigen Vereinbarungen bleiben verfügbar.
- P65 · Doppelte Antwortaufrufe und expliziter Fortschritt der Pressekonferenz sind getrennt. Bestehende Reaktionen und Werte bleiben in der Originalfunktion.

## Belege und Grenzen

Die [Befundzuordnung](STATUS.md) unterscheidet historische Prüfpunkte, nachträglich doppelt belegte Nummern und neue Fälle. Die [Funktionsmatrix](FUNKTIONSMATRIX.md) nennt vorhandene, aufgeklärte und weiterhin begrenzte Altpfade. Beim fremden Spiel werden gespeicherte Ereignisse angezeigt. Fehlende historische Tore, Karten oder Wechsel werden nicht erzeugt. Die frühere Wahl eines bestimmten Stadion-Grundsounds und der Layouteditor bleiben gemäß Nutzerentscheidung entfernt. Destruktive globale Verwaltung wird nicht erweitert.

Für die Live-Freigabe bleiben persönliche iPhone-Abnahme, privater Originalsound, Ablösung des tatsächlichen Live-Workers und die ausdrückliche Freigabe offen. Die [Migrationsprüfung](MIGRATION.md) trennt den lokalen Nachweis von einem echten Live-Update. [Sound](SOUND.md) · [Performance](PERFORMANCE.md) · [Rückfallplan](VEROEFFENTLICHUNG-UND-RUECKFALL.md) · [iPhone-Checkliste](IPHONE-ABNAHME.md)

## Testumfang auf Build 4000

| Prüfung | Ausführung und Ergebnis |
| --- | --- |
| Browser | Chromium und WebKit, 320 × 568, 375 × 667, 390 × 844, 430 × 932, 480 × 960, 844 × 390, 1280 × 720, 1440 × 900 und 1920 × 1080. 18 Routen und 62 Unterreiter ohne Fehler in der Inventur. Auf sechs weiteren Ansichtsgrößen wurden 45 Unterreiter vertieft geprüft. [Chromium](tests/chromium-browser.log) · [WebKit](tests/webkit-browser.log) |
| Spielbetrieb | Ligaspiel über beide Halbzeiten, Aufstellungswechsel, zehn Bankplätze und bis zu fünf Wechsel. Szenarien für Verletzung, Platzverweis mit und ohne Auto-Pause, leere Wechselreserve und Torwart-Platzverweis. [Funktionen A](tests/functional-A.log) · [Funktionen D](tests/functional-D.log) · [Live-Warnungen](tests/functional-followup.log) · [Sonderfälle](tests/acceptance-rare.log) |
| Vereine und Verbände | In beiden Browsern Nominierung, Deutschland als Nationalteam, Länderspiel und Rückkehr in die Vereinskarriere. Qualifikation, EM- und WM-Ausführung zusätzlich über Fixtures. Die historischen Sonderkombinationen wurden nicht vollständig neu erzeugt. [Nationalteam](tests/national-chromium.log) · [Turniere](tests/edge-tournaments.log) |
| Finanzielle Vorgänge | Vorgemerkter Transfer, Sponsor- und Personalzahlungen, Kredit, Verhandlung, Kalenderbudget, Talentsichtung, Fanbuchung und Präsidiumsprüfung. Grenzen und Einmalverarbeitung wurden an den dokumentierten Fixtures überprüft. [Vereinsbuchungen](tests/edge-club-costs.log) · [Fantermine und Präsidium](tests/specials-chromium.log) |
| Coach und Presse | Alle vier Vertragsziele und vier Präsidiumsstufen über die Originalpfade. Fehler P65 unter 3603 reproduziert. Chromium und WebKit bestätigen Einmalwirkung nach Doppelaufruf. Ein ganzes Ligaspiel in Chromium löst die Pressekonferenz beim Übernehmen aus, mit erzwungener Auslösebedingung. [Trainervertrag](tests/acceptance-E.log) · [Vorher](tests/press-verified-chromium-before.log) · [Spielablauf](tests/press-match.log) |
| Daten | Drei Pakettypen, beschädigte Inhalte, eigene Spieler und Vereine, erfolgreiche und abgewiesene JSON-Importe, getrennte Slots, Wiederaufnahme und Herkunft. [Pakete](tests/edge-packages.log) · [Eigenes Länderpaket](tests/office-data.log) · [Migration](MIGRATION.md) |
| Bildnachweis | Vorher/Nachher für Live-Beschriftung, Exportdatum, Fanveranstaltungen, Präsidium und Pressekonferenz. Weitere Screenshots zeigen die erhaltenen Fachansichten. [Screenshots](screens/) |

Aus den lokalen Fixtures stammen ausschließlich konstruierte Karrieren, neutrale Testgrafiken und zulässige Audiosignale. Der Playwright-Nachweis dokumentiert technische Browserzustände. Die persönliche iPhone-Lesbarkeit, Touch-Bedienung sowie Originalsound sind Teil der separat ausstehenden [Abnahme](IPHONE-ABNAHME.md).

Im Pokaltest führten echte Bedienelemente in beiden Browsern durch Halbzeit, Verlängerungsbeginn, den Wechsel nach 105 Minuten, Elfmeterschießen, Ergebnisübernahme und Wiederöffnung. Die beiden benötigten Gleichstände wurden zur Reproduzierbarkeit an der jeweiligen Entscheidungsgrenze gesetzt. Der Spielkern entschied das Elfmeterschießen und erzeugte trotz Doppelbetätigung genau einen Bericht. [Chromium](tests/knockout-chromium.log) · [WebKit](tests/knockout-webkit.log)

P66 wurde bei der Sichtprüfung der Vorher-Nachher-Aufnahme entdeckt. Bei 390 px teilte das zweispaltige Raster den Platz für Präsidium und Kabine auf. Wenn die Optionen unterschiedlich lang waren, entstanden schmale Schaltflächen und Leerraum. Bis 610 px nutzt jede Karte die volle verfügbare Breite. Schaltflächen, Einstellungen und PC-Raster verwenden die vorhandene Darstellung. Die Positionsprobe vergleicht 320, 375, 390, 430, 480 und 1280 px in beiden Browsern. [Vorher](screens/P64-Praesidium-vor.jpg) · [Nachher](screens/P64-Praesidium-nach.jpg)

## Abnahme vor TEST-Veröffentlichung

- [x] Zwei unabhängige Karrieren über fünf Saisonwechsel bis zum Beginn von 2031/32. Beide Spielstände nach jedem Wechsel erneut geöffnet. Keine doppelten Spieler-IDs und keine unerwarteten Browserausnahmen in den beiden Läufen.
- [x] Bestandsfunktionen, UI-Korrekturen und Formationseditor. Im Editor gespeichert, neu geöffnet und einen Folgeentwurf abgebrochen. [Chromium](tests/formation-chromium.log) · [WebKit](tests/formation-webkit.log)
- [x] Migration aus tatsächlich veröffentlichtem Live-Quellstand, 2.3.3, 3.6.2 und 3.6.3. Getrennte TEST-Karriere- und Paketdatenbanken sowie isolierte Cache-Aktualisierung belegt. [Migration](MIGRATION.md)
- [x] Offline-Wiederaufnahme bei gestopptem lokalen Server und Installationsprüfung auf temporärem Chromium-Profil. [Offline](tests/local-offline.log) · [Installation](tests/local-install.log)
- [x] ZIP mit Roadmap und KI-Übergabe, SHA-256 und bytegleicher Wiederherstellung. Chromium und WebKit haben eine Karriere aus der entpackten Kopie ohne Verbindung zum lokalen Server wieder geladen. [Protokoll](tests/backup-offline.log)
- [x] Öffentliche Auslieferung mit festem Commit, bytegleiche 34 Dateien, installierbares Manifest und Offline-Neustart in Chromium und WebKit überprüft. [Auslieferung und SHA-256](AUSLIEFERUNG.md)
- [ ] Persönliche Abnahme und Hörtest durch Michi. Die aktuell zugänglichen Quellen enthalten kein persönliches 3.6.3-Abnahmeprotokoll.

Wiederherstellung und HTTPS-Prüfung sind bestanden. Die dokumentierten technischen Nachweise tragen den isolierten TEST-Kandidaten. Das echte Live-Update sowie einzelne seltene historische Nationalteam- und Verwaltungsszenarien wurden in ihrem gesamten Umfang nicht nachgestellt. Der spätere Live-Stand erfordert eine eigene Freigabe.
