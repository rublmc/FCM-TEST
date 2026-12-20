# Inventar der beiden Programmstände

Die Angaben sind Dateigrößen in Byte. Die Zahlen zu Ereignissen, Zeitgebern, Speichern und HTML sind statische Treffer im neuen Stand. Die Modulverweise stammen aus den erkannten Funktionsaufrufen. Indirekte Aufrufe sind nur zum Teil statisch auflösbar. [Vorher](before.json) und [nachher](after.json) enthalten zusätzlich die Funktions-, Routen-, Dialog- und Ereignislisten.

| Datei | Vorher | Nachher | Listener | Timer | Speicher | DOM-Vorlagen | Verweise auf andere Module |
|---|---:|---:|---:|---:|---:|---:|---|
| academy.js | 59937 | 60120 | 9 | 0 | 5 | 0 | chronicle.js, cups.js, data.js, engine.js, finance.js, grades.js, interview.js, intl.js, life.js, loans.js, package_audio.js, squad.js, staff.js, standard.js, tactics.js, transfers.js, utils.js, world.js |
| agenda.js | 38712 | 38821 | 13 | 1 | 4 | 1 | calendar.js, coach.js, cups.js, data.js, engine.js, finance.js, gameflow.js, grades.js, interview.js, league.js, life.js, package_audio.js, packages.js, squad.js, standard.js, tactics.js, training.js, transfers.js, world.js |
| app-icon-180.png | 60153 | 60153 | – | – | – | – |  |
| app-icon-192.png | 67927 | 67927 | – | – | – | – |  |
| app-icon-512.png | 364435 | 364435 | – | – | – | – |  |
| app-icon-maskable-512.png | 218866 | 218866 | – | – | – | – |  |
| appearance.js | 1093 | 1098 | 0 | 0 | 2 | 0 |  |
| arena.webp | 111294 | 111294 | – | – | – | – |  |
| calendar.js | 81931 | 83249 | 18 | 0 | 6 | 1 | agenda.js, chronicle.js, club.js, cups.js, data.js, engine.js, finance.js, gameflow.js, grades.js, intl.js, layout.js, league.js, life.js, liveticker_engine.js, matchplan.js, package_audio.js, skills.js, sponsors.js, squad.js, standard.js, tactics.js, trainer.js, training.js, transfers.js, utils.js, visual.js, world.js |
| captain.js | 17377 | 17363 | 4 | 0 | 3 | 0 | data.js, engine.js, life.js, standard.js, tactics.js, utils.js, world.js |
| chronicle.js | 28088 | 28213 | 2 | 0 | 0 | 1 | captain.js, data.js, engine.js, gameflow.js, grades.js, intl.js, league.js, life.js, standard.js, tactics.js, utils.js, visual.js, world.js |
| classic.css | – | 143674 | 0 | 0 | 0 | 0 |  |
| club.js | 36201 | 36406 | 10 | 0 | 3 | 2 | academy.js, cups.js, data.js, engine.js, finance.js, grades.js, interview.js, intl.js, league.js, life.js, loans.js, matchplan.js, matchreport.js, menu.js, navigation.js, settings.js, sponsors.js, staff.js, standard.js, tactics.js, training.js, transfers.js, visual.js, world.js |
| coach.js | 16730 | 16757 | 1 | 0 | 1 | 0 | data.js, engine.js, interview.js, league.js, negotiation.js, package_audio.js, squad.js, trainer.js, world.js |
| components.css | 30864 | – | – | – | – | – |  |
| crowd.js | 40650 | – | – | – | – | – |  |
| cups.js | 66483 | 66611 | 6 | 0 | 0 | 2 | data.js, engine.js, finance.js, gameflow.js, layout.js, league.js, liveticker_engine.js, liveticker_ui.js, package_audio.js, skills.js, standard.js, tactics.js, trainer.js, utils.js, visual.js, world.js |
| data.js | 50320 | 50320 | 0 | 0 | 1 | 0 | package_audio.js, storage.js |
| engine.js | 27798 | 26983 | 10 | 1 | 3 | 4 | academy.js, agenda.js, appearance.js, calendar.js, captain.js, chronicle.js, club.js, coach.js, cups.js, data.js, gameflow.js, international.js, interview.js, intl.js, league.js, life.js, liveticker_engine.js, liveticker_ui.js, matchplan.js, natlive.js, navigation.js, package_audio.js, settings.js, sponsors.js, squad.js, stadium.js, staff.js, standard.js, statistics.js, storage.js, tactics.js, trainer.js, training.js, transfers.js, world.js |
| fictional.js | 2695 | 2695 | 0 | 0 | 0 | 0 |  |
| finance.js | 29496 | 29496 | 0 | 0 | 0 | 0 | academy.js, chronicle.js, cups.js, data.js, interview.js, league.js, life.js, loans.js, package_audio.js, settings.js, sponsors.js, squad.js, staff.js, standard.js, tactics.js, world.js |
| fonts/CondBold.woff | 31224 | 31224 | – | – | – | – |  |
| fonts/ExtraBoldItalic.woff | 24260 | 24260 | – | – | – | – |  |
| fonts/LICENSE.txt | 11484 | 11484 | – | – | – | – |  |
| gameflow.js | 14130 | 14800 | 4 | 0 | 0 | 0 | cups.js, data.js, engine.js, intl.js, league.js, liveticker_engine.js, natlive.js, settings.js, standard.js, tactics.js, world.js |
| geometry.css | 62312 | – | – | – | – | – |  |
| grades.js | 15645 | 15776 | 0 | 0 | 0 | 0 | academy.js, engine.js, league.js, life.js, package_audio.js, skills.js, standard.js, tactics.js, training.js, utils.js, world.js |
| index.html | 10572 | 10475 | 1 | 1 | 0 | 1 |  |
| international.js | 12275 | 12275 | 0 | 0 | 0 | 0 | cups.js, data.js, intl.js, layout.js, standard.js, statistics.js, world.js |
| interview.js | 60906 | 60989 | 3 | 0 | 1 | 2 | chronicle.js, coach.js, cups.js, engine.js, layout.js, league.js, life.js, liveticker_engine.js, package_audio.js, settings.js, standard.js, tactics.js, world.js |
| intl.js | 99052 | 99465 | 14 | 0 | 12 | 1 | cups.js, data.js, engine.js, gameflow.js, grades.js, international.js, layout.js, league.js, life.js, natlive.js, package_audio.js, skills.js, squad.js, stadium.js, standard.js, statistics.js, tactical.js, tactics.js, trainer.js, training.js, utils.js, visual.js, world.js |
| intl_data.js | 24586 | 24586 | 0 | 0 | 0 | 0 |  |
| layout.js | 22612 | 22612 | 19 | 2 | 2 | 0 | engine.js, navigation.js, package_audio.js, packages.js, settings.js, standard.js |
| league.js | 73608 | 73615 | 7 | 0 | 0 | 1 | academy.js, calendar.js, chronicle.js, coach.js, cups.js, data.js, engine.js, finance.js, gameflow.js, grades.js, international.js, interview.js, intl.js, life.js, liveticker_ui.js, loans.js, negotiation.js, package_audio.js, settings.js, skills.js, sponsors.js, squad.js, staff.js, standard.js, statistics.js, tactical.js, tactics.js, trainer.js, training.js, transfers.js, utils.js, visual.js, world.js |
| life.js | 50351 | 50189 | 3 | 0 | 5 | 0 | captain.js, chronicle.js, cups.js, data.js, engine.js, finance.js, interview.js, league.js, motivation.js, package_audio.js, staff.js, standard.js, tactics.js, trainer.js, utils.js, world.js |
| liveticker_engine.js | 133605 | 133605 | 0 | 1 | 2 | 0 | academy.js, calendar.js, captain.js, chronicle.js, cups.js, data.js, engine.js, finance.js, gameflow.js, grades.js, interview.js, layout.js, league.js, life.js, liveticker_ui.js, loans.js, matchmetrics.js, matchplan.js, motivation.js, natlive.js, package_audio.js, setpieces.js, settings.js, skills.js, sponsors.js, staff.js, standard.js, statistics.js, tactical.js, tactics.js, texts.js, trainer.js, training.js, transfers.js, utils.js, world.js |
| liveticker_ui.js | 60961 | 62302 | 31 | 0 | 0 | 2 | club.js, cups.js, data.js, engine.js, grades.js, intl.js, league.js, liveticker_engine.js, matchplan.js, matchreport.js, natlive.js, navigation.js, package_audio.js, setpieces.js, settings.js, skills.js, standard.js, tactical.js, tactics.js, utils.js, visual.js, world.js |
| loans.js | 47655 | 47787 | 6 | 0 | 4 | 0 | cups.js, data.js, engine.js, finance.js, interview.js, league.js, life.js, negotiation.js, package_audio.js, settings.js, squad.js, standard.js, tactics.js, transfers.js, world.js |
| logo.png | 54922 | 54922 | – | – | – | – |  |
| manifest.webmanifest | 710 | 710 | 0 | 0 | 0 | 0 |  |
| matchmetrics.js | 7605 | 7605 | 0 | 0 | 0 | 0 | liveticker_engine.js, matchplan.js, standard.js, statistics.js, tactical.js |
| matchplan.js | 60584 | 61464 | 11 | 0 | 4 | 2 | agenda.js, chronicle.js, cups.js, data.js, engine.js, gameflow.js, grades.js, interview.js, league.js, liveticker_engine.js, matchmetrics.js, package_audio.js, settings.js, skills.js, sponsors.js, standard.js, tactical.js, tactics.js, training.js, utils.js, visual.js, world.js |
| matchreport.js | 6711 | 6711 | 0 | 0 | 0 | 0 | data.js, standard.js |
| menu.js | 11341 | 9100 | 3 | 0 | 0 | 0 | agenda.js, calendar.js, data.js, engine.js, gameflow.js, league.js, life.js, natlive.js, navigation.js, squad.js, standard.js, tactics.js, world.js |
| motivation.js | 11674 | 11609 | 0 | 0 | 0 | 0 | chronicle.js, engine.js, grades.js, layout.js, life.js, skills.js, squad.js, standard.js, tactics.js, training.js, world.js |
| natlive.js | 21603 | 21663 | 2 | 0 | 1 | 1 | data.js, engine.js, grades.js, intl.js, league.js, liveticker_engine.js, package_audio.js, skills.js, standard.js, tactics.js, trainer.js, utils.js, world.js |
| navigation.js | 16566 | 16345 | 3 | 0 | 0 | 4 | cups.js, engine.js, gameflow.js, layout.js, settings.js, standard.js, world.js |
| negotiation.js | 24893 | 25022 | 3 | 0 | 0 | 0 | life.js, navigation.js, package_audio.js, settings.js, standard.js |
| next.css | 68456 | – | – | – | – | – |  |
| package_audio.js | 20214 | 20214 | 5 | 5 | 0 | 0 | layout.js, packages.js, settings.js, standard.js |
| packages.js | 28640 | 28695 | 0 | 1 | 1 | 0 | data.js, package_audio.js, pwa.js, standard.js, storage.js, zipdata.js |
| pwa.js | 16980 | 17113 | 20 | 3 | 0 | 1 | engine.js, layout.js, packages.js, storage.js |
| setpieces.js | 19404 | 20356 | 6 | 0 | 1 | 0 | cups.js, data.js, engine.js, grades.js, league.js, liveticker_engine.js, skills.js, standard.js, tactics.js, training.js, visual.js |
| settings.js | 22114 | 22967 | 19 | 0 | 1 | 1 | appearance.js, data.js, engine.js, layout.js, navigation.js, package_audio.js, packages.js, storage.js |
| setup.js | 27373 | 27510 | 23 | 0 | 0 | 8 | appearance.js, data.js, fictional.js, packages.js, standard.js, storage.js |
| skills.js | 24686 | 24633 | 0 | 0 | 0 | 0 | data.js, life.js, package_audio.js, standard.js, tactics.js, training.js, utils.js, world.js |
| sound.js | 76683 | 76683 | 4 | 14 | 0 | 0 | layout.js, package_audio.js, settings.js, standard.js |
| sponsors.js | 41919 | 41924 | 5 | 0 | 3 | 1 | data.js, engine.js, finance.js, league.js, life.js, negotiation.js, package_audio.js, squad.js, standard.js, tactics.js, visual.js, world.js |
| squad.js | 89918 | 90321 | 31 | 1 | 9 | 3 | academy.js, agenda.js, cups.js, data.js, engine.js, finance.js, grades.js, interview.js, intl.js, league.js, life.js, loans.js, motivation.js, navigation.js, negotiation.js, package_audio.js, settings.js, skills.js, staff.js, standard.js, tactics.js, transfers.js, visual.js, world.js |
| stadium-neutral.svg | 1803 | 1803 | – | – | – | – |  |
| stadium.js | 21138 | 21169 | 5 | 0 | 2 | 1 | data.js, engine.js, finance.js, life.js, package_audio.js, sponsors.js, stadium3d.js, visual.js, world.js |
| stadium3d.js | 30250 | 30258 | 11 | 2 | 0 | 1 | packages.js, sponsors.js, standard.js, trainer.js, utils.js |
| staff.js | 15558 | 15820 | 2 | 0 | 2 | 0 | agenda.js, coach.js, data.js, engine.js, finance.js, negotiation.js, package_audio.js, squad.js, standard.js, world.js |
| standard.js | 8511 | 8625 | 2 | 1 | 0 | 5 | club.js, data.js, gameflow.js, matchplan.js, navigation.js, settings.js, visual.js, world.js |
| start.html | 5759 | 5639 | 1 | 1 | 0 | 1 |  |
| statistics.js | 22854 | 22873 | 4 | 0 | 0 | 1 | academy.js, club.js, cups.js, data.js, engine.js, grades.js, international.js, intl.js, layout.js, league.js, squad.js, standard.js, trainer.js, utils.js, visual.js, world.js |
| storage.js | 21778 | 21778 | 0 | 1 | 22 | 0 | data.js, layout.js, package_audio.js, packages.js, standard.js |
| sw.js | 13779 | 13611 | 4 | 1 | 0 | 0 | standard.js |
| symbols.svg | – | 5434 | – | – | – | – |  |
| tactical.js | 21583 | 21583 | 4 | 0 | 6 | 0 | chronicle.js, data.js, engine.js, gameflow.js, league.js, matchplan.js, settings.js, skills.js, standard.js, tactics.js, training.js, utils.js |
| tactics.js | 43040 | 43248 | 23 | 0 | 9 | 1 | captain.js, chronicle.js, data.js, engine.js, gameflow.js, grades.js, liveticker_engine.js, matchplan.js, packages.js, setpieces.js, skills.js, standard.js, tactical.js, training.js, visual.js |
| texts.js | 47287 | 47287 | 0 | 0 | 0 | 0 | captain.js, cups.js, data.js, engine.js, finance.js, gameflow.js, interview.js, league.js, liveticker_engine.js, package_audio.js, setpieces.js, settings.js, standard.js, world.js |
| trainer.js | 47356 | 47467 | 6 | 2 | 1 | 2 | captain.js, coach.js, cups.js, data.js, engine.js, finance.js, gameflow.js, international.js, interview.js, intl.js, layout.js, life.js, package_audio.js, packages.js, squad.js, standard.js, storage.js, tactics.js, utils.js, visual.js, world.js |
| training.js | 41540 | 41650 | 6 | 0 | 4 | 1 | agenda.js, calendar.js, chronicle.js, data.js, engine.js, gameflow.js, grades.js, intl.js, life.js, package_audio.js, skills.js, staff.js, standard.js, tactics.js, utils.js, visual.js, world.js |
| transfers.js | 99280 | 99417 | 14 | 0 | 6 | 0 | academy.js, agenda.js, chronicle.js, cups.js, data.js, engine.js, finance.js, grades.js, international.js, interview.js, intl.js, league.js, life.js, loans.js, negotiation.js, package_audio.js, settings.js, skills.js, squad.js, standard.js, statistics.js, tactics.js, world.js |
| utils.js | 3020 | 3020 | 0 | 0 | 0 | 0 | package_audio.js |
| vendor/pako-LICENSE.txt | 1104 | 1104 | – | – | – | – |  |
| vendor/pako-inflate.js | 22682 | 22682 | 0 | 0 | 0 | 0 |  |
| visual.js | 3879 | 3879 | 1 | 0 | 0 | 0 | data.js, navigation.js, packages.js |
| world.js | 46761 | 46638 | 0 | 0 | 0 | 0 | academy.js, agenda.js, calendar.js, coach.js, cups.js, data.js, engine.js, finance.js, gameflow.js, international.js, interview.js, intl.js, league.js, life.js, loans.js, motivation.js, package_audio.js, settings.js, sponsors.js, squad.js, stadium.js, staff.js, standard.js, tactics.js, texts.js, training.js, transfers.js, utils.js |
| zipdata.js | 7004 | 7004 | 0 | 0 | 0 | 0 |  |
