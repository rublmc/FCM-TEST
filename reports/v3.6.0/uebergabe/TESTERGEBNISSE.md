# Testergebnisse

Ausgangsstand durch GitHub-Ref und die tatsächlich erreichbare Pages-Startseite verifiziert. Die geerbten Nachweise stehen in reports/v3.5.0. Darin enthalten sind der ursprüngliche Soundtest, der reproduzierbare Kernvergleich und der Fünfjahreslauf. Änderungen und neue Testergebnisse werden paketweise ergänzt.

A: BASE=http://127.0.0.1:3600/ node reports/v3.6.0/stadium-test.cjs chromium bzw. webkit. Beide bestanden. Screenshot visuell geprüft. Zusätzliche Ausbaustufen, Touch auf einem physischen Gerät und Vergleichsmessungen sind offen.

B/C: layout.cjs in beiden Browsern über 15 Routen und sämtliche geforderten Größen, 0 horizontal überbreite Elemente in den vermessenen Zuständen. Erste Läufe deckten überstehende Beträge und Nachwuchsaktionen auf; behoben durch gruppierte Tabellenzeilen und korrigierte Grid-Breiten. presentation.cjs in beiden Browsern prüft Geldbeispiele, Kalendergrenzen, Abzeichen statt Namen, kompakte Kaderzeilen, Trainingsflaggen, Attribute sowie das Fehlen der beiden entfernten Taktikaktionen.

D: national-path.cjs in beiden Browsern. Kontrolliert vorbereitetes Nationaltrainerangebot, danach regulärer Karrierefortschritt, Aufstellung, ein tatsächlich gespieltes sowie ein regulär berechnetes Länderspiel, Rückkehr zum eigenen Verein mit dem bisherigen Kapitän und identischer Wiederaufnahme. office-data.cjs in beiden Browsern. BR erhalten, Stärke 7,8 unverändert, Datenbank nach Neustart wieder geladen, Presse, Chronik und Terminweiterleitung geprüft. Der erste Chroniktest prüfte per mehrdeutigem Textselektor drei vorhandene Filtergruppen gleichzeitig; der Einzeltest wurde auf die geöffnete Gruppe eingegrenzt und bestanden.
