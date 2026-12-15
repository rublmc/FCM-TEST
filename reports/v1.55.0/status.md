# v1.55.0 – Stand des Release-Kandidaten

- Release-Commit `dbd43a685876a3af5b9a0be4dcac30474ae186f5`.
- [GitHub Actions 49593284505](https://github.com/rublmc/FCM-TEST/actions/runs/49593284505). Browserprüfung, Benchmark, drei deutsche Langzeitprüfungen, vollständige internationale Langzeitprüfung und Paketjob erfolgreich.
- Umfang der Langzeittests des Kandidaten: 90 deutsche, 30 länderübergreifende mit Deutschland, Frankreich und Niederlanden sowie 30 Vollwelt-Spielzeiten. Zusammen 510.900 erfasste Ligaspiele. Die 90 deutschen Spielzeiten entsprechen den v1.54.0-Kontrollläufen. Europapokalspiele wurden zusätzlich ausgespielt.
- Direktmigration aus 1.53.0 und 1.54.0, beide Designs und 172 Layoutmessungen, gezielte Prüfungen von Nachholspielen und Speicherfehlern sowie Offline-Start und Offline-Neuladen eines gespeicherten Spiels sind bestätigt.
- Das geprüfte Spielarchiv enthält 90 Spieldateien und keine Testdateien. Prüfsumme siehe [archive-verification.txt](archive-verification.txt). Die 38 Browserbilder befinden sich im gesonderten Screenshot-Archiv.
- Offen bleiben der Anstieg negativer Budgets im Langzeitverlauf, einzelne unter den Testbedingungen langsamere Messwerte und die Prüfung auf physischer iPhone- und iPad-Hardware. Weitere Grenzen stehen im [Abschlussbericht](abschlussbericht.md).
