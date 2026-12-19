# Audio

2.1-Soundmap-Pakete bleiben installierbar. Der Mixer führt getrennte Kanäle für Atmosphäre, Fans, Ereignisse, Sprecher, Kabine, Verhandlungen und Bedienung. Normale Ereignisse lassen den Grundsound weiterlaufen. Der Pegel wird während Vordergrundereignissen abgesenkt und danach wieder angehoben.

Sound 242 wird automatisch anhand der Sound-ID, Dateinummer, Dateiname oder ursprünglichen Dateiangabe erkannt, sofern die Soundmap eine zulässige Stadiongrundschleife kennzeichnet. Die lokale Auswahl unter Sound erlaubt, eine andere installierte und dafür geeignete Spur ausdrücklich zu verwenden. Die Auswahl ist von der Array-Reihenfolge unabhängig. loopCrossfadeMs oder die lokale Einstellung bestimmt optional einen kurzen Crossfade. Native Schleifen haben keine Intervallarbeit für den Übergang. Zeitgeber und Audioinstanzen werden bei Pause, Ausblenden, Abpfiff und Verlassen des Matchs beendet.

Ereignis, Vereins-ID, Gegnerbezug, Heim/Auswärts, Stadiongröße und sichere Soundmap-Regeln werden geprüft, bevor Zufall greift. Bei mehreren Treffern verteilen sich die Gewichte nach Priorität und konkreter Zuordnung. Innerhalb des Beutels ist eine Wiederholung frühestens nach den anderen geeigneten Spuren möglich. Wenn nur eine Spur die Bedingungen erfüllt, darf sie erneut laufen. Audiozufall greift auf einen von der Match-Engine getrennten Zufallsgenerator zu.

Die Wahl der Ansprache verändert die gleichen taktischen und motivationalen Werte wie in 2.1.0. Ende, Überspringen, Stummschalten und Fehler geben dieselbe Halbzeit-Startaktion frei. Die zweite Hälfte beginnt mit dieser Aktion. Fehlende Aufnahme, deaktivierter Sound und „Keine Ansprache“ führen ohne Audiowartezeit zum bisherigen Anpfiff. Schutz vor ungeprüften Protesten und Verhandlungsaufnahmen bleibt erhalten.

Das originale Paket FCM27_Soundpack_v2.zip lag für diesen Auftrag nicht vor. Die automatische und lokale Zuordnung wurde mit einem erzeugten Testsignal getestet. Die tatsächliche Aufnahme 242, exakter Übergang mit der Originaldatei sowie Verhalten bei Bildschirmabschaltung auf iOS bleiben zu prüfen.
