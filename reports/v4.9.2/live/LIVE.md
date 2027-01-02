# LIVE 4.9.2 / Build 4902 – 02.01.2027 MEZ
Michi hat 4.9.2 ausdrücklich für LIVE freigegeben. Keine Folgeentwicklung.

## Identität und Absicherung
- Vorversion LIVE 4.9.1: `f9f996e89c091cd6c938545430d481fed4e3793f`. Rückfallbranch `backup/live-v4.9.1-before-v4.9.2` exakt darauf gesichert. Archiv `30129001625b1fb723217492e6154369d71db6cd`, SHA-256 `fcd88757a28914361e6a025dd52581c125e5946c3cc9eff1646976f7d868d5ce`. Bisherige Programmdateien bytegleich bestätigt; vier neutrale Muster-ZIPs separat mit 4902-Kopie bytegleich.
- Geprüfter TEST-Code `7a548fc4ba0ed7dbc6c1e53caf63bf7509d328dc`, Archiv `c103b107d6a1d8a156f8374f420ebb11e878822a`, SHA-256 `21390ab49cf117e642a3e872adaaf4e4080230c671eb9349954b008cf203c95a`; alle 186 Kandidatendateien exakt mit Archiv abgeglichen. Der unabhängige HTTPS-TEST-Abgleich war laut TEST-Bericht erfolgreich trotz rotem projektweiten Workflow (503 älterer Versionen).
- LIVE-Commit `7fee98b686ad2c252b78b49bbfe3f96fdf6132b7`, Tree `d7be0906ad35ae0fa7f4c069817252da4686064c` (lokal/remote identisch), Worker-Revision `6b9c5fe7d4b7c40e`, 184 Worker-Ressourcen. LIVE-Speicher `fcm27-live-4`, `fcm27-live-4-packages`, Scope /FCM/, installierte Manifest-ID ./start.html unverändert. Alle 140 freigegebenen WebP unverändert. JavaScript-Syntax bestanden. TEST-Sicherheitsprüfung redigiert ohne Treffer; keine privaten Materialien übernommen.
- LIVE-Umstellung nur Kanal/Version, Speicherkennung, Manifest, Hilfetext, Pfad zu neutralen Musterpaketen und Worker-Hashes; genaue Zielkennung bei Update erforderlich, Altprotokoll-Sonderfall 4900 entfällt. Keine Änderung der Spiellogik über TEST-Code hinaus. Muster-ZIPs unverändert in `muster-v4901/`, außerhalb des Workers.

## Lokale LIVE-Migration
Tatsächlicher LIVE-Stand 4901 → 4902 unter /FCM/ auf isolierten Browserprofilen. Playwright 1.62.1, Chromium 151.0.7922.34 und WebKit 2336. Neutraler Spielstand, vier unabhängige neutrale Pakete und unabhängiger JSON-Export/Import. Offline-Reparatur, beschädigter Download, simulierter Schreibfehler und konkurrierender Tab sperren Installation. Direkte manuelle Installation über 4901, Wiederöffnung, Spielstand- und Paketdatenvergleich, fremder Cache erhalten und Offline-Wiederaufnahme in beiden Browsern bestanden.
chromium Kein Update und Offline-Reparatur geprüft.
chromium Defekter Download und Speicherfehler abgefangen.
chromium LIVE 4902 activated
{"engine":"chromium","withinBuild":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":false,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}
webkit Kein Update und Offline-Reparatur geprüft.
webkit Defekter Download und Speicherfehler abgefangen.
webkit LIVE 4902 activated
{"engine":"webkit","withinBuild":true,"packages":4,"updateCheck":true,"corruptionRejected":true,"missingAbortEvent":true,"saveFailureRejected":true,"otherTabRejected":true,"successfulReload":true,"offline":true}

Erster Chromium-Lauf: Prüfskript fragte Worker während Navigation ab. Versionsanzeige und Worker-Bereitschaft vor Abfrage abgewartet, vollständiger erneuter Lauf bestanden. Kein Spielfix nötig. Kein echtes iPhone, persönliche Karriere oder Originalpaket getestet. Keine erneute Langzeitsimulation.

## Fachliche Grenzen
[TEST-Bericht](../TESTBERICHT.md) und [Saisonprofile](../SAISONPROFILE.md) sind maßgeblich. Fitnessdarstellung/Reservetabelle und internationale Modellkorrekturen (lange Ligen, Empfängerfenster, nächste vollständige Saison nach Dezemberabschluss) technisch geprüft; eigenständige nationale Saisonabschlüsse, Vertrags-/Finanzfolgen des überbrückten Halbjahres, alle Wettbewerbsformate und vollständige Spielberechtigung sind nicht abgenommen. Keine rückwirkende Reparatur bereits zurückgesprungener Spielstände. Bekannter künstlicher WebKit-WAV-Decoderfehler bleibt dokumentiert. Persönliche iPhone-Abnahme offen.

## Öffentliche Auslieferung – erfolgreich
[GitHub Pages Lauf 53220826646](https://github.com/rublmc/FCM/actions/runs/53220826646) abgeschlossen, success; Head `7fee98b686ad2c252b78b49bbfe3f96fdf6132b7`. HTTPS: 190/190 Dateien inkl. Einstieg, Worker und vier neutralen Mustern byteidentisch. Chromium und WebKit über HTTPS mit neutraler Karriere, manueller Updatesuche, Offline-Handbuch (26 Kapitel), 140 offline dekodierten WebP (2.997.216 Bytes), vier einzelnen Muster-ZIP-Downloads bestanden. Chromium ohne Installierbarkeitsfehler. Alter Updateaufruf ohne Zielkennung abgewiesen. WebKit-Netztrennung durch lokalen Proxy, Cache-Antwort 200. LIVE- und TEST-Head erneut abgeglichen.

## Archiv
Programm-ZIP enthält alle LIVE-Dateien einschließlich vier neutraler Muster sowie aktuelle KI-Übergabe und versionierte Berichte. Keine privaten Pakete oder Spielstände. SHA-256 separat neben dem ZIP; historische Archive unverändert.
