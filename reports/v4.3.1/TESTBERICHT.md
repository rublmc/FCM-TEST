# Prüfbericht · 4.3.1 TEST · Build 4301

Ausgangsnachweise aus [4.3.0](../v4.3.0/TESTBERICHT.md) wiederverwendet. Neue Nachweise werden je Teststand ergänzt. Die Abnahme von 4301 steht aus.

29.12.2026. `finance-audit.cjs` bestätigt den Ausgangsfehler der Leihgehaltsreserve und die korrigierten Anteile beider Vereine bei Leihende und erneuter Leihe. `fan-funding.cjs` bestätigt Obergrenzen, Mittelbindung, historischen Liquiditätsabgleich sowie Sperren bei Schuldverpflichtungen, reichem Verein, Trainerwechsel, falschem Projekt, Ablehnung, Auszahlung und Ablauf.

`funding-browser.cjs` bestand in Chromium und WebKit mit neutralen Daten. Das Postfach zeigte genau ein Angebot. Annahme veränderte keine freie Liquidität. Erst der Bauauftrag verbuchte einmal den Eigenanteil. Ein zweiter Bauversuch und erneutes Öffnen änderten Betrag oder Förderstatus nicht. Das Testprofil verwendete vorbereitete Historien und einen reproduzierbar geeigneten Förderentscheid. Dies ist ein Funktionsnachweis und keine Langzeitfrequenzmessung.

`finance-sample.cjs` importierte die Originaldatenbank 2.0.3 in Chromium und maß die TV-Kalibrierung bei mittlerem Rang. 350 Vereine in 21 Erstligen, Median auf der Untergrenze in 17 Ligen. Einzelwerte verbleiben privat.

Der gezielte neutrale Test `ai-funding.cjs` bestätigt einmaligen Zuschuss auf positive, gebuchte Entwicklungsausgaben bei nativen und ROW-Vereinen, vergleichbare Grenzen und keine Zahlung bei fehlendem Aufwand.

`funding-browser.cjs --multiple-windows` bestand in Chromium und WebKit. Beide Fenster griffen auf dieselbe Förderzusage zu, der erste Bauauftrag wurde gespeichert und das veraltete Fenster konnte diese Speicherung nicht überschreiben. Ein drittes Fenster bestätigte nach Wiederöffnung einmal 80.000 € Zuschuss und einmal 1.420.000 € Eigenanteil.

`migration.cjs` bestand in Chromium und WebKit auf einer unabhängigen 4300-Karriere mit der nachgereichten Originaldatenbank 2.0.3. Geprüft sind getrennte Speicher, JSON-Import und bytegleiche fachliche Spielstandbereiche einschließlich Finanzen, Spieler, Vereine, Spielplan, Taktik, Sponsoren und Personal. Beim Öffnen entstanden keine rückwirkenden Förderangebote.

Die Updateprobe in Chromium bestand mit vier neutralen Pakettypen, Offline-Reparatur, beschädigtem Download, simuliertem Schreibfehler, zweitem Fenster, neuem Cache und Offline-Neustart. In WebKit bestand zunächst die Offline-Reparatur. Die injizierte Schreibstörung wurde erkannt, der Dialogstatus blieb bis zum Testtimeout auf „Spielstand wird gesichert“. Vor der Bewertung folgt eine Wiederholung mit protokolliertem synchronem Speicherhinweis. Physische iPhone-Prüfungen sind offen.
