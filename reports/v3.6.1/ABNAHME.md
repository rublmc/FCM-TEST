# FC MANAGER 27 · 3.6.1 TEST

**Technischer Prüfkandidat für Michi.** Keine persönliche Abnahme, keine Live-Freigabe. Die [Roadmap](../../FCM_ROADMAP_BIS_4.0.0.md) enthält den Verlauf. Alle Tests nutzten neu erzeugte Testkarrieren oder deren Exporte.

[Testversion öffnen](https://rublmc.github.io/FCM-TEST/test-v3601/) · [Übergabe, Sicherung und iPhone-Prüfliste](UEBERGABE.md)

Der öffentliche Link lieferte HTTP 200. Chromium und WebKit legten jeweils eine Testkarriere an und öffneten denselben Verein offline. Der WebKit-Schalter für simulierten Netzausfall brach selbst die Navigation mit einem internen Fehler ab. Deshalb wurde beim erfolgreichen Test die lokale Verbindung zur HTTPS-Adresse nach dem Laden getrennt, ein nicht gespeicherter Abruf schlug fehl und der Service Worker lieferte die Startseite mit HTTP 200. Der Chromium-Privatmodus meldete die erwartete Installationssperre. Im separaten regulären Testprofil waren Manifest und Installierbarkeitsprüfung fehlerfrei. [HTTPS](tests/https.log) · [Chromium](tests/pages-chromium.log) · [WebKit](tests/pages-webkit.log) · [Installierbarkeit](tests/install.log)

## Einzelprüfung

A, B und C liefen mit Playwright in Chromium und WebKit, 390 × 844 CSS-Pixel. D nutzte zusätzlich den Canvas-Test. Die [Screenshots](screens) vergleichen Chromium mit 3.6.0. Bei langen Inhaltsaufnahmen ist die feste Navigationsleiste teilweise ausgeblendet. Turnier, Transfer und Nachrichten sind kontrollierte Testdaten.

| Punkt | Befund und Test |
|---|---|
| P01 | Bestanden. Spieler von Feldplatz 1 auf 10 versetzt. Anzeige gegen calculateSlotEffectiveRating für jeden besetzten Platz in 13 Formationen und nach Live-Wechsel geprüft. Auf zwei Nachkommastellen gerundet, Simulation unverändert. |
| P02 | Bestanden. Nummer, Nachname, Grünwert und Positionen im Bild, keine Überschneidungen der getesteten Schaltflächen. Sehr lange Namen können abgekürzt erscheinen, vollständig im zugänglichen Namen. |
| P03 | Bestanden. Sieben statt fünf Teams im Test mit 18 Vereinen. |
| P04 | Bestanden. Header entspricht formatiertem Simulationsdatum. |
| P05 | Bestanden. Markierung nach kontrolliertem Wechsel des Simulationsdatums um einen Tag aktualisiert. |
| P06 | Bestanden. Übersicht ohne Einheiteneditor, Montagvormittag im Plan auf frei gesetzt. |
| P07 | Bestanden. Keine bloßen Codes in den getesteten Optionen, Nationalitätsfilter DE auswählbar. |
| P08 | Bestanden. 20 nominierte Spieler, EM-Qualifikation und Turnier geprüft. |
| P09 | Bestanden. Ligatabelle mit 18 Einträgen, Wappen und kompakten Spalten. |
| P10 | Bestanden. Auswahl gegen aktuelle Liga und Pokalteilnehmerlisten verglichen. Nationalteams weiter im eigenen Reiter. |
| P11 | Bestanden. Zusätzliche Auswahl unter Tabelle, Testtorschütze unter Pokalspielplan. Nur gespeicherte Torereignisse sind auswertbar. Namensgleichheit im selben Verein ohne historische ID bleibt eine Grenze. |
| P12 | Bestanden. Jugendtabelle mit Flaggen und Vertragsaktion im mobilen Layout geprüft. |
| P13 | Bestanden. 85.500.000 Euro als 85,5 Mio. € angezeigt. Exaktbetrag als Titel und zugängliche Beschriftung. |
| P14 | Bestanden. Trainerstation mit Saison, Zeitraum und Bilanz in der schmalen Ansicht. |
| P15 | Bestanden. Handlungsaufforderung zuerst, Spielerfilter, gelesene Nachricht gelöscht, beide ungelesenen erhalten, Aktion nach Neusortierung geöffnet. |
| P16 | Browserprüfungen bestanden. Sechs Vergleichsgrößen in Übersicht und Drehansicht. Sieben Profile mit Dach-, VIP-, Stehplatz- und Bauvarianten. Drehung und Stopp in beiden Engines, 55 Öffnungen pro Engine. iPhone-Leistung offen. |
| P17 | Signaltest mit neutraler Mono-MP3 bei 24 kHz und 19,68 s über die Schleifengrenze. 650 ms Überblendung und Torereignis. Details unten. Persönlicher Hörtest und iOS-Unterbrechungen offen. |
| P18 | Bestanden. Zehn Bankzeilen unter dem Feld, anschließend Taktik. Wechsel per Feld- und Bankauswahl ausgeführt und Wechselzähler geprüft. |
| P19 | Bestanden. Note und Fitness gleichzeitig sichtbar. Unter 15 Einsatzminuten fehlt nach Kernregel die Note. Ohne gespeicherten Zufallsanteil zeigt die Vorschau die vorhandene Formel mit neutralem Anteil. Die Endnote kann abweichen. |
| P20 | Bestanden. Zweiter Aufruf vor Anpfiff und in der Halbzeit ohne Änderung von Auswahl, Motivation oder Halbzeitbonus. |

## Zusätzliche Prüfungen

- [Protokolle](tests) zu 3.6.1. Chromium prüfte Trainerabschluss mit allen vier Zieloptionen, Zielerreichung und Verfehlung, Vertragsablauf bei vier Präsidiumsstimmungen, Gehaltskürzung, Übergangsmandat, Sponsor- und Personalkosten. Dazu Torwart-Platzverweis mit Ersatz, ausgeschöpftes Kontingent, 100 entschiedene Elfmeterschießen, Kredit, aufgeschobener Transfer mit und ohne Deckung, Termin- und Budgetkonflikte, Nachwuchsausbau und Monatskosten.
- Nationaltrainerpfad mit Rückkehr zum Verein, EM und WM, EM-Finale mit Wiederaufnahme, Archiv und Kapitän. Ferner Presse, Chronik, Länderpaket, ungültiges ZIP, neutrale Testpakete und sieben Statistikansichten. Keine vollständige Kombinationsprüfung sämtlicher Zufallsereignisse.
- [Chromium](layout-chromium.json) und [WebKit](layout-webkit.json) prüften 15 Ansichten in acht Größen von 320 bis 1920 Pixeln, zusätzlich Unteransichten bei 320 und 390. Kein gemeldeter Überlauf im Prüfumfang. Die Tabellenprüfung B kontrolliert sichtbare Zellen zusätzlich.
- [Chromium-Profil](performance-chromium.json) und [WebKit-Profil](performance-webkit.json) zeigen bei 75.000 Plätzen Median 3,5 und 3 ms, P95 20,8 und 38 ms. Einzelne Ausreißer unter paralleler Last, insbesondere WebKit bei 40.500. Keine Garantie für reale Geräte.
- JSON-Kopien aus 2.3.3 und 3.6.0 geladen und wieder exportiert, Spieler, Taktik, Wettbewerbsplan, Training, Verwaltung und Originalexport verglichen. Chromium prüfte zwei Karrieren in einem Browserprofil, eigene Datenbanken samt Paketdaten, getrennte Worker und Caches, simuliertes Worker-Update und Offline-Start beider Versionen. Während des Updates bleibt der alte Cache bis zur Aktivierung bestehen. Beide Browser starteten die entpackte ZIP-Kopie nach Serverstopp erneut und öffneten den gespeicherten Verein.

## Wiederherstellung und Nachtest

Das [ZIP](../../backups/FC_Manager_27_v3.6.1.zip) enthält die Anwendung, keine Karrieren oder privaten Sounds. SHA-256 mit [Prüfsumme](../../backups/FC_Manager_27_v3.6.1.zip.sha256) abgleichen, entpackt in eigenem Verzeichnis per HTTPS oder localhost bereitstellen. Rückfall auf unverändertes candidates/v3.6.0 bei daa1f71. Vorher JSON exportieren, nur Kopien importieren. Websitedaten der gemeinsamen Domain nicht pauschal löschen.

Die Skripte verwenden Playwright, BASE als Serverwurzel mit test-v3600/ und test-v3601/. acceptance.cjs erhält Browser, Paketbuchstaben und optional before. Weitere Modi sind E und rare. neutral-mp3.py erzeugt mit ffmpeg ein separates Testpaket für AUDIO_FIXTURE. extract.cjs im Repository-Stamm nutzt acorn und eslint-scope, danach cache.py und backup.py im Stamm ausführen.

## Audio im Detail

Das Medienelement allein meldete unter WebKit Wiedergabe ohne zuverlässig beobachtbaren Übergang. Der finale Kandidat mischt den Beginn von 242 in das Ende des dekodierten Clips. Die Audio-Uhr wiederholt den Puffer ab Ende des eingemischten Anfangs. Der eingestellte Crossfade bleibt auf 800 ms und 10 % der Dauer begrenzt. Ohne passenden Audiokontext, bei Dekodierfehlern oder Dateien über 4 MB bleibt der Zwei-Player-Pfad mit nativer Schleife als Absicherung. Dieser Rückfallpfad ist unter WebKit nicht gleichwertig belegt.

Im Hauptpfad maßen die Tests 787 bzw. 791 nicht stumme Signalfenster am AudioBufferSourceNode in Chromium und WebKit. Ereigniston gestartet, Spielpause, Halbzeit, zweite Hälfte und künstlich suspendierter AudioContext geprüft. WebKit liefert nach Trennen des Knotens kein zuverlässiges ended-Ereignis. Deshalb wurden stop und disconnect am tatsächlichen Knoten sowie der Neustart geprüft. Kein Nachweis der physischen Lautsprecherausgabe, kein Zugriff auf den privaten Originalsound und kein Nachweis der exakten Ursache in der früheren Bildschirmaufnahme.

## Bildvergleich

| Bereich | 3.6.0 | 3.6.1 |
|---|---|---|
| P01-02 | [Vorher](screens/P01-02-vor.jpg) | [Nachher](screens/P01-02-nach.jpg) |
| P03-04 | [Vorher](screens/P03-04-vor.jpg) | [Nachher](screens/P03-04-nach.jpg) |
| P05 | [Vorher](screens/P05-vor.jpg) | [Nachher](screens/P05-nach.jpg) |
| P06 | [Vorher](screens/P06-vor.jpg) | [Nachher](screens/P06-nach.jpg) |
| P07 | [Vorher](screens/P07-vor.jpg) | [Nachher](screens/P07-nach.jpg) |
| P08-Quali | [Vorher](screens/P08-Quali-vor.jpg) | [Nachher](screens/P08-Quali-nach.jpg) |
| P08-Turnier | [Vorher](screens/P08-Turnier-vor.jpg) | [Nachher](screens/P08-Turnier-nach.jpg) |
| P08 | [Vorher](screens/P08-vor.jpg) | [Nachher](screens/P08-nach.jpg) |
| P09 | [Vorher](screens/P09-vor.jpg) | [Nachher](screens/P09-nach.jpg) |
| P10 | [Vorher](screens/P10-vor.jpg) | [Nachher](screens/P10-nach.jpg) |
| P11 | [Vorher](screens/P11-vor.jpg) | [Nachher](screens/P11-nach.jpg) |
| P12 | [Vorher](screens/P12-vor.jpg) | [Nachher](screens/P12-nach.jpg) |
| P13 | [Vorher](screens/P13-vor.jpg) | [Nachher](screens/P13-nach.jpg) |
| P14 | [Vorher](screens/P14-vor.jpg) | [Nachher](screens/P14-nach.jpg) |
| P15 | [Vorher](screens/P15-vor.jpg) | [Nachher](screens/P15-nach.jpg) |
| P16-105000-plan | [Vorher](screens/P16-105000-plan-vor.jpg) | [Nachher](screens/P16-105000-plan-nach.jpg) |
| P16-105000 | [Vorher](screens/P16-105000-vor.jpg) | [Nachher](screens/P16-105000-nach.jpg) |
| P16-24000-plan | [Vorher](screens/P16-24000-plan-vor.jpg) | [Nachher](screens/P16-24000-plan-nach.jpg) |
| P16-24000 | [Vorher](screens/P16-24000-vor.jpg) | [Nachher](screens/P16-24000-nach.jpg) |
| P16-3200-plan | [Vorher](screens/P16-3200-plan-vor.jpg) | [Nachher](screens/P16-3200-plan-nach.jpg) |
| P16-3200 | [Vorher](screens/P16-3200-vor.jpg) | [Nachher](screens/P16-3200-nach.jpg) |
| P16-40500-plan | [Vorher](screens/P16-40500-plan-vor.jpg) | [Nachher](screens/P16-40500-plan-nach.jpg) |
| P16-40500 | [Vorher](screens/P16-40500-vor.jpg) | [Nachher](screens/P16-40500-nach.jpg) |
| P16-75000-plan | [Vorher](screens/P16-75000-plan-vor.jpg) | [Nachher](screens/P16-75000-plan-nach.jpg) |
| P16-75000 | [Vorher](screens/P16-75000-vor.jpg) | [Nachher](screens/P16-75000-nach.jpg) |
| P16-9000-plan | [Vorher](screens/P16-9000-plan-vor.jpg) | [Nachher](screens/P16-9000-plan-nach.jpg) |
| P16-9000 | [Vorher](screens/P16-9000-vor.jpg) | [Nachher](screens/P16-9000-nach.jpg) |
| P18-19 | [Vorher](screens/P18-19-vor.jpg) | [Nachher](screens/P18-19-nach.jpg) |
| P20 | [Vorher](screens/P20-vor.jpg) | [Nachher](screens/P20-nach.jpg) |
