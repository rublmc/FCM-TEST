# Soundprüfung · 3.6.3 TEST

Die Nachprüfung verwendet erzeugte neutrale MP3- und WAV-Signale. Die Wiedergabe- und Simulationslogik des bereits ausgelieferten 3603-Kandidaten blieb erhalten. Änderungen betreffen die Anzeige gespeicherter Zuordnungswarnungen.

| Prüffall | Ergebnis |
| --- | --- |
| Sound 242 mit Crossfade | Chromium und WebKit. Zwei Schleifenübergänge erfasst, etwa 40 s Wiedergabe, 650 ms Übergang. 1579 bzw. 1563 Pegelproben ohne unter die Prüfschwelle gefallene Probe. |
| Decoderfehler und große Datei | Decoder gezielt abgewiesen. Der alternative Medienpfad spielte weiter. Gültiges WAV über 4 MB im Medienpfad spielte in beiden Browsern. |
| Ereignisse und Varianten | Neutrale Startsounds variierten. Heim- und Auswärtszuordnung bei Karten und Toren, Chance und Ansprache über tatsächliche Medienwiedergabe geprüft. Weitere Frequenzen und Ereigniskombinationen sind in der Stichprobe offen. |
| Halbzeit | Wartestatus, Abbruch, keine erneute Wirkung der Ansprache und Fortsetzen geprüft. |
| Pause, Unterbrechung und Offline | Beide Engines stoppten Grundrauschen bei Pause/Halbzeit und nahmen es danach wieder auf. AudioContext künstlich ausgesetzt und wieder gestartet. Chromium spielte aus dem lokalen Paket nach abgeschaltetem Netzwerk. Systembedingte Unterbrechungen auf iOS bleiben persönlich zu prüfen. |
| Kategorien und Ausschalten | Grundrauschen-Kanal deaktiviert, Lautstärkewert gesetzt, Kanal wieder aktiviert und globaler Tonstopp geprüft. Physische Lautstärke der einzelnen privaten Dateien bleibt offen. |
| Nicht verwendete und ausgeschlossene Zuordnungen | Drei Hinweise im neutralen Testpaket sichtbar. Ausschluss einer als unüberprüft markierten Zuordnung anhand einer neutralen Datei mit dem erwarteten Namen bestätigt. |
| P59 | Manuelle Grundsoundwahl und Crossfade 220/400 ms in 2.3.3 belegt. Entscheidend für die Wiedereinführung ist Michis Rückmeldung. |

[Chromium](tests/followup-sound-chromium.log) · [WebKit](tests/followup-sound-webkit.log) · [Pegel Chromium](tests/followup-loop-chromium.log) · [Pegel WebKit](tests/followup-loop-webkit.log)
