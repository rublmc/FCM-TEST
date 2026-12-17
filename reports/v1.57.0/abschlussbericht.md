# FC MANAGER 27 v1.57.0 — Mobile & Offline
Stand 17.12.2026. **Geprüfter Release-Kandidat, nur FCM-TEST; keine Live-Freigabe.**

- Live-Basis: FCM@c2a9798dd39cc84e3f3011971bfd5c86ceaf51f0 (1.56.0); alle 93 Ausgangsdateien vor Entwicklung per Git-Blob-SHA geprüft.
- Geprüfter Kandidat: FCM-TEST@9357b070c4762e03f55b9425bcc0e3065b3465c1.
- [GitHub Actions – alle vier Jobs erfolgreich](https://github.com/rublmc/FCM-TEST/actions/runs/50002557979).
- PWA, keine iOS-/Android-Native-App, keine App-Store-Veröffentlichung.
- 13 neue/geänderte Spieldateien (6 neue); 99 reine Spiel-Dateien im ZIP. Alle Data-/Audio-Dateien unverändert. Spielmechanik und Spielstandformat unverändert.
- Die neuen App-Symbole wurden technisch aus dem vorhandenen Spiel-Logo abgeleitet (180, 192, 512 und maskable 512 Pixel). Beide Designs bleiben verfügbar.

## Mobile & Offline
Installationshinweise für iOS und Android, Standalone-Manifest, App-Symbol, optionale Vollbildfunktion bei Browser-Unterstützung, App-&-Offline-Menü auf Startseite und im Admin. Vollständig geprüfter Cache für 94 Laufzeitdateien inklusive 20 Länderpaketen und 9 Audiodateien. SHA-256-Integrität vor Aktivierung, Offline-Status, Reparatur fehlender Dateien, sichere Update-Installation erst nach Speichern und bei nur einem geöffneten Tab. Bestehende IndexedDB und Backup-Format unverändert. Für getrennte Browser-/App-Speicher wurde ein realer Export/Import geprüft.

## Prüfungen
- [PWA-Browserprüfung](pwa.json): zehn Prüfgruppen bestanden, keine JS-Seitenfehler. Sichtprüfung der im CI erstellten Screenshots für beide Themes. Viewport 320/375/390/430/768 px, HTTPS, vollständiger Cache, Offline-Neukariere mit 37 Ligen, Wiederöffnen, Audio-/Range-Response, echte Backup-Datei in getrenntem Speicherkontext, Cache-Reparatur, beschädigter Update-Kandidat, Mehrfach-Tab-/Speicherfehler-Schutz, Upgrade 1.56.0 → 1.57.0 mit vorhandener Karriere und Offline-Reload.
- [Statische Prüfung](pwa-static.json): 94 exakt gehashte Cache-Ressourcen, Manifest-Icons, Cache-Isolierung, Resilienz und Audio-Bereichsantworten bestanden.
- Regression: vorhandene Browser-, Taktik-, Speicher-, Übergangs-, Spiel- und Saisonintegrationstests bestanden, inklusive vollständiger Länderwelt.
- [Langzeitsimulation](long-157001.json): 10 Spielzeiten, 20 Länderpakete, 37 Ligen, 670 Vereine, 117.640 Ligaspiele, 311.070 Tore, 4.539 Transfers. Beschleunigte Hintergrundsimulation; Produktions-Übergänge separat getestet, kein zehnjähriger manueller Spielverlauf.
- [Archiv-Prüfsumme](archive-verification.txt): CI-ZIP erfolgreich entpackt und alle 99 Spiel-Dateien bytegenau mit dem lokal zusammengesetzten Kandidaten verglichen.

## Grenzen und Freigabe
Der lokale Browser-Runner war nicht funktionsfähig; die Browserprüfungen liefen auf GitHub Actions mit Chromium und iPhone-Viewport, **nicht auf einem physischen iPhone**. Realer Home-Bildschirm-Test, iOS-Audio und Safari-Datei-Teilen bleiben vor bzw. im Rahmen der Nutzerfreigabe zu prüfen. Nach Installation sollte die Web-App einmal online geöffnet werden; für einen bestehenden Spielstand vorher Datei-Backup erstellen. Eine Browser-Installation garantiert keine dauerhafte Speicherung bei späterem Löschen der Website-Daten.

Live-Repository FCM bleibt 1.56.0 bis zur ausdrücklichen Freigabe. Der bestehende öffentliche Test-Pages-Stand wurde nicht überschrieben; der geprüfte Kandidat liegt auf dem Entwicklungsbranch.
