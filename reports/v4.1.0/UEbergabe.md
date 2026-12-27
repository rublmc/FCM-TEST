# Übergabe 4.1.0 – Entwicklungsstand

Basis: dev/v4.0.2 bei 5b3b38225765341f3e537a7c9a33cd77a1048e24. Der veröffentlichte 4.0.2-Code stammt aus dem unveränderten Kandidaten 2abe28efb46f82c319c6484799e099337ff87d97. Der neue Build 4100 liegt unter candidates/v4.1.0.

## Gesichert

- Öffentliches Identitätsregister aus der freigegebenen CSV. 211 eindeutige IDs, getrennte Länder- und Verbandsangaben und Konföderation. Im Spielstand optional ergänzbar. Es erzeugt keine zusätzliche Spielliga.
- Eindeutige Namensauflösung mit Land, ID-Übernahme bei verfügbaren Testspielgegnern, Schutz vor gleichnamigen Vereinen und spezifische Zuordnung für den bekannten Barcelona-Alias.
- Prüffolge für sichere Freigabe alter realer Ersatzwappen. Explizit generierte Vereine bleiben neutral. Der erforderliche Nachweis mit den 39 privaten Originalobjekten steht aus.
- Grafikpakete speichern das Originalarchiv mit Pfad- und MIME-Index. Bilder werden bei Bedarf dekodiert. Der ursprüngliche Blob bleibt als exportierbares Archiv erhalten. IndexedDB übernimmt Austausch oder Rollback atomar.
- 4.1.0 verwendet eigene Spielstand-, Paket- und Cache-Namensräume. Trainings- und Spieltage der Vorversion werden beim Registerupgrade nicht neu ausgelost.

## Belege

identity-packages.cjs in Chromium und WebKit bestanden. Testdaten: lokal verfügbare Datenbank 2026/27 und neutrale Grafik-/Soundfixtures. Verifiziert: 670 native Club-IDs, 18.396 eindeutige Spieler-IDs, 211 Registervereine, wiederholbare Migration bei unverändertem Wettbewerb, Freundschaftsspiel-ID, direkte Trainersperre, neutraler Grafikimport, injizierter Quota-Abbruch und erfolgreicher Austausch mit Reload, Sound und Karriere.

## Offen

Der Original-Frischimport v1.4 und die 39 Backup-Identitäten sind geprüft. Für die Vollabnahme fehlen der direkte Wechsel vom nicht auffindbaren Originalpaket v1.3.1, Quellenprüfung aller Kader, Hintergrundsimulation und Transfers, Saisonqualifikation, Nationaleligibilität, Performancevergleich und vorgeschriebene Mehrsaisonläufe. Keine TEST-PWA-Abnahme und kein Live-Stand.


## Nächster Arbeitsschritt

Der Original-Frischimport und 39/39 dekodierte Wappen sind in der [Originalprüfung](ORIGINALPRUEFUNG.md) dokumentiert. Den direkten Upgrade-Test nachholen, falls das Original v1.3.1 wieder auftaucht. Die Kaderrecherche und die Simulation bleiben eigenständige offene Arbeit. Werkzeug und Abgrenzung stehen in [Kaderstatus](KADERSTATUS.md) und [Funktionsmatrix](FUNKTIONSMATRIX.md).

Für den Simulationsanschluss zuerst die Transfers in `runAiTransferRound`, den bestehenden Spielzugriff `getClubPlayers` und die Nationalitäts-/Eligibility-Logik abgleichen. Vor der Integration dürfen die Rechercheprofile nicht in den aktiven Kaderindex übernommen werden. Spielerprofil-Positionen aus dem Pilot sind teilweise nur als Positionsgruppen belegt. Keine native Liga als Sammelplatz anlegen.

Der reproduzierbare [Migrationsnachweis](MIGRATION.md) deckt Export, Kopie und zwei Öffnungen in beiden Browsern ab. Lokaler Offline-Start und Wiederaufnahme liefen an 390 px und 1440 px durch. Das Chromium-Manifest erfüllt die technischen Installationskriterien. Die öffentliche TEST-PWA bleibt der vollständigen Abnahme vorbehalten.

## Fortsetzung Spielentwicklung · Arbeitspakete A–L

Der aktuelle Auftrag trennt Spielentwicklung und Kaderrecherche. Entwicklungsbranch ist `dev/v4.1.0` auf FCM-TEST, Build 4100. GitHub bestätigte als Ausgangspunkt `277f20741343d9cf285f3e21f8ecabe38387572b`. Den aktuellen bestätigten Entwicklungscommit nach jedem Push über `git ls-remote --heads origin dev/v4.1.0` ermitteln.

- Schnittstelle und erster Prüfnachweis stehen unter [Importschema](ROW_IMPORTSCHEMA.md), [Fortschritt](FORTSCHRITT.md) und `row-game.cjs`. Geändert wurden der Kandidatenkern, das Vereinsregister-Modul und der Service-Worker-Cacheindex.
- Neue Karrieren verwenden eine gemeinsame Spielerliste. Das installierte Paket bleibt davon getrennt. Unbelegte Nationalspielberechtigung wird für importierte ROW-Spieler nicht abgeleitet.
- Datenbankrecherche, echtes Gesamtpaket und dessen Prüfung sind getrennt. Für laufende technische Prüfungen neutrale Testdaten verwenden und keine Datenbankbranch-Änderungen übernehmen.

**Fortsetzungsauftrag.** Setze FC MANAGER 27 4.1.0 auf `dev/v4.1.0` fort. Lies Fortschritt, Importschema und technische Nachweise. Schließe als Nächstes KI-Kaderpflege und die Hintergrundsimulation an den vorhandenen Saison- und Kalenderablauf an. Danach Transfers, Qualifikation, Migration, Mehrsaisonläufe, Browserprüfungen und nur bei erfolgreicher technischer Umsetzung die isolierte TEST-PWA sowie das Backup. Das endgültige Datenpaket separat prüfen, sobald es vorliegt.

Zwischenstand B/C ergänzt den Kalenderhaken `advanceRowClubs`, Saisonfinanzen und Kaderpflege im Kandidatenkern. Der vorangehende Stand A ist auf GitHub als `9ad81a8e8899f09feeb06927363703dc898ae6ad` bestätigt. Weiter mit D, danach E. Aktuelle Details und Prüflücken stehen in [Fortschritt](FORTSCHRITT.md).

D/E sind angeschlossen und technisch mit kontrollierten Fällen geprüft. Für die Wiederaufnahme zuerst `row-season.cjs` und die Langzeitprotokolle der beiden Seeds prüfen. Bei Abbruch den konkreten Kalender- oder Vertragsblocker dokumentieren und den betroffenen Lauf wiederholen. Keine Veröffentlichung als abgeschlossene TEST-PWA vor erfolgreicher technischer Umsetzung.

Der bestätigte GitHub-Checkpoint D/E ist `e7b51fc4592a8597031bb0e20789f6cfea0bd714`. F/G/I ergänzen die herkunftsgetrennte Anzeige sowie den Schutz gegen erneute Kaderauffüllung bei Wiederaufnahme. Der erste Saisonwechsel im vollständigen Chromium-Lauf ist belegt. Einzelheiten und nächste Prüfungen stehen unter [Fortschritt](FORTSCHRITT.md). Tests mit Originalpaket und Bereitstellung bleiben vorläufig offen.

Die letzte Ergänzung zur Jahresabrechnung verwendet den gespeicherten Gehaltsanteil für ROW-Leihverträge. Ein isolierter Test bestätigt die 75/25-Aufteilung und einmalige Buchung. Die Browsermigration von 4.0.2 und der Offline-Neustart sind in beiden Browsern belegt. Der Pages-Dienst in FCM-TEST hat auf `main` weiterhin den geprüften bisherigen Stand `3afc791b906dd17bd3f3639d0f528d0f2ce24215`. Die 4.1.0-Bereitstellung erfolgt nach der noch ausstehenden technischen Prüfung über den getrennten Kandidatenpfad.

Aktueller GitHub-Punkt vor Dokumentationsfortschreibung ist `3ce75a2d0e7955f219907d4ae6e5aeba69c37f59`. Für die spätere Bereitstellung verwendet FCM-TEST den Workflow `Publish isolated FCM test` auf `main`. Ein vorhandenes Verfahren kopiert jeweils einen gepinnten Kandidaten in einen eigenständigen URL-Pfad und prüft ihn nach dem Deployment über HTTPS. `verify-pages.py` ist für den 4100-Pfad vorbereitet. Der Workflow ist bis zur technischen Abnahme unverändert.

Aktuelle Priorität für die Wiederaufnahme ist der korrigierte ROW-Jahreswechsel. Beide Prüfläufe stehen in `row-season.cjs`. Setze `FCM_SEASON_NATIVE=fixture` für die kompakte Browserprüfung, Chromium mit Variante 1 und WebKit mit Variante 2. Die letzten lokalen Protokolle heißen `row-season-final-chromium.log` und `row-season-final-webkit.log`. Vor einer Bereitstellung Ergebnisse aus dem korrigierten Kandidaten abgleichen. [Vollständiger Umfang des Folgeauftrags](CODEX_AUFTRAG_4.1.0.md#folgeauftrag--fertigstellung-des-spielbranches)

Der Spielcode für die TEST-Bereitstellung ist als `4b1fecd5203f07ff71c57863292bc7e1358ed178` auf GitHub gesichert. Die technischen Mehrsaison- und ZIP-Wiederherstellungsprüfungen sind abgeschlossen. Der nächste Schritt ist die verifizierte Veröffentlichung ausschließlich im TEST-Pages-Pfad, danach die persönliche Abnahme und separat der Test L mit dem tatsächlichen Paket.

## Gesicherter TEST-Stand

Die öffentliche 4.1.0-TEST-PWA und der ZIP-Download sind überprüft. Gepinnter Entwicklungsstand `3ca56e71ef5f67be0a91b918673a51a7f241d59f`, Pages-Commit `e2dcc05bc6cc622d9718c29173a1e33a20b9fed1`. Nächster konkreter Schritt ist Arbeitspaket L mit dem bereitgestellten Gesamtpaket. Dabei die realen Kader, Wappen, Transfers und Qualifikationszweige prüfen. Die persönliche iPhone-Abnahme erfolgt separat. [Auslieferungsnachweis](AUSLIEFERUNG.md)
