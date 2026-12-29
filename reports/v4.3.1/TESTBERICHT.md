# Prüfbericht · 4.3.1 TEST · Build 4301

Ausgangsnachweise aus [4.3.0](../v4.3.0/TESTBERICHT.md) wiederverwendet. Neue Nachweise werden je Teststand ergänzt. Die Abnahme von 4301 steht aus.

29.12.2026. `finance-audit.cjs` bestätigt den Ausgangsfehler der Leihgehaltsreserve und die korrigierten Anteile beider Vereine bei Leihende und erneuter Leihe. `fan-funding.cjs` bestätigt Obergrenzen, Mittelbindung, historischen Liquiditätsabgleich sowie Sperren bei Schuldverpflichtungen, reichem Verein, Trainerwechsel, falschem Projekt, Ablehnung, Auszahlung und Ablauf.

`funding-browser.cjs` bestand in Chromium und WebKit mit neutralen Daten. Das Postfach zeigte genau ein Angebot. Annahme veränderte keine freie Liquidität. Erst der Bauauftrag verbuchte einmal den Eigenanteil. Ein zweiter Bauversuch und erneutes Öffnen änderten Betrag oder Förderstatus nicht. Das Testprofil verwendete vorbereitete Historien und einen reproduzierbar geeigneten Förderentscheid. Dies ist ein Funktionsnachweis und keine Langzeitfrequenzmessung.

`finance-sample.cjs` importierte die Originaldatenbank 2.0.3 in Chromium und maß die TV-Kalibrierung bei mittlerem Rang. 350 Vereine in 21 Erstligen, Median auf der Untergrenze in 17 Ligen. Einzelwerte verbleiben privat.

Der gezielte neutrale Test `ai-funding.cjs` bestätigt einmaligen Zuschuss auf positive, gebuchte Entwicklungsausgaben bei nativen und ROW-Vereinen, vergleichbare Grenzen und keine Zahlung bei fehlendem Aufwand.

`funding-browser.cjs --multiple-windows` bestand in Chromium und WebKit. Beide Fenster griffen auf dieselbe Förderzusage zu, der erste Bauauftrag wurde gespeichert und das veraltete Fenster konnte diese Speicherung nicht überschreiben. Ein drittes Fenster bestätigte nach Wiederöffnung einmal 80.000 € Zuschuss und einmal 1.420.000 € Eigenanteil.

`migration.cjs` bestand in Chromium und WebKit auf einer unabhängigen 4300-Karriere mit der nachgereichten Originaldatenbank 2.0.3. Geprüft sind getrennte Speicher, JSON-Import und bytegleiche fachliche Spielstandbereiche einschließlich Finanzen, Spieler, Vereine, Spielplan, Taktik, Sponsoren und Personal. Beim Öffnen entstanden keine rückwirkenden Förderangebote.

Die Updateprobe in Chromium bestand mit vier neutralen Pakettypen, Offline-Reparatur, beschädigtem Download, simuliertem Schreibfehler, zweitem Fenster, neuem Cache und Offline-Neustart. In WebKit bestand zunächst die Offline-Reparatur. Die injizierte Schreibstörung wurde erkannt, der Dialogstatus blieb bis zum Testtimeout auf „Spielstand wird gesichert“. Vor der Bewertung folgt eine Wiederholung mit protokolliertem synchronem Speicherhinweis. Physische iPhone-Prüfungen sind offen.

Der WebKit-Nachtest bestand vollständig. Die Testautomation erfasste den synchronen Speicherhinweis direkt, während die Anwendung den simulierten Speichervorgang und die Installation abbrach. Nach Beseitigung der Störung bestand der Wechsel mit erneuter Offline-Wiederaufnahme derselben Karriere und identischen Prüfsummen für alle vier neutralen Pakettypen. Der frühere Timeout bleibt als Testlauf dokumentiert.

Die neuen Aktionen im Posteingang und auf der NLZ-Seite lagen in Chromium und WebKit bei 320, 390, 430, 768, 1280 und 1440 CSS-Pixel innerhalb des Viewports. Schaltflächen und Seiten hatten keinen horizontalen Überlauf. Bei 390 CSS-Pixeln bestätigten beide Engines Annahme, Auszahlung und Wiederaufnahme. Physische iPhone-Prüfungen stehen weiter aus.


Eine separat kopierte persönliche 4.2.3-Karriere bestand den lokalen Import und tatsächlichen Offline-Neustart in Chromium und WebKit. Simulationsdatum, Vereine, Spieler, Vertragsdaten, Finanzen, Taktik, Termine und die im Export enthaltene Datenbank stimmten. Die Quelldatei und die verwendete Eingabekopie waren nach dem Test weiterhin bytegleich. Die Ergebnisse enthalten keine persönlichen Details.

Bei der Kontrolle der Auslieferungskennungen fiel eine veraltete Versionsantwort im Service Worker auf. Die Startseite und die Speicherkennungen meldeten bereits 4301. Die Worker-Antwort und der Cache-Stand sind korrigiert. Der gezielte Versions- und Update-Nachtest für den neuen Worker läuft. Die gepinnte Saisonmessung blockiert den Service Worker und bleibt für den unveränderten Simulationscode gültig.

Beim Quellabgleich wurde festgestellt, dass der frühere Kandidat den veränderlichen Zufallsstand für Nationaltrainerangebote als Förderseed nutzte. Der Kandidat `dfd410e` hält einen eigenen, einmal festgelegten Karriere-Seed. Der Browserfall prüft, ob eine Änderung des Nationaltrainer-Seeds den gleichen Förderentscheid beeinflusst. Dieser Nachtest läuft zusammen mit dem Worker-Nachtest am neu gepinnten Kandidaten.

Die statische Prüfung bestätigte 36 SHA-256-Einträge des Offline-Manifests für den Kandidaten `dfd410e` sowie Testpfad, PWA-ID, Test-Build und Versionsantwort des Workers. Chromium bestand den Browser-Nachtest für den stabilen Förderentscheid, sechs Breiten, Einmalbuchung bei zwei Fenstern und den Updatepfad am neuen Pin. Der gezielte Transfer-Nachtest in Chromium bestand Kauf, Verkauf, Verlängerung, Leihe, Doppelklick und Wiederöffnung. Die entsprechenden WebKit-Prüfungen laufen.

Der abschließende Transfer-Nachtest für `dfd410e` bestand auch in WebKit. Der Förderentscheid im Posteingang blieb bei geändertem Nationaltrainer-Seed stabil und bestand in Chromium und WebKit mit sechs Breiten. In Chromium sind auch die beiden konkurrierenden Fenster und der neue Worker-Status bestätigt. Ein lokales Chromium-Update mit Originaldatenbank 2.0.3 und Grafikpaket 1.4 sowie neutralem Sound- und Stadionpaket behielt sämtliche Paketprüfsummen bei der Offline-Wiederaufnahme bei.

Die separate Fortsetzung des 4300-Referenzfalls mit Seed 4319 aus einem Browserneustart erreichte den nächsten Saisonabschluss. Der direkte Gleichlauf mit dem durchgehenden Referenzprozess scheiterte. Der erste beobachtete Ergebnisunterschied trat im Oktober der zweiten Saison auf und wirkte sich auf den Saisonabschluss aus. Beim separaten Import eines abgeschlossenen Prüfstands stimmten die geprüften gespeicherten Felder in Build 4300. Die Ursache der unterschiedlichen späteren Simulationsfolge ist noch offen. Für die verlängerte Matrix müssen beide Varianten an denselben Saisonübergängen neu öffnen. Der neutrale Nachweis dieser Prüfmethodik und der Importtest in Build 4301 laufen.

Der Import eines abgeschlossenen 4300-Prüfstands in 4301 bestand in Chromium mit Originaldatenbank. Die fachlichen Felder einschließlich ROW-Bestand, Saisonplan, Finanzen, Nationalmannschaftskontext und Karrierehistorie stimmten. Die Mehrfensterprobe beim Förderauftrag bestand für `dfd410e` auch in WebKit.

Der künstliche Schreibfehler führte in WebKit am Kandidaten `dfd410e` mit Originalpaketen erneut zu einem festhängenden Speicherstatus. Ein weiterer Lauf mit neutralen Paketen zeigte denselben Fehler. `8d271c5` fordert den Abbruch der IndexedDB-Transaktion an und beendet den Speicherversuch anschließend sofort als fehlgeschlagen, wenn der Schreibaufruf synchron abbricht. Die reguläre erfolgreiche Buchung und der Schutz bei veralteten Fenstern laufen über ihre bestehenden Pfade. Vor einem Update muss die Browserprobe bestätigen, dass die App auch ohne verspätete Abbruchbenachrichtigung blockiert und nach Wiederherstellung korrekt weiterarbeitet. Die Korrektur berührt keine Finanz- oder Simulationsformel.

Die Updateprobe am Pin `8d271c5` ist in Chromium und WebKit bestanden. Der Test ließ die Abbruchbenachrichtigung bei der absichtlich fehlgeschlagenen Transaktion aus und erfasste beide synchronen Speicherhinweise getrennt von der Update-Anzeige. Das Update wurde gesperrt. Nach Entfernen der Störung konnte es aktiviert werden. Offline-Neustart, fachliche Karrieredaten und Prüfsummengleichheit der vier Pakete einschließlich Originaldatenbank 2.0.3 und Originalgrafik v1.4 wurden bestätigt. Sound- und Stadionpaket waren neutral.


Wiederaufnahme am 29.12.2026 auf Remote-Stand `e9cb0dc`: `finance-audit.cjs`, `fan-funding.cjs` und `ai-funding.cjs` bestanden. Für den gepinnten Kandidaten `8d271c5` stimmen alle 36 Offline-Dateihashes, die Worker-Version 4.3.1, die isolierte Manifest-ID und der Cachepräfix. Die private Paarmessung wurde neu gestartet, weil die bisherigen Rohdaten und Prüfstände dieser Phase in der aktuellen Cloud-Umgebung fehlten. Die ältere 4.3.0-Matrix und die vorhandenen 4301-Browsernachweise bleiben erhalten. Ergebnisse der neuen Paarmessung stehen aus.

Prüftechnik am Stand `6bd0756`: Der verlängerte Runner übernahm den dritten Saisonprüfstand eines abgeschlossenen Referenzprofils bytegleich. Eine fehlende Gegenvariante wurde abgelehnt. Ein tatsächlicher Teilprüfstand des kompakten Kandidatenlaufs wurde ohne Schreibergebnis für einen unsymmetrischen Neustart abgelehnt. Das neue Auswerteprogramm erkannte in einer neutralen Testprobe genau die drei erweiterten Paare und ihre Neustartgrenzen. Diese Ergebnisse betreffen den Testablauf. Die Finanzmessung bleibt davon getrennt.

Die ersten zwei vollständigen Profilpaare haben jeweils drei Saisons je Variante, identische Startbedingungen und keine protokollierten Browserfehler. Beide Kandidaten-Prüfstände bestanden `audit-finance-checkpoints.cjs` mit jeweils 881 gültigen Kontoständen, getrennten nationalen und ROW-Abrechnungen, eindeutigen Saisonbuchungen und eingehaltenen Förderobergrenzen. In der dritten Saison fanden tatsächliche KI-Auszahlungen in beiden Beständen statt. Ein Referenzprüfstand mit abweichendem Kernel wurde vom Kandidaten-Audit erwartungsgemäß abgelehnt. Sechs Profilpaare und die verlängerten Läufe sind offen.

Ein zusätzlicher Wiederaufnahmetest hinterließ absichtlich einen unvollständigen Langzeitbericht ohne Saisonprüfstand. Der Starter übernahm den geprüften kompakten Saison-3-Stand bytegleich. Ein zweiter Aufruf ließ den übernommenen Prüfstand unverändert.

Der strenge kompakte Paarvergleich (`--matched-strategies --require-complete`) und das Finanz-Audit für alle acht Kandidatenprüfstände sind bestanden. Die Rohberichte verbleiben privat. Die verlängerte Prüfung ist gestartet. Das Ergebnis des kompakten Audits allein erfüllt die langfristigen Abnahmekriterien noch nicht. [Finanzanalyse](FINANZANALYSE.md)
