# Spielstand- und Paketmigration · 4.1.0

## Spielstand

`migration.cjs` legte in 4.0.2 eine unabhängige Testkarriere an, lud ihr Backup über den normalen Export herunter und importierte es in einem getrennten Browserprofil als Kopie in 4.1.0. Der 4.1.0-Slot wurde zweimal geöffnet. Chromium und WebKit bestätigten den Importstatus `copy`, exakt 211 ergänzte Vereinsidentitäten, unveränderte Liga- und Pokalspielpläne sowie unveränderte Spieler-IDs, Vereinszuordnungen und Stärken. Die Originaldatei diente ausschließlich als Eingabe. Die spätere Prüfung mit dem bereitgestellten Originalbackup ist separat dokumentiert. [Originalprüfung](ORIGINALPRUEFUNG.md)

## Pakete

`identity-packages.cjs` verwendete in beiden Browsern das vorhandene neutrale Grafikpaket, ein neutrales Soundpaket und die lokal verfügbare Datenbank 2026/27. Mit injiziertem `QuotaExceededError` blieben Paketversion, Grafikaufruf und Karriere erhalten. Beim nächsten Versuch wurde das neue Archiv atomar übernommen. Nach Reload liefen Grafik, Soundpaket und Karrierezugriff weiter. Die neutrale Probe speicherte zuerst 835 Byte Archiv, nach Austausch 940 Byte. 148 Byte entpackte Testgrafik lagen jeweils nur beim Zugriff vor. Die Zahlen enthalten keinen Verwaltungsaufwand des Browsers.

Der Frischimport von v1.4 und 39/39 tatsächliche Bildquellen sind mit dem Originalbackup geprüft. Der direkte Wechsel von v1.3.1 und die Messung der tatsächlichen Speicherlast bleiben offen. [Originalprüfung](ORIGINALPRUEFUNG.md)

## Spielzähler und bestätigter Export

Der unveränderte Ablauf aus `reports/v4.0.2/regression.cjs` wurde für den lokalen Kandidaten ausgeführt. Nur die URL wurde in einer temporären Kopie auf den Stamm des Kandidatenservers gesetzt. Chromium 156 und WebKit 26.0 meldeten jeweils `backup PASS`. Die Probe deckt vier Vorbereitungsfortschritte, die Erinnerung nach exakt fünf Begegnungen, Abbruch ohne Reset, bestätigten Download, Persistenz nach Reload und erneute fünf Begegnungen sowie Speicherfehler und doppelten Aufruf ab.

```sh
sed "s@const entry = base + (old ? 'test-v4001/' : 'test-v4002/');@const entry = base;@" reports/v4.0.2/regression.cjs > /tmp/fcm410-backup.cjs
BASE=http://127.0.0.1:4100/ node /tmp/fcm410-backup.cjs chromium backup
BASE=http://127.0.0.1:4100/ node /tmp/fcm410-backup.cjs webkit backup
```

Der erweiterte Import verändert bestehende Karrieren nicht. Eine neue Karriere übernimmt die ROW-Spieler einmalig in die gemeinsame, bereits kompakt gespeicherte Spielerliste. `row-game.cjs` hat 5.275 eindeutige Testspieler nach Reload in Chromium und WebKit wieder geladen. Die Prüfung deckt den ersten Import und Spielstandabruf ab. Saisonwechsel, ROW-Transfers und deren Wiederaufnahme werden separat geprüft.

Die erste Kaderergänzung einer neuen erweiterten Karriere erhält eine gespeicherte Markierung. Das verhindert erneutes Auffüllen allein durch Laden. Ein eindeutiger historischer Gegneralias kann denselben kanonischen ROW-Kader lesen, ohne den archivierten Gegner- oder Auslosungsschlüssel umzuschreiben. Der Chromium-Export aus 4.0.2 wurde nach diesen Änderungen erneut als Kopie importiert und zweimal geöffnet. Spieler-ID, Verein, Stärke und Liga- sowie Pokalspielplan blieben dabei gleich.

WebKit bestätigte denselben unabhängigen Import aus 4.0.2 und zwei Öffnungen. Der Offline-Test mit aktivem Service Worker behielt in beiden Browsern 132 neutrale native Spieler und 5.275 neutrale ROW-Spieler. Das Paket wurde zur Laufzeit im Testspeicher erstellt. Nach Stoppen des Servers wurde dieselbe Karriere erneut unter Build 4100 geladen.
