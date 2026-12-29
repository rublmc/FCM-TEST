# Finanzvergleich 4300/4301 · aktiver Prüfstand

Der erste Vergleich verwendet den veröffentlichten Referenzbaum aus `10d757d` und den 4301-Codebaum aus `8d271c56ac2f6b20804eff644fd05b32c9f7876f`. Die Vorstände `d34cd00` und `dfd410e` wurden vor dem ersten Kandidatenlauf ersetzt. Die bereits gestarteten 4300-Referenzen und ihre Prüfsummen blieben unverändert. Beide Varianten verwenden die unveränderte Originaldatenbank 2.0.3. Die Startvereine werden mit den bestehenden Profilregeln im Runner gewählt. Die ROW-Vereine laufen im Hintergrund in allen acht Profilen mit. Die vorhandenen passiven 4300-Läufe mit Seed 4300 sind historische Vergleichsdaten und bleiben erhalten.

| Profil | Startkonstellation | Seed | Management |
| --- | --- | --- | --- |
| 1 | Internationaler Spitzenverein in Deutschland | 4301 | Nachhaltig |
| 2 | Reicher Erstligist in England | 4319 | Passiv |
| 3 | Mittlerer deutscher Erstligist | 4327 | Ausgewogen |
| 4 | Kleiner deutscher Erstligist | 4319 | Nachhaltig |
| 5 | Deutscher Zweitligist | 4301 | Ambitioniert |
| 6 | Deutscher Drittligist | 4327 | Ambitioniert |
| 7 | Norwegische Erstliga | 4301 | Passiv |
| 8 | Brasilianische Erstliga mit ROW-Hintergrund | 4327 | Ausgewogen |

Die aktiven Strategien nutzen vorhandene Eintrittspreise, Sponsorenverhandlungen und unterschiedlich strenge Rücklagen beim NLZ-Ausbau. Nachhaltiges Management kann ein geeignetes Fan-Angebot annehmen, sobald es der Kandidat über die normalen Bedingungen bereitstellt. Das passive Profil entspricht der bisherigen automatisierten Steuerung. Die Strategie ist pro Paar fest. Ansprüche auf einen bestimmten sportlichen Erfolg bestehen nicht.

## Reproduktion

Die autorisierte Datenbank lokal belassen. Beide Kandidaten aus den genannten Commits exportieren. Den getesteten Baum per lokalem HTTP-Server bereitstellen. `BASE`, `FCM_CANDIDATE`, `FCM_DATABASE`, `FCM_SEED`, `FCM_STRATEGY` und `FCM_SEASONS=3` setzen. `FCM_SEASON_RESULT` und `FCM_MATRIX_CHECKPOINT` müssen außerhalb des Git-Arbeitsbaums liegen. Danach `node reports/v4.3.0/finance-season.cjs <Profil> chromium` starten. Ein vollständiger Prüfstand wird nur wiederverwendet, wenn Paket, Code, Engine, Profil, Strategie und Seed passen. Für die verlängerten Läufe denselben Startzustand und dieselben Einstellungen verwenden. Fehlende Nachweise und abweichende Resultate im [Prüfbericht](TESTBERICHT.md) getrennt kennzeichnen.

Aktive Dateien dieser Umgebung liegen unter `/workspace/fcm-work/v431-private`. Der Starter ist `run-matrix.sh`, der Fortschritt steht in `matrix-a.log` und `matrix-b.log`. Ergebnisse und Wiederaufsetzpunkte liegen unter `matrix/`. Laufende Prozesse bei Wiedereinstieg übernehmen. Hashes und Profilpaare lokal auswerten. Förderungen, Einnahmen und Risiken erst nach der Auswertung als abgeschlossen berichten.

Geloggte Paare lassen sich mit `node reports/v4.3.0/compare-finances.cjs PRIVATER_ORDNER PRIVATER_ORDNER --matched-strategies --require-complete` prüfen. Der Bericht enthält Einzelwerte und gehört ebenfalls in den privaten Ordner. Der aktualisierte Runner `reports/v4.3.0/run-finance-matrix.sh` kann mit `FCM_RESUMABLE=1` vorhandene Prüfstände passend zu Code, Paket, Seed, Strategie und Engine fortsetzen. Für die laufenden, zuvor gepinnten Prozesse ist der ursprüngliche Runner unter `harness/` maßgeblich. Dieser ältere Runner sichert Zwischenjahre, der neue auch das letzte Jahr eines Segments.

Die lokale Fortsetzung `run-extensions.sh` wartet auf die acht verifizierten kompakten Paare. Sie übernimmt deren private Prüfstände und verlängert Profil 1 auf zehn Saisons sowie Profile 4 und 6 auf fünf. Referenz und Kandidat behalten je Profil Seed, Strategie und Paket. Die abgeschlossenen Varianten bleiben in getrennten Verzeichnissen erhalten. Der ältere Runner sichert das letzte Zwischenjahr. Die verlängerten Läufe starten ihren Browserkontext bei Referenz und Kandidat ab diesem Prüfstand an denselben Saisonübergängen neu (`FCM_MATRIX_RESTART_EACH_SEASON=1`). Sie bilden ein eigenes Vergleichspaar. Die durchgehende kompakte Messung bleibt erhalten und wird nicht mit den neu gestarteten Saisons vermischt.

Für unabhängige Reproduktionsproben kann `FCM_MATRIX_SEED_INITIAL_NATIONAL=1` auch die anfängliche Zufallsfolge nationaler Trainerangebote kontrollieren. Diese Option gehört zur Ergebnisidentität. Bereits laufende Paarvergleiche behalten ihre ursprüngliche Methode. Bei ihnen wird der nationale Seed nach der Erstellung gesetzt. Die anfängliche Zufallsfolge muss bei unabhängigen Versuchskarrieren getrennt berücksichtigt werden.


## Wiederaufnahme in der aktuellen Cloud-Umgebung

Die zuvor dokumentierten Prozesse, Ergebnisdateien und Prüfstände waren hier nicht vorhanden. Die bestätigte historische 4.3.0-Matrix bleibt gültig. Für den offenen 4.3.1-Vergleich wurden die gepinnten Kandidaten neu aus Git exportiert und das lokal vorhandene Paket 2.0.3 geprüft. Es enthält 670 native Vereine, 211 ROW-Vereine und insgesamt 23.564 Spieler.

Die gestartete Paarmessung setzt zusätzlich `FCM_MATRIX_SEED_INITIAL_NATIONAL=1` für beide Varianten. Sie darf nur mit einem Prüfstand derselben Testidentität fortgesetzt werden. Lokaler Starter: `/workspace/fcm-work/v431-private/run-deterministic.sh`. Verzeichnisse `matched/` für acht Dreisaisonpaare und `matched-extended/` für Profile 1, 4 und 6 mit 10, 5 und 5 Spielzeiten. Die verlängerten Läufe verwenden in beiden Varianten Browserneustarts an denselben Saisonübergängen. Sie sind getrennt von der kompakten Messung. Vor einem erneuten Start Prozessstatus sowie bestehende JSON-Dateien und Prüfstände prüfen. Paket und Rohdaten verbleiben ausschließlich lokal.

Der versionierte Starter `bash reports/v4.3.1/run-pairs.sh compact [Profilnummern]` setzt die Seeds und Strategien aus der Tabelle für beide Varianten. `extended` startet symmetrisch fortsetzbare Messungen für 1, 4 und 6. Für jeden Modus einen eigenen privaten `FCM_RESULTS_DIR` setzen. Vor Aufruf beide geprüften Bäume lokal bereitstellen und deren Pfade und URLs über `FCM_REFERENCE_ROOT`, `FCM_REFERENCE_BASE`, `FCM_CANDIDATE_ROOT` und `FCM_CANDIDATE_BASE` angeben. `FCM_DATABASE` verweist auf das autorisierte Originalpaket. Bestehende Prüfstände werden über den bisherigen Matrix-Runner validiert. Ein fehlgeschlagenes Profil blockiert die anderen Profile im Starter nicht. Die aktuell laufenden Prozesse bleiben unverändert.

Bei der nächsten Wiederaufnahme lagen beide Referenzergebnisse für Profile 1 und 2 einschließlich der dritten Saison vor. Die angefangenen Gegenläufe endeten ohne einen Spielabschlussprüfstand oder protokollierten Spielfehler. Nur diese Gegenläufe wurden zuerst neu gestartet. Die beiden aktiven Gruppen verwenden die Profilfolgen `1 4 5 7` beziehungsweise `2 3 6 8`. Bei einer künftigen Unterbrechung einen unvollständigen Prüfstand eines durchgehenden Profils separat sichern und nur die betroffene Variante ab Saisonbeginn neu starten. Ein Browserneustart mitten in einem Paar wäre eine zusätzliche Testbedingung. Vollständige Varianten bleiben wiederverwendbar.

`FCM_COMPACT_RESULTS_DIR` zeigt für den Modus `extended` auf `matched/`. Der Starter verifiziert den vollständig abgeschlossenen Dreisaisonlauf und übernimmt dessen letzten Prüfstand atomar in den separaten Ausgabeordner. Referenz und Kandidat verwenden ab Saison drei dieselben Browserneustarts. `node reports/v4.3.0/compare-finances.cjs PRIVATER_LANGZEITORDNER PRIVATER_LANGZEITORDNER --extended --require-complete` prüft anschließend die exakten Lauflängen und Neustartgrenzen der drei verlängerten Paare. Ausgabe nur privat speichern.

`node reports/v4.3.1/audit-finance-checkpoints.cjs PRIVATER_KANDIDATENPRUEFSTAND [WEITERE]` prüft zusätzlich den gespeicherten Zustand aller 670 nativen und 211 ROW-Vereine. Der Befehl kontrolliert gültige Kontostände, eindeutige Saisonbuchungen und die Förderobergrenzen. Er meldet für beide Bestände getrennt die Zahl negativer Konten und tatsächlich geförderter Vereine. Die Ausgabe dient der privaten Auswertung und enthält keine Einzelkonten.

Ein unvollständiger Langzeitbericht ohne zugehörigen Prüfstand kann den geprüften kompakten Saison-3-Prüfstand nicht ersetzen. Der Starter übernimmt den kompakten Prüfstand in diesem Fall und der eigentliche Langzeitlauf schreibt den Bericht neu.

Nach Abschluss aller acht kompakten Paare wurde deren strenger Vergleich separat bestätigt. Die verlängerte Messung läuft in zwei Gruppen (`extended 1` und `extended 4 6`). Ihre Launcher-Protokolle liegen in `extended-a.log` und `extended-b.log` im privaten Arbeitsordner. Die lokalen HTTP-Server sind an `127.0.0.1:4312` und `127.0.0.1:4313` gebunden. Falls die Sandbox den lokalen Socket blockiert, wird für den Loopback-Start eine Werkzeugfreigabe benötigt. Das autorisierte Paket wird ausschließlich durch den lokalen Testprozess gelesen und über eine interne Browserroute importiert. Bei Wiederaufnahme jeweils nur fehlende Teile fortsetzen und den strengen Langzeitvergleich erst aus vollständigen Paaren erstellen.

Der Starter akzeptiert optional `FCM_MATRIX_VARIANT=baseline` oder `FCM_MATRIX_VARIANT=candidate`. Damit können die ausstehenden Varianten getrennt eingeplant werden. Nach der Unterbrechung wurde Profil 4 vollständig wiederverwendet. Eine Gruppe übernimmt den noch fehlenden Zehnsaison-Kandidaten für Profil 1. Die andere setzt dessen Referenz fort und führt danach die fehlenden Varianten von Profil 6 aus. Beide Gruppen nutzen unveränderte Spielcode- und Paketpins.
