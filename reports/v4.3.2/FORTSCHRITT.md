# Fortschritt 4.3.2 · Build 4302

29.12.2026. Entwicklung auf `dev/v4.3.2` nach der überprüften TEST-Auslieferung von 4301. Die [Bestandsaufnahme](SOLL-IST.md) benennt zwei reproduzierbare Lücken bei KI-Wechseln. Build 4302 schützt die vorhandene Mindestbesetzung des abgebenden Mannschaftsteils. Bei ROW-Leihen filtert der Käufer zuerst bezahlbare Kandidaten und bewertet diese sportlich. Der gezielte Test läuft gegen beide Versionen und reproduziert die beiden Ausgangsfehler. Spielerentwicklung, Spielsimulation und Reputationsformeln sind unverändert.

Nächster Schritt ist der Vergleich mit Originaldatenbank 2.0.3. Der Runner schreibt mit `FCM_SPORTS_AUDIT=1` zusätzliche sportliche Saisonmessungen. Die Identität enthält den Modus, den Paket- und Kernel-Hash, Profil, Strategie, Seed und Browser. Viertel-, Halbfinale und Turnierpfade werden separat geprüft, wenn der kompakte Vergleich sie nicht erreicht.
