# Ergänzender QA-Auftrag · 3.6.3 TEST

Ausgangspunkt ist der bereits ausgelieferte Kandidat d6fe4c7 und der dokumentierte Branchstand 01b394a. Das frühere Abnahmeprotokoll bleibt als Nachweis für diesen Stand bestehen. Die neue Zuordnung folgt Michis jüngstem Auftrag. Historische Befunde mit denselben Nummern bleiben in ABNAHME.md.

| Punkt im aktuellen Auftrag | Befund und Korrektur |
| --- | --- |
| P55 Finanzplanung | Der bestehende Plan lieferte TV/Merchandising, Spieltagskosten und Schuldendienst, während die Ansicht nur einen Teil zeigte. Beide Szenarien zeigen nach Saison alle Saldo-Positionen und Annahmen. Die Berechnung bleibt im vorhandenen Plan. |
| P56 | Kein neuer Befund zugewiesen. Der dokumentierte Wortumbruch-Befund bleibt gültig. |
| P57 Spielstandherkunft | Der Import legte eine getrennte ID an. Die Liste zeigte die Herkunft nicht. Der Import kennzeichnet die Kopie in derselben atomaren Transaktion. Neue lokale Karrieren sind separat gekennzeichnet. Ältere Einträge ohne Herkunftsdaten bleiben unverändert und werden als solche angezeigt. |
| P58 Soundzuordnungen | Der Import speicherte Warnungen, das Paketmenü zeigte sie nicht. Die Liste macht sie nach Import und erneutem Öffnen sichtbar. |
| P59 Audiooptionen | 2.3.3 enthielt manuelle Wahl des Grundsounds und Crossfade mit Paketwert, 220 ms oder 400 ms. Die vorhandenen Regler für Sound, Kategorien und Lautstärke sind übernommen. Eine Wiedereinführung der zusätzlichen Optionen hängt von Michis Entscheidung ab. |
| P60 Live-Warnungen | Die Simulation lieferte Verletzungs- und Platzverweiswarnungen. Die Oberfläche las die falschen Detailfelder und zeigte das Objekt nicht an. Titel, Spielminute, Spieler und Begründung werden jetzt angezeigt. Schließen und Fortsetzen sind getrennte Aktionen. |

## Prüfumfang

Die vorher geprüften Spielmechaniken, Ausbaustände, Langzeitläufe bis 2031/32, Aufstellungsregeln, Tabellen und Navigation sind im [bisherigen Testbericht](TESTERGEBNISSE.md) belegt. Die Nachprüfung konzentriert sich auf den geänderten Umfang. Offene Altpfade stehen in der [Funktionsmatrix](FUNKTIONSMATRIX.md). Die Funktionsregressionen und der Updatepfad sind bestanden. Die Entscheidung zu P59, der Hörtest mit Originalsound und offene Altpfade sind abgegrenzt. Die technische Prüfung erlaubt die isolierte TEST-Bereitstellung.

[Soundprüfung](SOUND.md) · [Performance](PERFORMANCE.md) · [Checkliste](TECHNISCHE-CHECKLISTE.md) · [Änderungsprotokoll](CHANGELOG.md)
