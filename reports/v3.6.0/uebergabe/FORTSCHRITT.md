# Fortschritt 3.6.0

Basis 0d8dadffa4ac08d7122ec1f7dc49be8be2ddff2f, auf dev/v3.5.0 bestätigt. GitHub Pages /FCM-TEST/test-v3500/ liefert 3.5.0. Bereitstellung separat über FCM-TEST main bei acae5b55b43bfe3e0adee0865a2eaf23daa5bc8c. Lokale Folgeänderungen im alten Worktree blieben dort erhalten. Der neue Worktree zweigt vom gesicherten Commit ab.

Arbeitspaket A, erste geprüfte Umsetzung: neues lokal gerendertes 3D-Modell in stadium-scene.js und stadium-viewer.js; Datenprojektion und isolierte Versionskennung aktualisiert. Browsernachweise für 40.500 Plätze, Rotation und Stopp liegen vor. Referenzvergleich für weitere Kapazitäten und Leistungsmessung gehören zur Qualitätssicherung. Nächster Schritt: kompakte Spielerlisten und allgemeine Tabellen.

Arbeitspakete B und C: kompakte Tabellen inkl. zweizeiliger Trainings-, Vertrags-, Transfer- und Jugenddarstellung; Flaggen- und Snapshot-Projektion, Geldbeträge, Wappentabelle, Kalender-Restlaufzeit und Entfernung der zwei überflüssigen Taktikbedienungen. Die vorherige Datenkompatibilität bleibt im Spielkern erhalten. Nächster Schritt: Presse, Chronik und Administration vervollständigen und den Nationaltrainerpfad mit realer Spielverarbeitung prüfen.

Arbeitspaket D, erste geprüfte Abdeckung: Nationaltrainerpflichtspiele können über die originale Aufstellung live oder als Ergebnis verarbeitet werden. Klubkopf und Kapitän bleiben im temporären Nationalkontext geschützt. Sportpresse, Zeitungsausgabe, Terminaktionen und Vereinschronik verwenden echte Spielstanddaten. Administrationsstatus und ursprünglicher Länderpaketimport arbeiten im isolierten TEST-Speicher. Seltene Kosten-/Transferfälle sowie Nationalturniere werden gesondert geprüft.

Wiederaufnahme: Remote-Ref und sauberer Checkout stimmten bei `816f13b816d7b8ba258c4e25d56a1911e5f9e697` überein. Arbeitspaket D um Chromium-Nachweise zu Fensterbeginn, Kredit und einem live gespielten EM-Finale ergänzt. Der Bestätigungsdialog zur Sofortberechnung weist auf die automatische Wahl der Aufstellung hin. Die ursprüngliche Aufstellungs- und Simulationslogik bleibt erhalten.

Der erste Zwischencommit `210e6f1` wurde auf GitHub gesichert. Die Nationalteams zeigen gespeicherte Resultate jetzt auch für abgeschlossene Gruppenrunden. Chromium und WebKit haben die neuen Vereins- und Turnierfälle sowie synthetische Spielstandkopien und getrennte Offline-Wiederaufnahme geprüft. Das Stadionprofil ergänzt sechs Kapazitäten und wiederholtes Öffnen. Der Update- und Rückfallplan für eine spätere 4.0.0 steht in UPDATE-RUECKFALL.md.

Die Schnittstellen aus 2.3.3 für ewige Tabelle und Spielervergleich sind wieder in der Oberfläche erreichbar. Das Statistikzentrum zeigt außerdem Saisonarchiv, Vereinsrekorde, Trainerstationen, internationale Daten und Taktikbilanz. Gespeicherte Teilarchive und vorhandene Scout-Rechte werden berücksichtigt. Die Sichtprüfung führte zu kürzeren Beschriftungen in der Zentrale und Stadionverwaltung.

Der Abnahmekandidat `fc47539` und das geprüfte ZIP sind auf dev/v3.6.0 gesichert. FCM-TEST main sichert in `ffb0d44` ausschließlich die Ergänzung des bestehenden Pages-Workflows. Der Kandidat wurde aus dem festen Commit unter `/FCM-TEST/test-v3600/` ausgeliefert und öffentlich geprüft. Die persönliche iPhone- und Hörabnahme bleibt beim Auftraggeber.
