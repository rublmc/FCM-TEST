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
