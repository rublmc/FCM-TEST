# Technische Abnahme 3.6.2 TEST

Die persönliche iPhone-Abnahme durch Michi steht aus. Die Bildvergleiche stammen aus Chromium und zeigen 3.6.1 und 3.6.2 mit kontrollierten Testkarrieren. P27 verwendet neutrale Paketgrafiken.

| Punkt | Änderung und Prüfung |
| --- | --- |
| P21 | Aufstellung, Taktik, Standards und Kapitän erscheinen in eigenen Reitern. Formation, Ersatzbank und Tribüne bleiben bei der Aufstellung. Taktische Auswahl, Standardschütze und Kapitän beim Wechsel verifiziert. Spielerrollen nutzen die volle Breite. Offensiver Außenverteidiger samt Prozentwert bei 320 Pixeln in beiden Browsern ausgewählt und gemessen. Anzeigepräzision wie in 3.6.1. Die Spielphilosophie bleibt erhalten und ist eindeutig beschriftet. Die noch sichtbare echte Vorlagenauswahl im Live-Team entfällt, der gespeicherte Vorlagenbestand bleibt bestehen. |
| P22 | Kompakte Suchzeilen mit Wappen und zugänglichem Vereinsnamen. Der Filter für Vereinslose behält den internen Wert free, die Oberfläche zeigt Vereinslos. Suchbegriff, Filter und Profilzugang geprüft. |
| P23 | Eigene Verträge ohne Vereinsspalte. Restlaufzeit und genaues Ende aus dem Simulationskalender über dieselbe Berechnung wie im Kader. Alarmstufen und Gehalt bleiben erhalten, die bisherige Sortierung im Kader bleibt verfügbar. |
| P24 | Von eigenen Spielern ausgehende Leihen zeigen den aufnehmenden Verein, eingehende Leihen den abgebenden. Leihende und Profildialog bleiben erhalten. Beide Richtungen mit verschiedenen Gegenvereinen geprüft. |
| P25 | Eigene Verleihliste ohne redundante Vereinsspalte. Bestehende Leihaktionen und Gehaltsanteil im Profil. Kontrollierte Leihe über die vorhandene Aktion abgeschlossen. |
| P26 | Kacheln bis 600 CSS-Pixel untereinander. Stadionnamensrechte und Verlängern bleiben vollständig lesbar. Beide Browser buchten in kontrollierter Verhandlung die Verlängerung für die nächste Saison, der aktuelle Vertrag blieb bestehen. |
| P27 | ID-Auflösung für Liga-, Pokal- und Freundschaftsspielgegner in vorhandenen Grafikpaketen. Celtic-Varianten und Bodø Glimt ohne spielbare Heimatliga mit neutraler Paketgrafik geprüft. Mehrdeutigkeit und fehlende Grafik ergeben ein neutrales Schild. Vier britische Verbände und unbekannter Flaggen-Code geprüft. [Details und fehlende Grafiken](WAPPEN.md) |

## Prüfungen und Abgrenzung

- Die gezielte Breitenmatrix prüft 320, 375, 390, 430 und 480 CSS-Pixel sowie 1280 am PC. Geprüft werden Seite, feste Zahlen und Geldwerte, Vertragsangaben, Prozentwerte und Sponsorenaktionen. Die Bildpaare ergänzen die Messung der tatsächlichen Darstellung.
- Gezielter Live-Test für elf Feldspieler, zehn Bankplätze, tatsächlichen Wechsel, Fitness, Note und Ansprache-Sperren. Normale Aufstellung mit 13 Formationen. Weitere Rauchtests für Wettbewerbe, nationale Kader, Tabellen, Training, Posteingang und Stadion. Keine erneute Mehrjahressimulation.
- Der Quellvergleich des erzeugten Kerns zeigt Änderungen an Wappen und Ausgabeprojektionen sowie Version und Paketkompatibilität. Spielsimulation, Stärkeberechnung und Audiologik sind unverändert. Chromium prüfte mit generierter neutraler MP3 den Pufferübergang bei 650 ms, Ereigniskanal, Spielpause, Halbzeit und Wiederanlauf. 763 Messfenster ohne festgestellte Stille. Der private Originalton wurde in diesem Auftrag nicht verwendet. Michis Rückmeldung für 3.6.1 gilt für das Grundrauschen.
- Das isolierte Chromium-Profil legte zwei getrennte Karrieren auf demselben Ursprung an, prüfte die beiden Paketdatenbanken und aktualisierte ausschließlich den Worker und Cache für 3.6.2. Beide Karrieren wurden offline wieder geöffnet. Die installierte Grafik in 3.6.2 blieb nach der Wiederaufnahme sichtbar. Export aus 3.6.1 importiert, neu exportiert und Spiel- sowie Verwaltungsdaten mit der Ursprungskopie verglichen.
- Die Messung der Rendering-Funktionen vergleicht 35 Aufrufe je Ansicht in Chromium. Einzelmessung unter variabler Cloud-Last, ohne Layout, Zeichenarbeit und Aufruf vom iPhone. Mediane für Suche, Verträge und Taktik bei 56,5 / 11,9 / 55,7 ms in 3.6.1 und 7,2 / 10,9 / 42,8 ms in 3.6.2. P95 146,2 / 71,3 / 182,7 ms und 136,9 / 44,4 / 171,5 ms. Die schwankende Last erlaubt keine allgemeine Leistungsprognose.
- Grafikpaket und Audio bleiben lokale Importe. Wettbewerbslogik und bestehende Archivdaten bleiben erhalten. Der physische iPhone-Test und die Verfügbarkeit privater Wappen in Michis Paket sind offene Punkte.

## Vorher und nachher

| Ansicht | 3.6.1 | 3.6.2 |
| --- | --- | --- |
| P21-Aufstellung | [Vorher](screens/P21-Aufstellung-vor.jpg) | [Nachher](screens/P21-Aufstellung-nach.jpg) |
| P21-Taktik | [Vorher](screens/P21-Taktik-vor.jpg) | [Nachher](screens/P21-Taktik-nach.jpg) |
| P22-Suche | [Vorher](screens/P22-Suche-vor.jpg) | [Nachher](screens/P22-Suche-nach.jpg) |
| P22-Vereinslos | [Vorher](screens/P22-Vereinslos-vor.jpg) | [Nachher](screens/P22-Vereinslos-nach.jpg) |
| P23 | [Vorher](screens/P23-vor.jpg) | [Nachher](screens/P23-nach.jpg) |
| P24-25 | [Vorher](screens/P24-25-vor.jpg) | [Nachher](screens/P24-25-nach.jpg) |
| P26 | [Vorher](screens/P26-vor.jpg) | [Nachher](screens/P26-nach.jpg) |
| P27 | [Vorher](screens/P27-vor.jpg) | [Nachher](screens/P27-nach.jpg) |

## Archiv und Wiederherstellung

Die 37 Dateien im ZIP wurden entpackt und byteweise mit dem Kandidaten verglichen. Chromium und WebKit legten aus dem entpackten Stand eine Karriere an und öffneten denselben Verein nach Serverstopp erneut. Das Archiv enthält die vollständige zentrale KI-Übergabe und die Roadmap zum Zeitpunkt der Sicherung. SHA-256 und ZIP liegen in backups. Frühere Archive blieben bytegleich.

## Öffentliche Auslieferung

Die [Test-PWA](https://rublmc.github.io/FCM-TEST/test-v3602/) lieferte HTTP 200. Der byteweise Vergleich erfasste Startseite und alle 37 Kandidatendateien. Der gesonderte Vergleich des vorherigen Testpfads bestätigte Startseite und 35 Dateien von 3.6.1. Der [Pages-Lauf](https://github.com/rublmc/FCM-TEST/actions/runs/51166886155) prüfte die Versionen ebenfalls.

Die Installierbarkeitsprüfung in einem regulären Chromium-Testprofil meldete keine Fehler. Je eine im Browser neu angelegte Testkarriere ließ sich über die öffentliche Adresse offline erneut öffnen. In WebKit wurde der Zugang zu der HTTPS-Adresse dazu auf Verbindungsebene unterbrochen. Der Worker lieferte die Antwort aus dem Cache. Beide Browser meldeten dieselbe Scope-Adresse und ausschließlich die 3602-Karriere- und Paketdatenbanken in ihren frischen Profilen. Die persönliche iPhone-Installation und Geräteprüfung stehen noch aus.

Die Spielstandkopie aus 3.6.1 wurde bei der ersten Ausführung über einen falsch abgeleiteten historischen URL-Suffix aufgerufen. Der Prüfer nutzt nun für 3.6.1 den tatsächlichen Pfad. Der Wiederholungstest konnte exportieren, importieren und die Vergleichsdaten bestätigen.

[Prüfprotokolle](tests) · [Übergabe](UEBERGABE.md)
