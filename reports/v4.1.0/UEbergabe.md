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

Originalgrafik v1.4, vorheriges Paket v1.3.1 und aktuelles 4.0.2-Backup sind angefordert. Für die Vollabnahme fehlen die tatsächlichen Originalwappen und 39 Backup-Identitäten, Quellenprüfung aller Kader, Hintergrundsimulation und Transfers, Saisonqualifikation, Nationaleligibilität, Performancevergleich und vorgeschriebene Mehrsaisonläufe. Keine TEST-PWA-Abnahme und kein Live-Stand.
