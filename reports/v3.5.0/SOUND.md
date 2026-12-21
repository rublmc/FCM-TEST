# Originalsound 242

Die separat bereitgestellte Originaldatei ist eine MP3-Aufnahme mit 24 kHz, einem Kanal und 19,68 s Länge. Die dekodierte Datei hat bei −45 dB und mindestens 100 ms keine entsprechende Stille am Anfang oder Ende. 650-ms-Fenster am Anfang und Ende lagen bei −26,5 und −25,8 dBFS RMS. Die Überblendung nutzt deshalb standardmäßig 650 ms für 242, begrenzt auf 10 % der tatsächlichen Laufzeit. Explizite Paketwerte bleiben maßgeblich; ein ausdrücklich mit 0 markierter Loop erhält keine zweite Überblendung. Die Originaldatei wurde nicht verändert.

Die Grundatmosphäre hält genau zwei vorgeladene und wiederverwendbare Medienelemente. Das ursprüngliche Ducking wirkt auf ihre gemeinsame Lautstärke. Browser mit laufendem AudioContext erhalten zwei Web-Audio-Gain-Regler. Nach dem Stoppen werden Timer und Audioverbindungen freigegeben.

Chromium und WebKit spielten die echte private MP3 über zwei Übergänge ab. Beide Browser meldeten exakt zwei Medieninstanzen und drei Starts. Im Überlappungsfenster betrug die gemessene Summe der Verstärkungsfaktoren rund 0,8. Nach dem Stopp war kein Player für 242 aktiv. Das Testpaket wurde nur temporär lokal rekonstruiert. Audioinventar, Routingmatrix und Originalzuordnungen der Vorversion bleiben unter `reports/v3.4.0` nachvollziehbar.

Diese Messung prüft die technische Überblendung. Die persönliche Hörprüfung auf dem iPhone und das Verhalten bei seiner Hintergrund-/Autoplay-Politik stehen aus.
