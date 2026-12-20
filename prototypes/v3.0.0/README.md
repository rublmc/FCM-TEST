# FC Manager 27 · Designprototyp 3.0.0

Als statische Website ausliefern und index.html öffnen. Für eine lokale Vorschau im entpackten Verzeichnis `python3 -m http.server 3000` ausführen und im Browser `http://localhost:3000/` aufrufen. Der Einstieg ist die Managerzentrale. Das Markenlogo führt zum Startbildschirm. Die Menüschaltfläche führt zu sämtlichen Ansichten.

Die fiktive Karriere läuft im Arbeitsspeicher. Taktik, Aufstellung, Stadionvorschau, Einstellungen und Modulanordnung lassen sich für die laufende Seite ändern. Ein Neuladen beginnt wieder mit den Vorgaben. Die Anwendung nutzt weder Local Storage noch IndexedDB oder einen Service Worker. Im Importdialog wird nur der Dateiname angezeigt. Der JSON-Export gibt eine als Prototyp markierte Beispielkonfiguration aus.

## Aufbau

| Datei | Aufgabe |
|---|---|
| app.js | Routing und Benutzeraktionen |
| views.js | Ansichten anhand des aktuellen Modells |
| ui.js | Tabellen, Karten, Symbolik, Stadion und Formulare |
| model.js | Adapter mit Beispielzustand und UI-Aktionen als Ansatzpunkt für die spätere Integration |
| data.js | Fiktive Mannschaft, Gegner, Termine, Nachrichten, Spielereignisse und Stadionbeispiele |
| routes.js | Navigation und Unteransichten |
| design.css | Zentrales Designsystem und responsive Layouts |

Das Stadionpanorama in assets/arena.webp ist eine neu generierte Illustration. Die SVG-Stadionskizze nutzt Kapazität, Anzahl der Ränge und Tribünenseiten. Die fünf Beispiele illustrieren die Schwellen unter 6.000, unter 12.000, ab 15.000, ab 30.000 und ab 60.000 Plätzen aus der visuellen Stadionlogik von 2.3.3. Es handelt sich um Beispiele der bestehenden Konstruktion, keine neuen Ausbaustufen im Spiel. Tribünenecken und Dachdetails bleiben bei einer Integration an die echte Szene anzubinden. CondBold und ExtraBoldItalic werden als lokale Fontdateien mit ihrer bestehenden Lizenz ausgeliefert. Die Referenzbilder sind nicht Bestandteil der Oberfläche.

Siehe ZUORDNUNG.md für die Zuordnung zur Spielversion 2.3.3. Testnachweise liegen im GitHub-Bericht zu Version 3.0.0.
