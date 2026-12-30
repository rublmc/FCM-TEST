# 4.5.1 / 4501 · Technische Abnahme

Referenz 0da68c6 (Kernel 4500), fortgesetzt ab 8e54144, Programm 14e1e67, verpackt aus ba3db27. [Messwerte](finance-4501.json) · [Kriterien](SOLL-IST.md) · [Prüfstände und Befehle](FORTSCHRITT.md)

Je drei vollständige Spielzeiten mit ausgewogener Strategie, maximal vier Vertragsgesprächen pro Saison und Browserneustart nach jedem Übergang. Identische Anfangsdaten je Paar durch vollständigen Vergleich der ersten Audit-Datensätze geprüft. DB 2.0.3 eaf0facddb4741802c30e0ccdee2bd22f5be2d2d1327dd79fcebdcb992de40f6. Chromium 156.0.8078.79. Früher Ersatzstand Saison 2029/30, kleines Erstligaprofil, Seed 4511. Später Ersatzstand 2036/37, Spitzenverein, Seed 4512. Bereits existierende Karrieren aus 4.3.1 mit vollständiger Welt. Das frühere 2046-Original und die 4500-Kopien sind nicht wiedergefunden worden. Kein neuer 20-Jahres-Lauf. Ergebnisse nicht exakt deterministisch.

| Kontrollgröße | Früh 4500 → 4501 | Spät 4500 → 4501 |
|---|---|---|
| Negative Kassen nach Übergang 1/2/3 |22/28/47 → 16/10/21|109/124/149 → 102/105/99|
| Drei negative Kassen in Folge |9 → 5|65 → 53|
| Mindestens zwei negative Kassen |23 → 10|123 → 94|
| Kosten/Erlöse der anfangs negativen Gruppe, drittes Jahr |92,61 → 90,93 %|107,09 → 105,13 %|
| Lohnsumme nach Wechsel / letzte Erlöse nativ |34,36 → 32,96 %|40,98 → 38,90 %|
| Negative Konten Ligaebene 3 zuletzt |24 → 8|99 → 56|
| Negative Konten Absteiger zuletzt |4 → 1|9 → 4|
| Verlängerungen KI |17089 → 16277|15984 → 14456|
| Verlängerungen Manager |10 → 10|12 → 12|
| Transfermeldungen / Leihzuweisungen |4131/94 → 3798/299|3848/187 → 3560/378|
| Förderbuchungen nativ / ROW |42/16 → 46/18|29/26 → 31/18|

Negative Kassen sind Stichtagswerte, keine Insolvenzen. Größenklassen nach anfänglicher Lohnsumme in Dritteln. Gruppen nach Ligaebene jeweils nach Wechsel, letzte Abrechnung kann noch aus alter Liga stammen. Spätes unteres Drittel 113 → 65 negative Kassen, obere Gruppe 7 → 4. Keine negative ROW-Kasse am Ende. 669 native KI plus 211 ROW und der Manager. Alle Vereine in den Audits erhalten, alle mit TW. Keine ungültigen Gehälter, Stärken, doppelten Spieler-IDs oder doppelten Saisonabrechnungen entdeckt. Rücklagenformel unverändert. Gegenbefunde: im ersten Jahr waren die Kostenquoten der Risikogruppe im Kandidaten höher, in Ligaebene 3 am späten Ende weiterhin 110,17 % statt 127,80 %. Mehr Leihen passen zum vorhandenen Ausweichpfad bei fehlenden bezahlbaren Käufen. Kein Nachweis universeller Wirtschaftsbalance.

## Technische Tests

Chromium und WebKit bestehen Import, Speichern, Export und Offline-Neustart mit generierten Karrieren aus lokaler 4.3.2-LIVE-Kopie und TEST 4.5.0. Förderangebote im Posteingang, Annahme ohne Geldzufluss, nur zugehörige Projektrechnung, genau eine Zahlung auch bei zweitem Fenster, 320/390/430/768/1280/1440 px. KI- und ROW-Förderung nur gegen Aufwand, Schutz vor Wiederholung. Kauf, Verkauf, Verlängerung, Leihe, veralteter Schreibzugriff, Liveticker mit zehn Bankplätzen, zwei Wechsel, Klappen und unveränderte offizielle Tabelle bestanden. Updatesuche, fehlerhafter Download, Schreibfehler, konkurrierendes Fenster, Reparatur und Offline-Start mit vier Paketen bestanden. Originaldatenbank, Grafik 1.4 und Stadion 2.0, neutraler Sound. WebKit-Offlinenavigation scheiterte zuerst per setOffline, bestanden mit abgeschalteter lokaler Verbindung und Negativprobe. Klickfrist bei hoher Last auf 120 Sekunden erhöht, Förderprüfung danach bestanden. Keine physische iPhone-Prüfung. Bekannte WebKit-WAV-Einschränkung und Originalsound offen.

Gitleaks 8.30.1 ohne Treffer im Kandidaten. Programmarchiv bytegleich wiederhergestellt, Worker-Hashes geprüft. Erste Prüfroutine wertete Ordner als zusätzliche Dateien, nach Trennung von Ordnern und Dateien bestanden. Freigabe ausschließlich für TEST.
