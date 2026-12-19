# Ereignisse und Soundauswahl

Eine Zuordnung besteht aus `category` und `event`. Die optionale Auswahl über `side`, `stadiumSize`, `clubId`, `clubName`, `clubAliases`, `opponentClubId` und `conditions` schränkt sie auf passende Situationen ein. Die Größenbänder sind unter 20.000, 20.000 bis 44.999 und ab 45.000 Plätzen. `clubId` hat Vorrang. Namens- und Aliasabgleiche müssen auf genau einen im Spielstand vorhandenen Verein zeigen. Ungeprüfte Gegnergesänge und Proteste werden ignoriert. Für „You'll Never Walk Alone“ wird die Zuordnung als Protest verworfen.

| Kategorie | Auslöser |
| --- | --- |
| `teamTalk` | `motivate`, `fullThrottle`, `calm`, `tactical`, `wakeUp` und `effort` nach vorhandener Trainerwahl. `praise`, `praiseStrong`, `goodAttack`, `goodMidfield`, `overconfidence`, `encourage`, `protectLead`, `invitePressure`, `dissatisfied`, `performanceCriticism`, `disappointed`, `defenceCriticism`, `midfieldCriticism`, `finishingCriticism`, `noChances`, `slowStart` und `timid` zusätzlich nach tatsächlichem Zwischenstand, Schüssen, Ballbesitz oder Ausrichtung |
| `negotiation` | `rejected`, `lowOffer`, `positive` und `accepted` nach der berechneten Reaktion. Ohne Prüfung höchstens acht Sekunden, mit `reviewed: true` höchstens 30 Sekunden |
| `ambience` | `stadium.loop` als Hintergrund in laufenden Spielhälften |
| `chants` | `chant`, `cheer`, `clap`, `drums` bei passender Stadionreaktion. `victory`, `title`, `protest` und `poorPerformance` bei tatsächlichen Spielergebnissen oder Titelgewinn |
| `announcer` | `goal` beim Tor des zugehörigen Teams |
| `events` | `goal`, `chance`, `corner`, `card`, `injury`, `kickoff`, `halftime`, `fulltime` |

`conditions` unterstützt `score` (`leading`, `level`, `trailing`), `phase`, `side`, `minMinute`, `maxMinute`, `minGoalDifference`, `maxGoalDifference`, `minOwnShots`, `maxOwnShots`, `opponentClubId` und `playerId`. Ein Spielerbezug bleibt stumm, wenn kein tatsächlicher Spielerbezug am Ereignis vorliegt. Es gibt keine eigene Halbzeitoption zum Lob eines Einzelspielers in 2.0.2. Die Spielmechanik wurde dafür nicht erweitert.

`priority` 0–100 priorisiert parallele Vordergrundereignisse. Konkrete Vereins-, Stadion- und Seitenzuordnungen haben Vorrang. Bei gleichwertigen Treffern wird zufällig und möglichst ohne direkte Wiederholung gewählt. `cooldownMs` begrenzt Wiederholungen und `volume` skaliert den Kanalpegel. Importierte Hintergrundatmosphäre wird bei Vordergrundsound abgesenkt.

Nur die gewählte importierte Halbzeitansprache hält den Ticker an. Ende, Überspringen und Ausschalten des Gesamtsounds setzen den bestehenden Ablauf einmalig fort. Bei blockierter Wiedergabe oder Timeout bleibt der normale Halbzeitknopf verfügbar. `pauseTicker` bleibt als Metadatum erhalten. Stadion, Gesänge und Verhandlungen lösen auch mit gesetztem `pauseTicker` keine Spielpause aus.

Die Felder `originalCategory`, `originalMappings`, `clubHint`, `context` und `originalFile` bleiben im exportierten Originalpaket erhalten. Unbekannte Zuordnungen werden angezeigt und bleiben stumm. Die fünf ausgeschlossenen Dateinamen werden auch in `originalFile` geprüft. `Trainer.mp3` erfordert eine unterstützte Zuordnung und `reviewed: true`.

Die bereitgestellten Testsignale sind erzeugte Sinustöne. Das vorbereitete private Soundpaket und dessen 17 Originalaufnahmen lagen im Workspace nicht vor. Die eigene Verzeichnisbelegung wurde deshalb nicht einzeln verifiziert.
