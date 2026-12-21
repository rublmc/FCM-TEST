# Kompatibilität der Spielstände

Der Kandidat speichert unter `fcm27-test-3500`. Der reguläre JSON-Import kopiert Spielstände in diesen Speicher. Produktive Datenbanken und frühere TEST-Namensräume werden nicht beschrieben.

- `regression.cjs` erzeugt einen 2.3.3-Spielstand im isolierten Testprofil und importiert ihn in 3.5.0. Der Test prüft Vereins-, Spieler-, Finanz- und Spielplandaten, Datenpakete, den JSON-Export und die Ablehnung ungültiger Backups.
- `legacy-copy.cjs` erzeugt und exportiert Kopien aus 3.1.0, 3.2.0, 3.3.0 und 3.4.0. Geprüft werden Spielplan, Tabellen, Kader, Training, eigene Formation, Finanz- und Vereinsdaten, Nachrichten und vorhandene Nationalmannschaftsdaten.
- Bei der Aktivierung eines importierten Spielstands bleibt eine Trainer-Vakanz erhalten, solange ein Angebot oder ein offener Posten gespeichert ist. Zuvor konnte die Initialisierung an dieser Stelle einen KI-Trainer eintragen.
- Ältere Spielstände ohne Jugend-Ligadinformation erhalten beim Laden die schon bisher vorgesehene leere Liga. Der Importtest prüft diesen dokumentierten Fall.
- Der Mehrsaisontest speichert und lädt bei den Saisonwechseln. Die aus dem ZIP frisch entpackte PWA wird auch bei gestopptem Server mit einer gespeicherten Testkarriere gestartet.

Verwendet wurden reproduzierbar erzeugte Testspielstände. Private und produktive Spielstände wurden nicht benötigt.
