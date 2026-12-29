# Fortschritt · 4.3.1 TEST · Build 4301

29.12.2026. Branch `dev/v4.3.1` auf `c57fb90` angelegt. [Soll-Ist-Matrix](SOLL-IST.md) liegt vor. Getrennte Folgebranches sind erst nach den jeweiligen Abnahmen vorgesehen.

Als Nächstes vorhandene 4300-Messdaten nach Liga und Einnahmentyp auswerten, die Gehaltsreserve bei Leihverträgen anhand eines gezielten Falls verifizieren und die Projekt-Förderung mit bestehenden Buchungswegen verbinden. LIVE bleibt 4203.

Der isolierte Kandidat und erste gezielte Prüfungen sind umgesetzt. Die Transferreserve verwendet die Vertragsquote eingehender und ausgehender Leihen. Ein Index für verleihende Vereine vermeidet einen Weltkaderdurchlauf pro Transferanfrage. Das Fan-Angebot erscheint im vorhandenen Posteingang. Der Zuschuss wird als direkte Beteiligung an einem tatsächlich gestarteten NLZ-Ausbau verrechnet. Die KI-Abrechnung berücksichtigt vergleichbare Zuschüsse ausschließlich bei bestehenden Entwicklungsausgaben, einschließlich der vorhandenen ROW-Abrechnung. Gegenleistungen und Förderstatus müssen in der breiteren Matrix noch geprüft werden.

Die Originaldatenbank-Stichprobe auf 4.3.0 untersuchte 21 Erstligen und 350 Vereine bei mittlerem Ligaplatz. Der Kalibrierungsmedian liegt in 17 Erstligen auf der Untergrenze 0,5. England, Italien, Spanien und Saudi-Arabien lagen darüber. Die Untergrenze nivelliert einen Teil der Unterschiede. Eine Änderung der Geldformel erfolgt erst nach Bewertung von Gehältern, Einnahmen und Liquidität gemeinsam. Der rohe Tarif und die aktuelle Kalibrierung bleiben für den ersten Vergleich unverändert.

Der gepaarte Runner übernimmt Seed und Managementstrategie als Parameter. Optionale Prüfstände enthalten nach jedem vollständig abgeschlossenen Zwischenjahr den Spielstand, den Zufallsgeneratorzustand und die bisherige Messung. Die Dateizuordnung prüft Engine, Profil, Strategie sowie Kernel- und Paketsumme. Der Prüfstand wird lokal atomar ersetzt. Eine praktische Wiederaufnahmeprobe steht aus.

Die kompakte Vergleichsmatrix ist auf dem Code-Kandidaten `d34cd00` gestartet. Acht Profilpaare, drei Seeds und vier Strategien stehen in [MATRIX.md](MATRIX.md). Die Browser- und Fortsetzungsprüfung kann im privaten Prüfbereich unabhängig davon laufen. Es gibt noch keine TEST-Auslieferung für 4301.

Chromium und WebKit haben eine unabhängige 4300-Kopie mit Originaldatenbank übernommen und die reguläre Förderung sowie den Mehrfensterfall geprüft. Chromium ist durchgehend durch die Updateprobe gelaufen. WebKit wiederholt den gezielten Schreibfehler nach einem Timeout. Der fortsetzbare Runner kann nun auch den letzten abgeschlossenen Saisonstand eines Prüfsegments weitergeben. Am bereits gepinnten Spielcode und an den laufenden Profilen wurde nichts geändert.

Die Updateprobe in WebKit wurde erfolgreich wiederholt. Beide Browser bestanden auch die private 4.2.3-Kopie und Offline-Wiederaufnahme. In der anschließenden Auslieferungsprüfung wurde die Versionsantwort des Workers auf 4.3.1 korrigiert. Der neue Worker-Nachtest läuft. Die [Finanzanalyse](FINANZANALYSE.md) enthält Start-Mediane aus allen 670 nativen Vereinen sowie eine kontrollierte Preisprobe und die Ausgangsverteilung von Gehältern und Marktwerten.

Die Förderentscheidung speichert ihren Seed jetzt dauerhaft pro Karriere. Änderungen am Zufallsgenerator für Nationaltrainerangebote können den Förderentscheid dadurch nicht verschieben. `dfd410e` ersetzt `d34cd00` vor dem ersten Gegenlauf. Alle laufenden 4300-Referenzen bleiben gültig und unverändert. Die Fünf- und Zehnsaison-Fortsetzung wartet auf die validierte kompakte Matrix. [Matrix und Rückkehr in die laufende Prüfung](MATRIX.md)

Die erste Förderkalibrierung nutzte zwei abgeschlossene 4300-Saisons. 179 von 669 nativen KI-Vereinen wären im Wiederholungsszenario grundsätzlich förderfähig. Der fortgesetzte 4300-Referenzfall mit Seed 4319 erreichte den zweiten Saisonabschluss. Der reine Import der fachlichen Felder bestand, die weitere Partie- und Finanzfolge wich jedoch vom durchgehenden Prozess ab. Der Runner prüft daher für die langen Vergleiche einen frischen Browserkontext an denselben Saisonübergängen beider Varianten. Die laufende kompakte Matrix wird weiterhin durchgehend gemessen.

Der gezielte WebKit-Fehlerfall beim Speichern vor einem Update war erneut reproduzierbar. Build 4301 behandelt den synchronen IndexedDB-Abbruch im Kandidaten `8d271c5` direkt. Der Kandidatenpin wurde vor dem ersten Gegenlauf aktualisiert. Der abschließende Browsernachweis läuft. Der gespeicherte 4300-Prüfstand ließ sich bereits in 4301 mit gleichen fachlichen Daten öffnen.

Der WebKit-Nachtest für den synchronen Speicherabbruch bestand nach Erfassung beider Speicherhinweise im Prüfcode. In beiden Browsern blieben die installierte Originaldatenbank 2.0.3, das Originalgrafikpaket 1.4 und zwei neutrale Pakete nach Update und Offline-Neustart prüfsummengleich. Der Release-Gate bleibt wegen der Mehrjahresvergleiche offen.
