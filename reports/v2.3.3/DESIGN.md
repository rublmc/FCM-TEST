# Tribune · Entwurf und Sichtprüfung

Die klassische Variante mit schwarzem Rahmen, roter aktiver Navigation und hellen positiven Werten ist die gestalterische Referenz. Die lokalen Schriften CondBold und ExtraBoldItalic, die Vereinswappen, arena.webp und die generischen SVG-Trikots bleiben erhalten. Die reale Bewertungsskala und die Vereinszuordnung kommen aus dem Spiel. Die helle Ansicht verwendet dieselben Komponenten und abweichende Kontrastwerte.

## Struktur

* Ein durchgehender Arbeitsbereich zwischen Kopf und Navigation übernimmt das Scrollen. Das Navigationsmenü bleibt ein natives Dialogfenster. Seitliche Navigation ab 1050 CSS-Pixeln, unten sechs Direktziele auf dem Smartphone. Kompaktmodus über Abstände und Tabellenschrift. Hauptmenüs, Suchtreffer und Schnellziele benutzen dieselben Navigationsdaten.
* Der Karrierestart trennt Saisonaktion, Daten und PWA-Hilfe. In der Zentrale sind Vereinsbereich, Paarung, Kennzahlen, Tabellenfenster und Nachrichten gruppiert. Die Hauptaktion wird im Dashboard nur einmal angeboten.
* Die Kaderkonsole fasst Suche und Sortierung zusammen. Positionsfarben, Rückennummer, Stärke und Fitness bleiben in einer Liste ohne Porträts. Trainings- und Spielertabellen haben eigene Scrollbereiche. Die Spielersuche trennt Budget und Verfügbarkeit von den Filtern. Profile, Angebote und Rückmeldungen erhalten gemeinsame Kopf- und Statusfelder.
* Bei der Aufstellung stehen Formation und Mentalität in einer Leiste. Die neue Aufteilung von Feld und Reserven bleibt innerhalb desselben verschiebbaren Layoutblocks. Die Bank verwendet fünf Spalten auf üblichen Smartphones und vier bei weniger als 370 Pixeln. Zehn Plätze bleiben erhalten.
* Im Live-Spiel sind Ergebnis, Geschwindigkeit, Pause und Druckanzeige gruppiert. Ereignisse und Vergleichsbalken teilen sich auf breiten Geräten den Platz. Ansprachekarten nutzen die vorhandenen Wirkungsbeschreibungen. Torschützen stehen mit Minuten in zwei Spalten. Kein Feld im Ticker, kein sichtbares Chancenmodell.
* Kalender, Finanzübersichten, Statistik, Vereinsverwaltung, Akademie, Personal und Karrieredialoge verwenden die gemeinsamen Tabellen, Formular-, Hinweis- und Abschnittskomponenten. Seltene Zustände wie Tagesablauf und Titelfeier haben eigene Bereiche in derselben Dialoggestaltung.

## Sichtung

[Galerie mit allen Bildpaaren](BILDER.md). Die Bilder stammen aus Chromium mit einer fiktiven Karriere. Die automatische Kontrolle erfasst Breiten von Viewport, Schaltflächen, Überschriften, Spielerkürzeln und Beschriftungen. Zusätzlich wurden Kontaktbögen der Mobilansichten und repräsentative Desktop-Bilder tatsächlich angesehen, darunter Zentrale, Kader, Taktik, Training, Markt, Einstellungen, Stadion, Kalender, Ticker, Halbzeit und Spielerprofil. Die Sichtprüfung zeigte unter anderem die doppelte Weiter-Aktion, eine fehlende Druckleiste, unstrukturierte Nachrichten und eng stehende Ansprachen. Diese Punkte wurden korrigiert und erneut angesehen. Die 320er-Kalenderbilder beider Browser liegen separat unter screenshots.

Der Tabellencharakter, die Stadionoptik und einzelne vertraute Abläufe sind bewusst wiedererkennbar. Ein wiederverwendetes Tabellenmodell oder bestehende Schaltflächen-IDs wurden dort beibehalten, wo Umordnungen Sortierung, Eventbindung oder gespeicherte Layouts gefährden. Alte individuelle Layoutreihenfolgen können deshalb von den Bildern der Standardanordnung abweichen. Die Galerie belegt die erfassten Zustände. Sie deckt nicht jede Datenkombination oder jeden Bildschirmausschnitt ab.
