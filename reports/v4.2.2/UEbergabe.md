# Übergabe · FC MANAGER 27 TEST 4.2.2 · Build 4202

4.2.2 wurde nach ausdrücklicher Freigabe auf LIVE veröffentlicht. Der [Live-Bericht](LIVE.md) enthält Commit, geprüfte Auslieferung, Sicherung und Rückfall. Die folgenden Abschnitte halten den TEST-Stand fest.

Entwicklungsbranch `dev/v4.2.2`, Arbeitsbasis `a52c67084654731f224a7f83a49802cdee633a00` aus `rublmc/FCM:main` (LIVE 4.2.1). Spielgrundlage und Vereinsauswahl-Fix stammen aus diesem Live-Dateibaum.

Unter **Einstellungen → App & Offline** lassen sich Updates suchen, vorbereitete Updates installieren und fehlende Offline-Dateien ergänzen. Wiederverwendet werden die Reihenfolge aus `pwa.js` des alten Live-Commits `a2deab0` sowie die vorhandenen Worker-Nachrichten `FCM_OFFLINE_STATUS`, `FCM_PREPARE_OFFLINE` und `FCM_ACTIVATE_UPDATE`. Die App wartet auf bestätigtes Speichern und auf den neuen Controller. Weitere offene Spielfenster oder ein unvollständiger Cache blockieren die Aktivierung.

Der neue TEST-Pfad verwendet den eigenen Service-Worker-Scope und die eigenen Speicher `fcm27-test-4202` und `fcm27-test-4202-packages`. Für eine persönliche Prüfung mit bisherigen Daten wird eine exportierte Karriere als JSON-Kopie importiert; private Pakete werden getrennt installiert. In demselben TEST-Pfad behalten Updates den Spielstand und die Pakete. Bei einer später genehmigten LIVE-Übernahme müssen die bestehende Live-PWA-Identität, der Live-Cache-Präfix und die vorhandenen Live-Speicher beibehalten werden.

Keine LIVE-Freigabe erteilt. Nächster Schritt ist die Nutzerprüfung. [Backup](../../backups/FC_Manager_27_v4.2.2.zip) · [SHA-256](../../backups/FC_Manager_27_v4.2.2.zip.sha256)

[Öffentlich geprüfte TEST-PWA](https://rublmc.github.io/FCM-TEST/test-v4202/) · Kandidatencommit `017228f4e59e353b9a2b2853ccdd546a223531ab` · [Pages-Lauf](https://github.com/rublmc/FCM-TEST/actions/runs/52288897832)
