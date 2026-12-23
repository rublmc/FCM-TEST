# Ergänzender QA-Auftrag · 3.6.3 TEST

Ausgangspunkt ist der bereits ausgelieferte Kandidat d6fe4c7 und der dokumentierte Branchstand 01b394a. Das frühere Abnahmeprotokoll bleibt als Nachweis für diesen Stand bestehen. Die neue Zuordnung folgt Michis jüngstem Auftrag. Historische Befunde mit denselben Nummern bleiben in ABNAHME.md.

| Punkt im aktuellen Auftrag | Befund und Korrektur |
| --- | --- |
| P55 Finanzplanung | Der bestehende Plan lieferte TV/Merchandising, Spieltagskosten und Schuldendienst, während die Ansicht nur einen Teil zeigte. Beide Szenarien zeigen nach Saison alle Saldo-Positionen und Annahmen. Die Berechnung bleibt im vorhandenen Plan. |
| P56 | Kein neuer Befund zugewiesen. Der dokumentierte Wortumbruch-Befund bleibt gültig. |
| P57 Spielstandherkunft | Der Import legte eine getrennte ID an. Die Liste zeigte die Herkunft nicht. Der Import kennzeichnet die Kopie in derselben atomaren Transaktion. Neue lokale Karrieren sind separat gekennzeichnet. Ältere Einträge ohne Herkunftsdaten bleiben unverändert und werden als solche angezeigt. |
| P58 Soundzuordnungen | Der Import speicherte Warnungen, das Paketmenü zeigte sie nicht. Die Liste macht sie nach Import und erneutem Öffnen sichtbar. |
| P59 Audiooptionen | 2.3.3 enthielt manuelle Wahl des Grundsounds und Crossfade mit Paketwert, 220 ms oder 400 ms. Die vorhandenen Regler für Sound, Kategorien und Lautstärke sind übernommen. Michi hat ausschließlich die Crossfade-Auswahl freigegeben. Unter Einstellungen → Sound stehen Paketangabe, 220 ms und 400 ms zur Wahl. |
| P60 Live-Warnungen | Die Simulation lieferte Verletzungs- und Platzverweiswarnungen. Die Oberfläche las die falschen Detailfelder und zeigte das Objekt nicht an. Titel, Spielminute, Spieler und Begründung werden jetzt angezeigt. Schließen und Fortsetzen sind getrennte Aktionen. |

## Prüfumfang

Die vorher geprüften Spielmechaniken, Ausbaustände, Langzeitläufe bis 2031/32, Aufstellungsregeln, Tabellen und Navigation sind im [bisherigen Testbericht](TESTERGEBNISSE.md) belegt. Die Nachprüfung konzentriert sich auf den geänderten Umfang. Offene Altpfade stehen in der [Funktionsmatrix](FUNKTIONSMATRIX.md). Die Funktionsregressionen und der Updatepfad sind bestanden. Der Hörtest mit Originalsound und offene Altpfade sind abgegrenzt. Die technische Prüfung erlaubt die isolierte TEST-Bereitstellung.

[Soundprüfung](SOUND.md) · [Performance](PERFORMANCE.md) · [Checkliste](TECHNISCHE-CHECKLISTE.md) · [Änderungsprotokoll](CHANGELOG.md)

## Reproduktion und Verifikation

- **P55** Finanzen → Übersicht → Finanzplanung. Im alten Kandidaten fehlten kategorisierte Posten im Plan, obwohl die Berechnung sie lieferte. Der Browserfall prüft sechs Jahreszeilen, öffnet das erste Detail in allen Zielgrößen und gleicht die Saldorechnung für beide Szenarien mit den gelieferten Werten ab.
- **P57** Start → Spielstände. Die Testdatei importieren, den neuen Platz öffnen und dort speichern. Nach Reload bleiben „Importierte Kopie“ und „Lokal erstellt“ separat erkennbar. Der Test vergleicht den importierten JSON-Text mit der Datei und stellt sicher, dass ein fehlerhafter Import und der erfolgreiche Kopieimport den aktiven Platz zunächst unverändert lassen.
- **P58** Einstellungen → Daten & Import. Das neutrale Soundpaket enthält unbekannte und ausgeschlossene Zuordnungen. Die Hinweise erscheinen nach dem Import und beim erneuten Öffnen. Der bestehende Sound-Auswahlfilter lehnt die ausgeschlossene Testdatei weiterhin ab.
- **P60** Der Browserfall spielt die vorhandenen Warnungsdaten über die Ereignisschnittstelle ein. Bei Verletzung hält Auto-Pause an. Hinweis schließen lässt die Partie pausiert. Fortsetzen startet sie. Der Platzverweis mit deaktivierter Auto-Pause zeigt den Hinweis bei weiterlaufender Partie. Ergänzend belegen die früheren Spielabläufe echte Ausfälle und Karten mit Speicherung.

## Veröffentlichung der vorangegangenen Nachprüfung

Der [TEST-Pfad](https://rublmc.github.io/FCM-TEST/test-v3603/) liefert Build 3603 mit dem festen Kandidaten `3de007de6a75bb45328dab2624b7ecf60134ef6e`. Der TEST-Workflow-Commit ist `5bee49d52f469c31aadb1b135a5023b06ad7be56`. Die öffentliche Startseite und alle 34 Dateien stimmen bytegenau mit dem Kandidaten überein. 3602 ist weiterhin bytegleich mit seiner Referenz. Chromium und WebKit haben eine Karriere am öffentlichen Pfad gespeichert und offline fortgesetzt. Die reguläre Chromium-Installierbarkeitsprüfung ergab keine Fehler. [Dateivergleich](tests/followup-https.log) · [Chromium](tests/followup-public-chromium.log) · [WebKit](tests/followup-public-webkit.log) · [GitHub Actions](https://github.com/rublmc/FCM-TEST/actions/runs/51457475484)

Das [aktualisierte ZIP](../../backups/FC_Manager_27_v3.6.3.zip) enthält Roadmap und KI-Übergabe zum Fixierungszeitpunkt. Integrität, ausgepackte Dateien und Offline-Wiederaufnahme aus dem entpackten Archiv sind geprüft. SHA-256 `b1b2491834c5748add79c73c8ae16e3986381b9c24dbb8bf04d0a4d9807addec`. [Wiederherstellung](tests/followup-zip.log) · [Vorheriges unverändertes Archiv im ursprünglichen Commit](https://github.com/rublmc/FCM-TEST/blob/d6fe4c77c63a5baaa4d535166c07ddca38e509f9/backups/FC_Manager_27_v3.6.3.zip)

Die technische Nachprüfung ist für TEST abgeschlossen. Die persönliche iPhone-Abnahme und der Hörtest stehen aus. Die spätere P59-Entscheidung ist in der Soundprüfung vermerkt. Das Live-Repository blieb unverändert.

## Veröffentlichung von P59

Der [TEST-Pfad](https://rublmc.github.io/FCM-TEST/test-v3603/) liefert den Kandidaten `6783be9b82f8c2d325052aaa9f05689bf6ac8374`. Startseite und alle 34 Dateien stimmen bytegenau. Chromium und WebKit haben eine gespeicherte Testkarriere am öffentlichen Pfad offline fortgesetzt. Die installierbare PWA behält Build 3603 und seine Datenbanken. Der öffentliche Stand 3602 blieb bytegleich. [Dateivergleich](tests/P59-https.log) · [Installierbarkeit](tests/P59-public-install.log) · [GitHub Actions](https://github.com/rublmc/FCM-TEST/actions/runs/51459724574)

[Sound vorher](screens/P59-Sound-vor.jpg) · [Sound nachher](screens/P59-Sound-nach.jpg) · [Tatsächliche Crossfade-Zeiten](SOUND.md#p59--einstellung-und-technische-wiedergabe)

Das [aktualisierte ZIP](../../backups/FC_Manager_27_v3.6.3.zip) enthält die vollständige Roadmap und KI-Übergabe zum Fixierungszeitpunkt. Integrität und Offline-Wiederherstellung aus dem entpackten Archiv sind geprüft. SHA-256 `0dcc795158b6dbaf558fcd8c1868db4c18c53ecafe489125506616cc11d85421`. [Prüfsummendatei](../../backups/FC_Manager_27_v3.6.3.zip.sha256) · [Wiederherstellung](tests/P59-zip.log)

Die persönliche iPhone-Abnahme mit Originalsound bleibt ausstehend. Die Änderung betrifft ausschließlich FCM-TEST.
