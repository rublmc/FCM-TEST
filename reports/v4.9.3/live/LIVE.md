# LIVE 4.9.3 / Build 4903 – 02.01.2027 MEZ
Michi hat 4.9.3 ausdrücklich für LIVE freigegeben. Keine Folgeentwicklung.

## Identität und Absicherung
- Vorversion LIVE 4.9.2: `7fee98b686ad2c252b78b49bbfe3f96fdf6132b7`. Rückfallbranch `backup/live-v4.9.2-before-v4.9.3` exakt darauf gesichert. Archiv `751743880e0e1ff0f00ed029bbd72f6c28f3af31`, SHA-256 `a15880eab21c167dc37ad3d6da1c9d6b7ca81a8c95ace4cb6c3d5d33550eb34b`. Alle bisherigen LIVE-Dateien einschließlich vier neutraler Muster-ZIPs bytegleich bestätigt.
- Geprüfter TEST-Code `a10fbce4fd0a40b116375f920cf9d24a8e2dac4f`, Archiv `99daac7af17cabbdd22fc3781076460568e4e36f`, SHA-256 `953f583ee069956c8458308fac63822716656ff241251463394b32cc48a52457`. Alle 186 Kandidatendateien exakt mit Archiv abgeglichen. Der unabhängige HTTPS-TEST-Abgleich war laut TEST-Bericht erfolgreich, ebenso abschließender Workflow 53260930588.
- LIVE-Commit `eb63c5aa5f064210683017216e5ee0fcc5649413`, Tree `5b993696c9204537d0b64edbed4a8157725aecf1`, Worker-Revision `795b79ffb28718ad`, 184 Worker-Ressourcen. LIVE-Speicher `fcm27-live-4`, `fcm27-live-4-packages`, Scope /FCM/, installierte Manifest-ID ./start.html unverändert. Alle 140 freigegebenen WebP unverändert. JS-Syntax bestanden. TEST-Sicherheitsprüfung redigiert ohne Treffer; keine privaten Materialien übernommen.
- LIVE-Umstellung nur Kanal/Version, Speicherkennung, Manifest, Hilfetext, Pfad zu neutralen Musterpaketen und Worker-Hashes; genaue Zielkennung bei Update erforderlich. Keine Änderung der Spiellogik über TEST-Code hinaus. Muster-ZIPs unverändert in `muster-v4901/`, außerhalb des Workers.

## Lokale LIVE-Migration
Tatsächlicher LIVE-Stand 4902 → 4903 unter /FCM/ auf isolierten Browserprofilen. Playwright 1.62.1, Chromium 151.0.7922.34 und WebKit 2336. Neutraler Spielstand, vier unabhängige neutrale Pakete und unabhängiger JSON-Export/Import. Zwei synthetische Termine im alten Format am/pm aus einer neutralen JSON-Kopie in 4902 importiert, danach mit tatsächlich gespeichertem Spielstand verglichen. Offline-Reparatur, beschädigter Download, simulierter Schreibfehler und konkurrierender Tab sperren Installation. Direkte manuelle Installation über 4902, Wiederöffnung, Spielstand- und Paketdatenvergleich einschließlich Agenda, Personal, Karriere und Sponsoren, Anzeige des Abendfensters, fremder Cache erhalten und Offline-Wiederaufnahme in beiden Browsern bestanden.
chromium Kein Update und Offline-Reparatur geprüft.
chromium Defekter Download und Speicherfehler abgefangen.
chromium LIVE 4903 activated
chromium Kalender: zwei Alteinträge gespeichert, Abendfenster verfügbar.
{"engine":"chromium","withinBuild":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":false,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}
webkit Kein Update und Offline-Reparatur geprüft.
webkit Defekter Download und Speicherfehler abgefangen.
webkit LIVE 4903 activated
webkit Kalender: zwei Alteinträge gespeichert, Abendfenster verfügbar.
{"engine":"webkit","withinBuild":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":true,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}

Erster Versuch einer neutralen Terminbuchung ohne geeignete Vertretung lieferte keinen Vorschlag. Stattdessen unabhängige alte JSON-Kopie mit zwei synthetischen Terminen verwendet. Kalender nach Upgrade mit explizit geöffneter Karriere geprüft; vollständige Wiederholung in beiden Browsern bestanden. Keine Änderung am Spielcode, keine Lockerung von Speicher-/Updateprüfungen. Kein echtes iPhone, persönliche Karriere oder Originalpaket getestet. Keine erneute Langzeitsimulation.

## Fachliche Grenzen
[TEST-Bericht](../TESTBERICHT.md) und [Kalender](../KALENDER.md) maßgeblich. Drei Tageszeitfenster, Konflikte, Alttermine, Vertretung und Kurspräsenz, Speicher/Handbuch, Live-Fitness, fünf repräsentative Länderwechsel geprüft. Unbekannte Anstoßzeiten bleiben sicherheitshalber ganztägig gebunden; keine erfundenen Uhrzeiten. Keine separaten Länderabschlüsse, vollständige internationale Wettbewerbsprüfung oder Änderung der Fitness-/Trainingsmechanik. Offene internationale Profilgrenzen aus 4.9.2 und künstlicher WebKit-WAV-Decoderfehler bleiben dokumentiert. Persönliche iPhone-Abnahme offen.

## Öffentliche Auslieferung – erfolgreich
[GitHub Pages Lauf 53291099876](https://github.com/rublmc/FCM/actions/runs/53291099876) abgeschlossen, success; Head `eb63c5aa5f064210683017216e5ee0fcc5649413`. HTTPS: 190/190 Dateien inkl. Einstieg, Worker und vier neutralen Mustern byteidentisch. Chromium und WebKit über HTTPS mit neutraler Karriere, manueller Updatesuche, Offline-Handbuch (26 Kapitel), 140 offline dekodierten WebP (2.997.216 Bytes), vier einzelnen Muster-ZIP-Downloads bestanden. Chromium ohne Installierbarkeitsfehler. Alter Updateaufruf ohne Zielkennung abgewiesen. WebKit-Netztrennung durch lokalen Proxy, Cache-Antwort 200.

## Archiv
Programm-ZIP enthält alle LIVE-Dateien einschließlich vier neutraler Muster sowie aktuelle KI-Übergabe und versionierte Berichte. Keine privaten Pakete oder Spielstände. SHA-256 separat neben dem ZIP; historische Archive unverändert.
