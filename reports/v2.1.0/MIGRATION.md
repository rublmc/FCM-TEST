# Migration von 2.0.2

Vorhandene Karrieren verwenden weiter ihre eigenen Clubs, Spieler, Wettbewerbe, Aufstellungen und Termine. Das vorhandene Spielstandformat bleibt lesbar. Ein Altspielstand ohne Datenbankkennung wird beim Laden als `legacy-2026-27` gekennzeichnet. Die alte lokale Originaldatenbank kann beim Anlegen einer neuen Karriere bewusst ausgewählt werden. Sie wird beim Update weder gelöscht noch öffentlich exportiert.

Neuen fiktiven Karrieren stehen offline 20 Länder und 37 Ligen zur Verfügung. Beim Import eines neuen Pakets wird erst bei ausdrücklicher Auswahl eine neue Karriere daraus erstellt. Verknüpfungen zu Wappen, Spielerbildern und Vereinsgesängen laufen über unveränderte IDs. Datenbank, Medien und Layout haben unabhängige lokale Speicher.

Für den privaten Altbestand das [lokale Exportwerkzeug](../../tools/v2.1.0/export_legacy.py) mit Python 3 aufrufen.

```sh
python3 export_legacy.py /pfad/FC_Manager_27_v2.0.2.zip /pfad/private-pakete
python3 export_legacy.py /pfad/FC_Manager_27_v2.0.2.zip /pfad/private-pakete-mit-wappen --crests /pfad/eigene-wappen.json
```

Der Export enthält 20 unveränderte native Quelldatensätze mit deren Manifest, die daraus zusammengeführte Datenbank sowie acht Referenzsammlungen aus dem alten Quellcode. Bestehende IDs, unbekannte Stammdatenfelder und Werte bleiben erhalten. Fehlende Angaben werden nicht ergänzt. Der Code in der Quelle wird beim Export nur als Literaldaten gelesen. Aktuelle Karriereänderungen bleiben in den normalen Spielstandsicherungen.

Im Grundarchiv 2.0.2 liegen App-Symbole, aber keine separaten Spielerbilder und Vereinswappen. Als Grafikquelle unterstützt das Werkzeug alte lokale Wappen-JSON-Dateien. Diese konnten zuvor über die Einstellungen importiert werden. Lokale Alt-Wappen werden weiterhin angezeigt, sofern kein Grafikpaket denselben Verein abdeckt.

Manueller Spielstandexport erzeugt eine vollständige `FCM27_Backup_<Verein>.json`. Auf einer installierten Safari-Web-App kann Safari dieselbe einzelne Datei über das Teilen-Menü anbieten. Interne Speicherungen und Autosave verwenden ihren bisherigen Pfad. Frühere öffentliche Git-Stände und ältere Archive wurden nicht nachträglich umgeschrieben.
