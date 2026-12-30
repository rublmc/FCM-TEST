# 4.5.4 / 4504
Ausgang TEST 98bb990 mit bytegleichem Programm zu fb7cb1e. LIVE lesend 9e934b4 und HTTPS 4.5.3. Keine aktiven PRs, keine konkurrierende 4504. Build ist String für IDB, Cache und Pfad. app-update.js und sw.js verlangen keine numerische Steigerung.
A. Einzelne Rückwege und lokale Filter vorhanden, Hashwechsel baut alles mit scrollTo(0,0) auf. Verlauf und sechs einstellbare Ziele ergänzen.
B. Zehn Bankplätze und Wechsel vorhanden. Vollersetzung des Tickerinhalts, getrennte Bankkarten, Gesamtstand nur punktuell. Verankerung, Torhinweise und Ergebnisdarstellung ergänzen.
C. Gemeinsames pitch und Positionsabzug vorhanden. Darstellung, Status, Kennzeichnung und Finanzen prüfen.
D. Neutrale Vergleichsmessungen, gezielte Speicher-, PWA-, Sicherheits- und Browserprüfung, TEST-Archiv mit Übergabe und HTTPS. LIVE gesperrt. Keine Langzeitsimulation.

## Abgleich mit dem Auftrag
|Abschnitt|Status und technische Zuordnung|
|---|---|
|1–5b|Erledigt. Nur TEST. Linux-Werkzeuge und Auslassungen siehe ENTWICKLUNGSWERKZEUGE.|
|6–8|Erledigt im Browser. app.js verwaltet maximal 50 Verlaufszustände für Tab, Scrollhöhe, Details, Filter aus team, club, statistics, match und career. Dialog vor Seitenwechsel schließen. Sechs Ziele per Platzwahl und core.preference. Kein persistentes DOM, keine Spielerobjekte. Neue Saison, Club, Start oder Live löschen den Rückweg. Physische PWA offen.|
|9–14|Umgesetzt. team/match teilen Bankkopf und Zeilen. Bestehende Knöpfe mit CSS-Spalten. kernel verwendet getAggregate in Orientierung des Rückspiels. Ergebnisfelder nur für neue Rückspielberichte, alte Archive unverändert. addLiveTickerEntry meldet Tore, UI-Timer endet nach drei Sekunden, nur jüngstes Signal aktiv. Der alte Vollersatz von #content verlor Interaktionszustand. Synchronisierung erhält gleiche Teilbäume und korrigiert die Position der sichtbaren Konferenz-/Tabellenüberschrift. Filter nur für Kurzliste.|
|15–16,19–22|Teilweise. Einheitliche Zahlenbreiten, kompakte Bank, neue Einsatzkennzeichen und Summen aus incomeItems plus negativen expenseItems. Priorisierte Entscheidungen, offene Aufgaben, gruppierte Nachrichten, Safe Area und vorhandene Warnungen weiterverwendet. Keine umfassende Neufärbung oder pauschal fixierten Köpfe. Nicht jeder Dialog einzeln geprüft.|
|17–18|Erledigt. Gemeinsames pitch, Geometrie und Taktikregeln erhalten, Trikots mit vorhandener Palette, Beschriftung mit Symbol und Farbe. Namen und Positionen vollständig im zugänglichen Knopfnamen.|
|23–25b|Siehe PERFORMANCE und ENTWICKLUNGSWERKZEUGE. Zeitgewinn nur bei messbaren Ergebnissen.|
|26–28|Keine Formatmigration. Schutz und Grenzen der Prüftiefe siehe TESTBERICHT.|
|29–37|Fortschritt, Übergabe und Veröffentlichungsstand separat. Keine Folgeentwicklung. Physische Abnahme und LIVE-Freigabe offen.|

## Einsatzstärke
Historisch enthält backups/FC_Manager_27_v2.3.3.zip bereits applyPositionPenalty und calculateSlotEffectiveRating. In 98bb990 unter candidates/v4.5.3/kernel.js Zeilen um 11512, 17297 und 22369 vorhanden. Kein Funktionsverlust. In 4504 berechnet tacticView einmal pro Platz mit denselben Rohspielern und getFormationSlots wie calculateTeamStrength und calculateLiveClubStrength. Eigene Koordinaten gehen über roleFromCoord. Erst Grundwert minus fitnessPenalty plus Trainings- und Skillbonus, dann genau einmal Positionsabzug. Grün ✓ identisch, gelb ◇ Nebenposition minus 0,30, rot ! verwandte Position mal 0,90, sonst mal 0,75, Torwartwechsel mal 0,40. Auch gelernte Positionen über getPlayerPositions. prepSlotRating ist die optimierte KI-Variante. Situationsfaktoren wie Aggressivität und Ansprache greifen auf Mannschaftsebene zusätzlich. Live-Ausdauer und Note sind separate Anzeigen. Nur die Anzeige rundet auf zwei Stellen. Keine Änderung der Berechnungen, Profilwerte oder Zufallsaufrufe.
