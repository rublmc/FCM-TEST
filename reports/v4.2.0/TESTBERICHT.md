# Technischer Prüfbericht · 4.2.0 TEST · Build 4200

Geprüfter Kandidat `451878d17c915e6c0121781c7062322e54771e06`. Basis ist `54f6175` aus `dev/v4.1.1`.

| Prüfung | Beobachtung |
| --- | --- |
| 1–2. Alte Karriere, Start ohne Paket | In Chromium und WebKit eine mit 4.1.1 und dem echten Paket 2.0.3 erzeugte Karriere als unabhängige Kopie in 4.2.0 geöffnet. Ohne Stadionpaket erschien die bisherige Darstellung. |
| 3–5. Original und Zuordnungen | Original-ZIP 1.0.0 unverändert akzeptiert. Alle 18 Bundesliga-IDs und alle 18 WebPs in beiden Browsern geprüft und dekodiert. Alle 744 × 317 px. |
| 6–7. Anzeigen und Namensrechte | Bilder in Zentrale und Stadionmodul geprüft. Beim kontrollierten Namenssponsor-Zustand wurde „Quantis Arena“ zum unveränderten Bayern-Bild angezeigt. Die Sponsorverhandlung selbst wurde nicht erneut durchlaufen. |
| 8–9. Trainerwechsel | Vorhandenen Ablauf zum Annehmen von kontrollierten Angeboten für Dortmund und einen Zweitligaverein ausgeführt. Bild änderte sich bei Dortmund und fiel beim Zweitligaverein auf die bisherige Darstellung zurück. Alte Blob-URL wurde freigegeben. |
| 10. Stadionausbau und 3D | Vorhandenen Ausbau von 75.000 auf 78.000 Plätze abgeschlossen. Der 3D-Dialog öffnete mit der neuen Kapazität. Die Testkarriere wurde zum geplanten Bauabschluss versetzt. |
| 11–13. Entfernen, Import, Export | Entfernen stellte die bisherige Darstellung wieder her. Export war bytegleich mit dem privaten Original und erneut importierbar. |
| 14–16. Fehlerfälle | Beschädigte ZIPs, falsche SHA-256-Prüfsummen, unzulässige Pfade, doppelte IDs und inkompatible Spielversion wurden abgelehnt. Nach Fehlern blieb das Original 1.0.0 installiert. |
| 17–18. Speichern und Offline | Karriere und Paket nach erneutem Öffnen erhalten. In beiden Browsern nach blockiertem HTTP-Zugriff über den Service Worker neu gestartet. Bilder in beiden Ansichten dekodierbar. |
| 19. Vorhandene Pakete | Echtes Datenbankpaket 2.0.3 und neutrale Grafik- und Soundpakete akzeptiert. Alle drei blieben nach Entfernen des Stadionpakets installiert. Spieler, Vereine, Spielplan, Finanz- und Stadionzustand waren unmittelbar vor und nach dem Stadionimport gleich. Karriere-Backup enthielt keine Stadionpfade oder Blob-URLs. |
| 20–21. Zukunftspaket | Neutrales Paket 1.4.0 mit 96 IDs der fünf Erstligen und einem gemeinsam genutzten Test-WebP angenommen. Es ersetzte 1.0.0 vollständig. |
| 22–23. Smartphone und PC | Chromium und WebKit bei 320 px und 1440 px ohne horizontalen Seitenüberlauf. WebKit auch mit 390 px, Chromium zusätzlich mit 1280 px. |
| 24. Performance | Originalimport in der Cloud 0,34–0,42 s direkt, 0,66–1,41 s über die Datenverwaltung. Dekodierwartezeit des angezeigten Bildes im Offline-Test 0–12 ms. Chromium mit aktiver Karriere insgesamt ca. 56,5 MB JavaScript-Heap und ca. 8,8 MB belegter Origin-Speicher. WebKit stellte an der Messschnittstelle keinen Speicherwert bereit. Einzelmessungen. |
| 25. Private Dateien | Spiel-ZIP entpackt und mit dem Kandidaten verglichen. Keine privaten Bilder, Paket-ZIPs oder Audiodateien. Inhaltsprüfung gegen die Fingerabdrücke aller 18 Originalbilder ohne Treffer. Der öffentliche Spiel-ZIP-Download war bytegleich. |

Der **physische iPhone-Test** bleibt offen.

## Wiederholung

`stadiums.cjs` benötigt Playwright, einen lokalen HTTP-Server für den Checkout, `FCM_STADIUMS`, `FCM_DATABASE` und ein neutrales 80×40-WebP als `NEUTRAL_WEBP`. `offline.cjs` braucht zusätzlich einen lokalen Server, der bei gesetzter `OFFLINE_LOCK` HTTP 503 für Anfragen liefert. Private Originaldateien bleiben außerhalb von Git.

[Stadionpaketformat und Anleitung](STADIONPAKET.md) · [Änderungsübersicht](CHANGELOG.md) · [Pages-Lauf](https://github.com/rublmc/FCM-TEST/actions/runs/52174410980)
