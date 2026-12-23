# Soundprüfung · 3.6.3 TEST

Die Nachprüfung verwendet erzeugte neutrale MP3- und WAV-Signale. Die Wiedergabe- und Simulationslogik des bereits ausgelieferten 3603-Kandidaten blieb erhalten. Die Nachprüfung macht gespeicherte Zuordnungswarnungen sichtbar. Für P59 wird der bereits vorhandene Crossfade-Parameter über Einstellungen → Sound angeboten.

| Prüffall | Ergebnis |
| --- | --- |
| Sound 242 mit Crossfade | Chromium und WebKit. Zwei Schleifenübergänge erfasst, etwa 40 s Wiedergabe, 650 ms Übergang. 1579 bzw. 1563 Pegelproben ohne unter die Prüfschwelle gefallene Probe. |
| Decoderfehler und große Datei | Decoder gezielt abgewiesen. Der alternative Medienpfad spielte weiter. Gültiges WAV über 4 MB im Medienpfad spielte in beiden Browsern. |
| Ereignisse und Varianten | Neutrale Startsounds variierten. Heim- und Auswärtszuordnung bei Karten und Toren, Chance und Ansprache über tatsächliche Medienwiedergabe geprüft. Weitere Frequenzen und Ereigniskombinationen sind in der Stichprobe offen. |
| Halbzeit | Wartestatus, Abbruch, keine erneute Wirkung der Ansprache und Fortsetzen geprüft. |
| Pause, Unterbrechung und Offline | Beide Engines stoppten Grundrauschen bei Pause/Halbzeit und nahmen es danach wieder auf. AudioContext künstlich ausgesetzt und wieder gestartet. Chromium spielte aus dem lokalen Paket nach abgeschaltetem Netzwerk. Systembedingte Unterbrechungen auf iOS bleiben persönlich zu prüfen. |
| Kategorien und Ausschalten | Grundrauschen-Kanal deaktiviert, Lautstärkewert gesetzt, Kanal wieder aktiviert und globaler Tonstopp geprüft. Physische Lautstärke der einzelnen privaten Dateien bleibt offen. |
| Nicht verwendete und ausgeschlossene Zuordnungen | Drei Hinweise im neutralen Testpaket sichtbar. Ausschluss einer als unüberprüft markierten Zuordnung anhand einer neutralen Datei mit dem erwarteten Namen bestätigt. |
| P59 | Michi hat die Crossfade-Wahl freigegeben. Paketangabe, 220 ms und 400 ms stehen zur Wahl. Die automatische Auswahl des Stadion-Grundsounds und der Paketstandard bleiben erhalten. |

[Chromium](tests/followup-sound-chromium.log) · [WebKit](tests/followup-sound-webkit.log) · [Pegel Chromium](tests/followup-loop-chromium.log) · [Pegel WebKit](tests/followup-loop-webkit.log)

### P59 · Einstellung und technische Wiedergabe

In Chromium und WebKit wurden alle Optionen im Einstellungsmenü gewählt und nach einem Seitenreload erneut gelesen. Ein neutraler, ausreichend langer MP3-Loop lief jeweils mit dem erwarteten Überblendfenster. Die Pause stoppte die aktive Schleife. Beim Test der Paketangabe wurde zuerst 400 ms gewählt und anschließend auf die Paketvorgabe zurückgestellt.

| Auswahl | Chromium | WebKit |
| --- | ---: | ---: |
| Nach Paketangabe · Testwert 650 ms | 650 ms | 650 ms |
| 220 ms | 220 ms | 220 ms |
| 400 ms | 400 ms | 400 ms |

[Chromium 400 ms](tests/P59-chromium-400.log) · [WebKit 400 ms](tests/P59-webkit-400.log) · [Update und Spielstandtrennung](tests/P59-isolation.log)
