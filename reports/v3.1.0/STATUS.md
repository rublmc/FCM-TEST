1 · Beide Quellstände und ZIPs geprüft. Referenz d5ef12e bleibt mit Screenshots, Zuordnung und Backups erhalten. Separater Kandidat, Zähler angepasst. Weiter mit Kernextraktion.
2–4 · Abhängigkeitsauszug mit Speicheradapter. UI und Browsertests folgen.
5 · Zentrale B, Postfach, Start und Import eingebunden. Erstes Öffnen, Speichern und Laden in Chromium erfolgreich. Prüflauf mit 2.3.3 folgt.
6 · Tests beider Browser mit Seed 3100. ID-Kollision abgesichert. Vormals unterschiedliche Initialisierung durch separaten ID-Zufallsaufruf im alten Setup erklärt. Stand vor ZIP über git log -1 -- candidates/v3.1.0. Nächster Schritt ZIP-Wiederanlauf und Abschlussbericht.

Kandidatencommit 2977a52. Arbeitspakete 1–6 umgesetzt. Dateien über git diff --name-only d5ef12e HEAD. Tests und Einschränkungen siehe README.md. Wiederanlauf aus entpacktem ZIP bestanden. Nächster Schritt persönliche Abnahme, bis dahin keine weitere Integration.
