# FC MANAGER 27 · LIVE 4.5.0 · Build 4500 · 30.12.2026

**Ausdrücklich freigegeben:** Michi beauftragte das Fortsetzen ausschließlich dieser Veröffentlichung. LIVE [b7ac4de](https://github.com/rublmc/FCM/commit/b7ac4de9c4d1a567d3f8ad946bf934cc4081f31d), [Spiel](https://rublmc.github.io/FCM/start.html), [GitHub Pages 52771146617](https://github.com/rublmc/FCM/actions/runs/52771146617) erfolgreich. Kein weiterer Release.

## Ausgangspunkt und Rückfall
- Freigegebener TEST-Archivcommit 364448155921286c27f9900a47fb0eddbabd5e87; TEST-Pages fca1767b42192de36be69aeec83d4502fe552be2 unverändert. TEST-ZIP SHA-256 daa0bd6528a789454b7222b064e2206d090166078274b7672df282b794c13ad6 bestätigt; alle Programmdateien im ZIP entsprachen dem gepinnten Kandidaten.
- LIVE-Altstand 41a67d7fbdf707ed8e91f5145382aa9b0a4bb3ae; [Rollback-Branch](https://github.com/rublmc/FCM/tree/backup/live-v4.3.2-before-v4.5.0) zeigt weiterhin exakt auf diesen Commit. 4.3.2-LIVE-ZIP liegt wie dokumentiert separat in FCM-TEST. Bei Bedarf regulärer Revert des Release-Commits, anschließend Pages und Datenverträglichkeit prüfen. Kein Löschen von Browserdaten, keine automatische Zusage rückwärtskompatibler Spielstände.
- Kein 4.5.1/4.5.2-Code übernommen. Nur Umschaltung TEST → LIVE, Anzeige, README und Service-Worker-Revision; veröffentlichte Manifest-ID, Start-URL, Scope und LIVE-Speichernamen bleiben gleich: fcm27-live-4, fcm27-live-4-packages, fcm-live-4. Worker Cache 25bc6290f2b4d9e0. Acht geänderte Dateien gegenüber LIVE 4.3.2; keine anderen Dateien hinzugefügt oder entfernt.

## Neu ausgeführte Prüfungen
- Chromium und WebKit lokal (isolierter /FCM/-Pfad): echte Worker-Aktualisierung 4.3.2 → 4.5.0. Neutraler eigener Spielstand, vier neutrale Pakettypen, Dateiprüfung, gleiche gespeicherte Fachfelder und Paket-Prüfsummen; unabhängiger JSON-Export aus 4.3.2 und Import als zweiter Slot in 4.5.0, fachlicher Abgleich bestanden. Offline-Reparatur, beschädigter Download verworfen, simulierter Schreibfehler und zweite App-Instanz blockieren die Aktivierung, erfolgreiche Aktivierung, Reload und Offline-Wiederaufnahme der ursprünglichen Karriere bestanden. Keine persönlichen Daten verwendet.
- Öffentlich: Pages-Workflow erfolgreich; Root und 36 Ressourcen sowie Worker über HTTPS bytegleich mit vorbereiteten LIVE-Dateien und SHA-256. Chromium 151 Headless Shell und Playwright WebKit 26.5: neue isolierte Karriere, LIVE-Speicherkennungen, manuelle Updatesuche, echte Service-Worker-Offline-Wiederaufnahme, keine JS-Fehler. Chromium meldet keine Installierbarkeitsfehler. Für die isolierte öffentliche Chromium-Probe wurde die vorhandene lokale Proxy-CA in einen temporären Test-NSS-Speicher übernommen; TLS-Prüfung blieb aktiv. Die ersten fehlgeschlagenen Browserstarts betrafen die Arbeitsumgebung, nicht Spielcode.
- Der vorherige 20-Saison-Bericht bleibt gültig; keine Wiederholung oder Balanceänderung.

## Grenzen und Folgeentwicklung
Physische iPhone-Abnahme und Original-Audio nicht durch diese Release-Prüfung abgedeckt. Der bereits dokumentierte WebKit-WAV-Ersatzpfad, unvollständig reproduzierbare Saisonfolgen, langfristig negative Vereinskonten und Stärketrend bleiben offen. 4.5.1/4.5.2 bearbeiten diese getrennt gemäß genehmigtem Auftrag in ihrem Entwicklungsbranch; keine automatischen weiteren Releases. Private Originalpakete und persönliche JSON-Sicherungen bleiben privat. Multiplayer auf unbestimmte Zeit zurückgestellt.

Die bisherigen TEST-Archive bleiben unverändert. Das gesonderte LIVE-ZIP enthält die aktuellen Programmdateien und die KI-Übergabedatei.

[Download](../../backups/live/v4.5.0/FC_Manager_27_v4.5.0.zip), SHA-256 `d1948d57ad4528c6453802e34a13969db6dcff89e5b196a2c62a78b0422ba862`, 1522451 Bytes; Integrität und Dateigleichheit einschließlich Übergabe geprüft.

Die neu verwendeten Prüfskripte sind in diesem Berichtsverzeichnis gesichert (prepare-live.py, live-update.cjs, pages-live.cjs, verify-live.py). Sie arbeiten mit den gepinnten Programmständen, vorhandenen neutralen Fixture-ZIPs und einem lokal erzeugten neutralen Stadionbild; keine privaten Prüfstände nötig. Der lokale Test prüft Fachfelder und Paket-Prüfsummen vor/nach der Aktivierung und beim unabhängigen JSON-Import; die öffentliche Karriereprüfung ist eine neue isolierte Karriere und kein Zugriff auf den Nutzer-Spielstand.
