# Soundzuordnung und Zwischenprüfung

Die 181 mitgelieferten MP3s wurden lokal per ffprobe gelesen. Die Spieldauer reicht von 2,808 bis 56,424 Sekunden. Die Metadaten verzeichnen 362 Einträge. Von den vorliegenden Dateien sind 176 Fangesänge, eine Kabinenansprache, eine Atmosphäre und drei Verhandlungsdateien. Ein temporäres Importpaket mit den tatsächlich vorhandenen Dateien wurde ausschließlich in /tmp für Playwright rekonstruiert.

| Ereignis | Routing in 2.3.3 | Zugeordnete IDs im privaten Soundplan und Ergebnis |
| --- | --- | --- |
| Anpfiff, Wiederanpfiff, Halbzeit, Abpfiff | `SoundFX.playWhistle` → `events/kickoff`, `halftime`, `fulltime` oder vorhandener Effekt | Im bereitgestellten Export keine passenden Paketaufnahmen. Der Kandidat löst den Anpfiff bei Vorbesprechung erst nach dem tatsächlichen Start aus. |
| Grundatmosphäre | `ambience/stadium.loop` mit bevorzugter Auswahl 242 | s230–s232 sind als Schleifen geführt. Nur s230 ist beigefügt und auf mittelgroße Stadien beschränkt. s242 steht als `events/corner` im Plan und wird bei vorhandenem, aktiviertem Medium ausschließlich als Grundatmosphäre verwendet. |
| Heim-/Auswärtstor | `announcer/goal`, `chants/cheer,chant`, `events/goal`, eingebaute Ereignisreaktion | s235/s236 für das Ereignis fehlen. Der Gegner- und Heimbezug bleibt erhalten. |
| Chance, Pfosten, Latte | `events/chance` oder vorhandene Ersatzreaktion | s233/s234 fehlen. |
| Eckball | Explizites Engine-Ereignis `events/corner` | s237–s246 fehlen. Der Kandidat reserviert s242 für die Grundatmosphäre. |
| Karte oder Verletzung | `events/card`, `events/injury` oder eingebaute Effekte | Im Plan keine entsprechenden Dateien. Die Kennung `user` wird jetzt für die Paketauswahl in die tatsächliche Heim-/Auswärtsseite aufgelöst. |
| Einlaufmusik, Fouls, Freistöße, Elfmeter und Wechsel | Über vorhandene Spiel-, Text- und Audiozweige, ohne pauschale neue Paketzuteilung | Keine zusätzliche feste ID eingeführt. |
| Mannschaftsansprache | `teamTalk`, situationsabhängige Auswahl in `half()` und `prematch()` | Lokaler Chromium-Test hat s001 ausgewählt und bis zum tatsächlichen `ended` abgespielt. Neutraler Test prüft Audioende, Wiedergabefehler, Stummschaltung und Wiederaufnahme der Partie. |
| Verhandlung | `negotiation/rejected,lowOffer,positive,accepted` | s247 ist aktiviert. s248 und s249 sind im Originalplan deaktiviert und bleiben deaktiviert. |
| Fangesänge und Reaktionen | `chants`, Vereins-/Stadionkontext, vorhandene Variantenauswahl | Die Variantenauswahl bleibt paketgesteuert. Es wurde keine vollständige akustische Abnahme durchgeführt. |

Weitere Korrekturen betreffen den Prioritätsschutz für bereits abgespielte Ereignisse und das Stoppen der Paketatmosphäre im Hintergrund. Audioauswahl und Simulationszufall verwenden getrennte Zufallsquellen. Die Player-Steuerung übernimmt die ursprünglichen Prioritäten, Überblendung, Lautstärke und Auswahlgewichtung.

## Grenzen

Der übergebene Teilsatz reicht für technischen Import und gezielte Wiedergabe. Er reicht für keine lückenlose Prüfung sämtlicher Originalaufnahmen gegen Ereignisminute und Tickergeschwindigkeit. Die persönliche akustische Abnahme bleibt offen. Originaldateien sind weder Teil des Kandidaten noch der Git-Historie.
