# Prüfbericht Revision 4701f
Basis 1dc7e53 einschließlich der dort nachgewiesenen Einzelrotation, Altlehrgänge, Mehrfenstersperre, Paket- und Updateprüfungen. Keine vollständige Wiederholung. 4701f läuft mit eigenem Speicher. Vorhandene Karrieren nur als Kopie über die bestehende JSON-Funktion übernehmen.

## Neue Nachweise
Befehle aus dem Projektstamm. Temporäres Verzeichnis mit Platz für Browserprofile verwenden. Lokale statische Bereitstellung des Kandidaten unter http://127.0.0.1:8471/test-v4701f/ und des Zwischenstands unter test-v4701. PW und WK bezeichnen vorhandenes Playwright bzw. den WebKit-Launcher. bash reports/v4.7.1/final/run.sh TESTNAME chromium bzw. webkit. Nur neutrale Fixtures, keine Protokolle privater Daten.

- node reports/v4.7.1/final/season.mjs. Alle 42 Registrierungsintervalle inklusive Tagen unmittelbar davor und danach bestanden.
- roll in beiden Browsern. DE, BR, US Spielzeiten mit Restspielverarbeitung und Wiederöffnen, siehe SAISON.md.
- safety in Chromium. Alle 20 tatsächlich angebotenen Länder im neutralen Prüfstand haben ein Profil. Zusätzlich SC als Reserveprofil. In laufender Karriere ohne Profil bleiben Spieltage und Datum erhalten. Ungültige Bild-ID zeigt Symbol ohne Bildabruf.
- contracts in Chromium. Angestellter Co-Trainer verlängert bei laufendem Kurs. Entlassung und Neueinstellung ohne Übertrag. Grenzüberschreitender Vorvertrag, Speichern, Laden und einmaliger Vollzug am richtigen Tag.
- node reports/v4.7.1/final/conflicts.cjs chromium. Testspiel, Doppelbelegung, spätere Nationalspielüberschneidung, kostenlose Absage sowie Kalenderjahresrhythmus. Ergänzt die frühere Vertretungsprüfung.
- visits in Chromium und WebKit. Kostenpflichtiger Sprachkurs nachmittags mit Trainingsvertretung, paralleler Lehrgang vormittags, Doppeltipp abgefangen, späteres Nationalspiel verschiebt den bezahlten Termin kostenlos. Privater Sponsor mit gültigem Vertrag, keine zusätzliche Zahlung. Acht Rollen über Buchungs- und Abschlussfunktion, je einmalige Vereinsabbuchung. Abgelöster Mitarbeiter und veraltete Buchung abgewiesen. Fehlendes Bild entfernt. Ruhestand mit JSON-Download, Wiederimport und Öffnen einschließlich Präsenz und Personal. Neutraler Prüfstand, Uhr und Termine isoliert vorgespult. Keine echte iPhone-Prüfung.
- Neue Kursdialoge, Kalenderwoche und Immobilien bei 320/375/390/430 und 1280 px auf Seitenbreite, Dialoge und Schaltflächen geprüft. Sichtprobe [Kurs](praesenz.jpg), [Termine](termine.jpg). Die vielen gleichzeitigen Einträge im zweiten Prüfstand entstehen durch im Test vorgezogene Personalabschlüsse.
- balance in Chromium. Fünf isolierte Profile und 850 vereinfachte Spiele, siehe BALANCE.md. Zeitmessungen und Lighthouse in PERFORMANCE.md.

## Grenzen
Kein vollständiger Freigabenachweis für alle Kombinationen. Keine neuen Tests aller Spielerwechsel, konkreter nationaler Turnierverläufe, sämtlicher internationalen Leih- und KI-Konstellationen, langfristiger Weltwirtschaft, realer mehrjähriger Trainerwechsel mit Rückkehr, sämtlicher kontextabhängiger Ausreden, aller Altstände und jeder möglichen Geräte-/Dialogkombination. Einzelrotation aus Paket 72 unverändert. Kein gesonderter Präsenzkurs für Rollen ohne fachliches Wirkungsmodell. Persönliche Treffen werden im Kalender eines gültigen aktuellen Vertrags gebucht. Wie zuvor müssen vor einem Arbeitgeberwechsel offene Agenda-Einträge bearbeitet werden. Kein neues KI-System. Kein physisches iPhone. Die vollständige Bildabnahme ist blockiert.

## Werkzeuge
Node 24.22.3, Playwright 1.57, Chromium 156.0.8078.79, WebKit 2227, Lighthouse 13.9.1 lokal, Gitleaks 8.30.1 redigiert. CDP für Chromium-Installierbarkeit. Vorhandene Ponytail-Regeln, keine zusätzlichen Hooks, keine Fremdskills und daher kein SkillSpector. Keine Spielabhängigkeit oder kostenpflichtige Einrichtung. Volles Arbeitslaufwerk durch getrennte temporäre TEST-Kopie aufgefangen.
