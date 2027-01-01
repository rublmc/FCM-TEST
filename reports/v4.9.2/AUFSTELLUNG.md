# Startelf und Reserven
team.js ergänzt die vorhandene Karte. Das gemeinsame Layout berücksichtigt Namenslänge, Positionszeilen und die Live-Note bei der Kollisionsprüfung. Taktische Koordinaten und Trikots bleiben erhalten. Die Karte nutzt wie bisher den Fußball-Kurznamen, der vollständige Name steht im Titel und im zugänglichen Namen. ✓, ◇, ! und Rahmen beruhen auf t.fit. Stärke kommt unverändert aus t.effective.

Eigene Farbskala für gerundete Prozentwerte, da keine gemeinsame vierstufige Textskala vorhanden war. Grün ab 90, gelb ab 75, orange ab 50, rot darunter. teamPlayer liefert getFitness, currentLive liefert getLiveStamina aus mp.fit mit bestehendem Rückgriff auf den Spieler. Keine eigene Fortschreibung. Die Note erscheint nur bei vorliegendem Wert. match.js trennt die Fitness von den Zusatzmeldungen. Eingewechselte erhalten den Feldwert, ausgeschiedene Spieler bleiben in der Liste. Live-Aktualisierung nutzt weiterhin syncLive, unveränderte DOM-Teilbäume bleiben stehen.

reserveTable benutzt benchCells für Bank und Tribüne in Verein und Nationalteam, die Live-Bank verwendet dieselben Zellen. Zehn Bankplätze, leere Plätze und beliebig viele Tribünenzeilen. Auswahl- und Tauschregeln bleiben in den bisherigen Aktionen. Auf der Tribüne gibt es keine Live-Wechsel.

[Startelf](screens/startelf.jpg) · [Bank](screens/bank.jpg) · [Tribüne](screens/tribuene.jpg) · [Live](screens/live.jpg) · [Halbzeit](screens/halbzeit.jpg)
