# FC MANAGER 27 v1.59.0 · Standarddesign

Teststand auf Basis der veröffentlichten v1.58.1 (`7294279ace3a4429a96939fecebc0e8fc0e9682f`). Für den Build die Dateien aus `candidates/v1.59.0-standard/` über die Baseline legen.

Die helle Oberfläche mit grünen Akzenten ist das einzige auswählbare Erscheinungsbild. „Heute“ ist die Startseite. Team, Planung, Spieltag und Verein führen zu den bestehenden Unteransichten. „Mehr“ öffnet das anpassbare Menü. Funktionssuche und Postfach sind im Kopfbereich erreichbar. Die bisherigen drei persönlichen Schnellzugriffe finden sich auf „Heute“. Normal und Kompakt sowie die individuellen Layouts bleiben verfügbar.

Chromium prüfte die Navigation zur Aufstellung, zum Scouting und Postfach, das erneute Laden sowie 108 Ansichten bei 320, 390, 768 und 1440 CSS-Pixeln. Das Update von 1.58.1 wurde mit bestehenden Spielständen, Berichten und Layouts durchgeführt. Offline-Start und Speichern waren Bestandteil der Prüfung. Die integrierte Test-App nutzt eine eigene Datenbank. [Navigation](navigation.json) · [PWA](pwa-chromium.json)

Die 100 Prüfwerte für die Offline-Dateien und die JavaScript-Syntax wurden geprüft. Auf einem echten iPhone wurde noch nicht getestet. [Mobil](heute-390.png) · [Desktop](heute-1440.png)
