# Technische Abnahme 3.6.0 TEST

Die Abnahmeszenarien beziehen sich auf den isolierten Kandidaten und erzeugte Testspielstände. Die [Auftragsmatrix](uebergabe/AUFTRAG.md), die [Checkliste](uebergabe/CHECKLISTE.md) und die [Testergebnisse](uebergabe/TESTERGEBNISSE.md) enthalten die Detailanforderungen und Nachweise.

| Bereich | Nachweis |
| --- | --- |
| Oberfläche | Übernommene Layoutmatrix für 15 Routen in Chromium und WebKit, neue Statistikansichten und vollständige Nationalturniere zusätzlich in den acht Zielgrößen geprüft. |
| Stadion | Drehung, Inaktivität außerhalb des Dialogs, sechs Kapazitäten und abweichende Dach-, Ausbau-, VIP- und Stehplatzzustände. JS-Heap-Vergleich nach 50 zusätzlichen Öffnungen in Chromium. |
| Kern und Sound | Extraktion erneut erzeugt. Berechnung von Stärke, Form, Spieltick, Nationalturnieren, Transfers und Krediten sowie Sound-Routing und Crossfade gegen 3.5.0 auf unveränderten Quelltext verglichen. Der Formationseditor ist byteidentisch. Die vorhandenen 3.5.0-Nachweise zu Originalsound und fünf Spielzeiten gelten für die unveränderten Routinen weiter. |
| Spielstände | Importkopien aus 2.3.3 und 3.1.0–3.5.0, Rückkehr aus dem Nationaltrainerkontext, erneute Aktivierung, neutrale Datenbank-, Grafik- und Soundpakete. |
| Termin und Verein | Transferfenster, Konkurrenzgebote, Monatsrate und Sondertilgung, Personalabfindung, Sponsorkündigung, Terminabsage bei Unterdeckung und NLZ-Fertigstellung. |
| PWA | Getrennter Offline-Neustart nach Serverstopp; nach Änderungen legt die aus den aktuellen Assets erzeugte Worker-Liste einen neuen, versionsspezifischen Cache an. |
| Update | [Update- und Rückfallplan](UPDATE-RUECKFALL.md) für den getrennten späteren Test von 4.0.0. |

Die Profilwerte stammen aus der Cloud und messen JavaScript-Heap bzw. Renderaufrufe. Das tatsächliche Rendering und die Speichernutzung auf einem physischen iPhone bleiben Teil der persönlichen Abnahme. Der Hörtest mit dem privaten Originalsound 242 liegt ebenfalls beim Auftraggeber.

## Versioniertes Backup

`backups/FC_Manager_27_v3.6.0.zip` ist mit `reports/v3.6.0/backup.py` aus dem Kandidaten erzeugt. ZIP-Integritätsprüfung, Vollständigkeit des Dateiverzeichnisses, Bytevergleich nach dem Entpacken und Prüfung mit `sha256sum --check` sind bestanden. Chromium und WebKit haben eine neue Karriere aus dem entpackten ZIP nach Abschalten des Servers wieder aufgenommen.

Die Auslieferungsprüfung verwendet den festen Kandidaten-Commit und vergleicht den vorgesehenen FCM-TEST-Pfad über HTTPS mit allen Kandidatendateien. Der Workflow-Lauf 50900546795 und der unabhängige HTTPS-Vergleich bestanden. Chromium setzte eine auf dem öffentlichen Testpfad neu angelegte Testkarriere nach Umschalten auf Offlinebetrieb fort.
