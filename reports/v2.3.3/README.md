# FC MANAGER 27 · Testkandidat 2.3.3

**Branch** dev/v2.3.3 in rublmc/FCM-TEST  
**Spielcode** c4f2a1d974797c97b1ce8c0f5d9792af56114c81  
**Basis** 2.3.2 bei 3a1323facad2f3a483c21057f9c7983ddf649538

[Spielverzeichnis](../../candidates/v2.3.3-release) · [ZIP](../../backups/FC_Manager_27_v2.3.3.zip) · [SHA-256](../../backups/FC_Manager_27_v2.3.3.zip.sha256) · [Tests wiederholen](../../tests/v2.3.3/README.md)

| Dokument | Inhalt |
|---|---|
| [Änderungen](CHANGELOG.md) | Zwischenstände, Versionskennung und Testpfad |
| [Design](DESIGN.md) | Struktur, Komponenten, tatsächliche Sichtprüfung |
| [Bildvergleich](BILDER.md) | 75 Ansichten und Sonderzustände in drei Bildschirmgrößen je Stand |
| [Inventar und Bereinigung](AUDIT.md) | Dateimatrix, Änderungen und erhaltene Abhängigkeiten |
| [Tests und Grenzen](TESTS.md) | Ergebnisse, Fehler, Wiederholungen und iPhone-Prüfschritte |
| [Laufzeiten](MESSUNG.md) | Mediane und Messbedingungen |
| [ZIP-Prüfung](zip.json) | Dateiliste, Integrität und Wiederherstellung |

Die neue Darstellung wird von tribune.css gesteuert. bindings.css enthält ausgewählte Funktionen der Positions- und Gestensteuerung sowie technische Layoutregeln. 40.860 CSS-Bytes ersetzen 143.674. Die Tests bestätigen gleiche erfasste Spielwerte in der Vergleichssaison. Die Zeitwerte sind je nach Ansicht unterschiedlich. Der Median beim Wiederladen lag bei 922 statt 887 ms.

Der Kandidat steht zur persönlichen Prüfung bereit. Die iOS-Geräteprüfung und die persönliche Designabnahme stehen aus. Die WebKit-Netzwerkemulation hat einen offenen Teilbefund. Zwei getrennte Tests ohne laufenden HTTP-Server bestanden. Keine Veröffentlichung in FCM.
