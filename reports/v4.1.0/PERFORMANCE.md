# Performance · lokale Ausgangsmessung

Ein Durchlauf je Browser, Version und Breite. Harte Lokalnavigation bis zur sichtbaren Versionskennung und Zeit von der bestätigten Vereinswahl bis zur sichtbaren Managerzentrale. Frisches Browserprofil und fiktive Standarddatenbank pro Probe. Parallel laufende Browserprozesse beeinflussen die Einzelwerte. Die Zahlen erlauben noch keine Aussage über den endgültigen Ressourcenbedarf des Hintergrundbetriebs.

| Browser | Breite | 4.0.2 Start / Karriere (ms) | 4.1.0 Start / Karriere (ms) |
| --- | ---: | ---: | ---: |
| Chromium | 390 px | 4045 / 5761 | 2679 / 3723 |
| Chromium | 1440 px | 784 / 5210 | 2145 / 2647 |
| WebKit | 390 px | 435 / 2516 | 1420 / 2716 |
| WebKit | 1440 px | 626 / 7896 | 2608 / 9233 |

`pwa-smoke.cjs` prüft zusätzlich Pfad, Versionsanzeige, Manifest, Worker, eigene Datenbank-/Cache-Namen, Dokumentbreite und das Öffnen derselben Testkarriere mit gestopptem Server. Alle vier lokalen Offline-Proben von 4.1.0 liefen durch. Die Messung belegt keinen physischen iPhone-Installationsvorgang.

Das Grafikformat speichert das unveränderte ZIP und den Index der MIME-Typen. Der Import prüft jedes Bild, ohne einen zweiten vollständigen Satz an Bildbytes im Arbeitsspeicher zu halten. Die erste tatsächliche Anzeige liest den passenden Eintrag. Der Browserbedarf mit Originalgrafik und vollständiger ROW-Erweiterung bleibt zu messen. Laut [Originalaudit](QA_WAPPENPAKET_V1.3.md) umfasst v1.4 15.491.158 Byte Archiv und 15.339.448 Byte entpackte Bilder. Die entpackte Kopie entfällt als dauerhafter Datensatz. Das ist eine Formatgrößenrechnung vor Browser-/DB-Overhead. Sie ersetzt keine reale Quota- oder Speichermessung.

Mit der bisherigen privaten Basisdatenbank und 5.275 neutralen ROW-Testspielern lag die Neuanlage der Testkarriere mit anschließender erster Abfrage lokal bei 3.494 ms in Chromium und 4.123 ms in WebKit. Je ein Durchlauf bei 390 px ohne Service Worker. Hintergrundbetrieb, Transferlast und Saisonverläufe werden in späteren Messungen erfasst.

Die erste isolierte Kalenderprobe mit 211 neutralen ROW-Kadern benötigte in Chromium 710 ms für vier Hintergrundwochen. Es wurden kleine Tabellen statt vollständiger Live-Ticker gespeichert. Die Probe erfasste weder Transferberechnung noch Saisonwechsel.
