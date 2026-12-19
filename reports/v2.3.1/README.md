# FC MANAGER 27 · 2.3.1 Quick Fixes

Stand b155685 auf Grundlage des in FCM-TEST gesicherten 2.3.0-Kandidaten bei 146fddb. Getrennte Vorschau unter /test-v2301/ mit eigener Datenbank. Asset-Version 66.3.

- Negative Beträge, Abzüge und Systemnachteile nutzen die vorhandene Kontrastfarbe des jeweiligen Modus.
- Kompakter Tonschalter mit Ein/Aus. Sieben einzeln aktivierbare Audiokanäle mit einheitlichen Reglern unter ihren Beschriftungen.
- Neutrale Ballbesitzanzeige bis zur ersten simulierten Spielminute, leeres Tickerfeld und leere Druckanzeige ausgeblendet.
- Kompakte Blitztabelle mit einzeiligen Zahlen, Rangbewegungen und roter Markierung des eigenen Vereins.

## Gezielte Prüfung

JS-Syntax der geänderten Module bestanden. Chromium und WebKit mit 320, 390 und 430 Pixeln, hell und dunkel. Ton umgeschaltet, Lautstärkewert geändert, Breiten und Ausrichtung aller sieben Regler gemessen. In der Liga vor und nach dem Anpfiff geprüft, Blitztabelle nach erstem Tick mit markiertem Verein und Zahlen ohne Umbruch. Keine JavaScript-Ausnahme in diesem Ablauf.

Chromium übernahm im isolierten Update-Test 2.3.0 mit aktivem und inaktivem Testspielstand, Layout und neutralen Paketen. Nach weiterer Cache-Aktualisierung offline geladen. Siehe migration.json. Die Vorschau selbst verwendet bewusst getrennte Testspielstände.

Keine Änderung der Spielberechnung. Keine Vollregression, kein physisches iPhone, keine Prüfung privater Medien. Persönliche Freigabe offen.
