# FC MANAGER 27 · Live 4.2.2 · Build 4202

Live-Commit `979223dff8a452671f98f2d3419e945af25832d2` auf `rublmc/FCM:main`. Basis ist der bestätigte TEST-Kandidat `017228f4e59e353b9a2b2853ccdd546a223531ab` aus `dev/v4.2.2`. PWA-Identität, Startadresse `/FCM/start.html` und die vorhandenen Live-Speicher `fcm27-live-4` und `fcm27-live-4-packages` sind erhalten. Die Vereinsauswahl, die privaten Datenpakete und der eigenständige TEST-Pfad sind unverändert. [Live öffnen](https://rublmc.github.io/FCM/start.html)

Die wiederhergestellte Bedienung steht unter **Einstellungen → App & Offline**. Chromium und WebKit haben beim lokalen Wechsel mit dem tatsächlichen Live-Code 4.2.1 vorab eine neutrale Karriere und alle vier Pakettypen installiert. Nach der regulären Aktivierung des neuen Workers am selben Pfad blieben der Vergleich des Spielstands und die gespeicherten Paketdaten einschließlich der vorhandenen Archivbytes gleich. Beide Browser bestätigten die manuelle Updatesuche, Offline-Reparatur, die Sperre bei defektem Download, Schreibfehler und weiterem Spielfenster, den Neustart nach einem Folgeupdate sowie die Offline-Wiederaufnahme. Ein physisches iPhone und persönliche Spielstände wurden dabei nicht verwendet.

Der Sicherungsbranch [backup/live-v4.2.1-before-v4.2.2](https://github.com/rublmc/FCM/tree/backup/live-v4.2.1-before-v4.2.2) zeigt auf `a52c67084654731f224a7f83a49802cdee633a00`. Zum Rückfall den Release-Commit per regulärem Revert auf dem dann aktuellen Live-Branch rückgängig machen und die öffentliche Pages-Auslieferung prüfen. Spielstände, lokale Datenpakete und Sicherungsbranches bleiben dabei erhalten. Der gemeinsam verwendete Speicher und das Spielstandschema wurden für 4.2.2 nicht umgestellt. Der vorherige [4.2.1-Live-Quellstand](../../backups/live/v4.2.1/FC_Manager_27_v4.2.1.zip) wurde erneut vollständig mit Git verglichen.

Das [4.2.2-Live-ZIP](../../backups/live/v4.2.2/FC_Manager_27_v4.2.2.zip) wurde entpackt und mit allen 37 Dateien des Live-Commits verglichen. Es enthält keine privaten Datenpakete, Spielstände, Stadionbilder oder Sounds. Größe 1.449.467 Byte. [SHA-256-Datei](../../backups/live/v4.2.2/FC_Manager_27_v4.2.2.zip.sha256)

## Öffentliche Auslieferung

Alle 36 geprüften HTTPS-Antworten unter `/FCM/` stimmen bytegenau mit dem Live-Commit überein. Chromium hat auf der öffentlichen Adresse 4.2.2, den Live-Worker-Scope, „Offline verfügbar“ und die Updatesuche bestätigt.
