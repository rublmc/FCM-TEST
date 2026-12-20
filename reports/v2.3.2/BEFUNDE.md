# Zuordnung der statischen Befunde

ESLint prüfte jede Datei als klassisches Skript. A und B stehen für entfernte oder konsolidierte Befunde. C umfasst weiterhin gebundene globale Symbole. Bei D ist die Nutzung unklar oder eine Änderung berührt den geschützten Funktionsumfang. Die Zuordnung C beruht auf einer zusätzlichen Fundstelle in HTML oder JavaScript und kann auch eine Test- oder Kompatibilitätsreferenz betreffen. Einzelne Befunde sind lokale Namensgleichheiten.

| Datei | Zeile in 2.3.1 | Kategorie | Befund |
|---|---:|:---:|---|
| academy.js | 261 | A | 'club' is assigned a value but never used. |
| academy.js | 507 | D | 'aiHoardingReport' is defined but never used. |
| academy.js | 741 | C | 'YOUTH_TEAM_MAX' is assigned a value but never used. |
| club.js | 183 | A | 'uid' is assigned a value but never used. |
| crowd.js | 13 | A | 'CrowdSynth' is assigned a value but never used. |
| crowd.js | 443 | A | 'R' is assigned a value but never used. |
| data.js | 5 | C | 'GAME_VERSION' is assigned a value but never used. |
| data.js | 6 | C | 'ASSET_VERSION' is assigned a value but never used. |
| data.js | 7 | D | 'GAME_BUILD_DATE' is assigned a value but never used. |
| data.js | 9 | C | 'FORMATIONS' is assigned a value but never used. |
| data.js | 26 | C | 'FORMATION_COORDS' is assigned a value but never used. |
| data.js | 112 | C | 'POS_GROUPS' is assigned a value but never used. |
| data.js | 127 | C | 'POS_ORDER' is assigned a value but never used. |
| data.js | 133 | C | 'MAX_BENCH_SIZE' is assigned a value but never used. |
| data.js | 138 | C | 'SPONSOR_BRANDS_MAIN' is assigned a value but never used. |
| data.js | 147 | C | 'SPONSOR_BRANDS_KIT' is assigned a value but never used. |
| data.js | 157 | C | 'SPONSOR_BRANDS_NAMING' is assigned a value but never used. |
| data.js | 168 | C | 'SPONSOR_BRANDS_BOARDS' is assigned a value but never used. |
| data.js | 177 | C | 'REGIONAL_FRIENDLY_CLUBS' is assigned a value but never used. |
| data.js | 183 | C | 'INTERNATIONAL_TOP_CLUBS' is assigned a value but never used. |
| data.js | 189 | C | 'TRAINING_CAMPS' is assigned a value but never used. |
| data.js | 229 | C | 'CLUB_EVENTS' is assigned a value but never used. |
| data.js | 312 | C | 'WINTER_EVENTS' is assigned a value but never used. |
| data.js | 477 | C | 'UI' is assigned a value but never used. |
| data.js | 532 | C | 'liveMatchState' is assigned a value but never used. |
| data.js | 533 | C | 'liveTickerTimer' is assigned a value but never used. |
| data.js | 536 | C | 'activeNegotiation' is assigned a value but never used. |
| data.js | 537 | C | 'interviewState' is assigned a value but never used. |
| data.js | 540 | C | 'MAX_SQUAD_SIZE' is assigned a value but never used. |
| data.js | 541 | C | 'MAX_SQUAD_USER' is assigned a value but never used. |
| data.js | 542 | C | 'MIN_SQUAD_SIZE' is assigned a value but never used. |
| data.js | 644 | D | 'applyPackageToDatabaseSnapshot' is defined but never used. |
| data.js | 654 | C | 'TOP_COUNTRIES' is assigned a value but never used. |
| data.js | 677 | C | 'WINTER_BREAK_WEEKS' is assigned a value but never used. |
| data.js | 683 | C | 'COUNTRY_LABELS' is assigned a value but never used. |
| data.js | 684 | C | 'COUNTRY_FLAGS' is assigned a value but never used. |
| data.js | 686 | C | 'UEFA_EXCLUDED' is assigned a value but never used. |
| data.js | 691 | C | 'FRIENDLY_LIVE_KEY' is assigned a value but never used. |
| data.js | 692 | C | 'FRIENDLY_MAX_SUBS' is assigned a value but never used. |
| data.js | 693 | C | 'CAMP_DURATIONS' is assigned a value but never used. |
| data.js | 696 | C | 'AI_COACH_STYLES' is assigned a value but never used. |
| data.js | 703 | C | 'CAMP_FOCUS' is assigned a value but never used. |
| data.js | 715 | C | 'CAMP_INTENSITY' is assigned a value but never used. |
| data.js | 721 | C | 'WINTER_CAMPS' is assigned a value but never used. |
| data.js | 745 | C | 'STAFF_ROLES' is assigned a value but never used. |
| data.js | 757 | C | 'STAFF_FIRST_NAMES' is assigned a value but never used. |
| data.js | 758 | C | 'STAFF_LAST_NAMES' is assigned a value but never used. |
| data.js | 763 | C | 'WEATHER_TYPES' is assigned a value but never used. |
| data.js | 778 | C | 'WEATHER_COMMENTS' is assigned a value but never used. |
| data.js | 795 | C | 'FINANCE_CATEGORIES' is assigned a value but never used. |
| engine.js | 224 | B | 'buildBackupReminderHtml' is defined but never used. |
| fictional.js | 2 | C | 'FICTIONAL_DB_ID' is assigned a value but never used. |
| finance.js | 520 | D | 'auditFinanceLedger' is defined but never used. |
| interview.js | 609 | A | 'club' is assigned a value but never used. |
| intl.js | 1247 | D | 'st' is assigned a value but never used. |
| intl_data.js | 11 | C | 'NATIONS' is assigned a value but never used. |
| intl_data.js | 65 | C | 'NAT_BANNED' is assigned a value but never used. |
| intl_data.js | 68 | C | 'NAT_TOURNAMENT_HOSTS' is assigned a value but never used. |
| intl_data.js | 76 | C | 'WM_QUOTAS' is assigned a value but never used. |
| intl_data.js | 82 | C | 'NAT_FLAGS' is assigned a value but never used. |
| intl_data.js | 161 | C | 'NAT_NAME_POOLS' is assigned a value but never used. |
| intl_data.js | 187 | C | 'NAT_NAME_POOL_OF' is assigned a value but never used. |
| league.js | 145 | D | 'getMentalityGoalMult' is defined but never used. |
| league.js | 728 | D | 'loansBack' is assigned a value but never used. |
| league.js | 1126 | D | 'applyPromotionRelegation' is defined but never used. |
| league.js | 1210 | D | 'isPreseason' is assigned a value but never used. |
| league.js | 1211 | D | 'userMaxMd' is assigned a value but never used. |
| league.js | 1309 | D | 'isTopTier' is assigned a value but never used. |
| life.js | 40 | A | 'traitBadgeHtml' is defined but never used. |
| life.js | 148 | D | 'won' is assigned a value but never used. |
| life.js | 149 | D | 'lost' is assigned a value but never used. |
| life.js | 345 | D | 'buildSeasonFanEventsHtml' is defined but never used. |
| life.js | 373 | D | 'bindSeasonFanEvents' is defined but never used. |
| liveticker_engine.js | 2100 | D | 'benchAllSet' is assigned a value but never used. |
| liveticker_ui.js | 331 | A | 'isTopTier' is assigned a value but never used. |
| matchmetrics.js | 23 | C | 'MATCH_CHANCE_LABEL' is assigned a value but never used. |
| menu.js | 111 | B | 'renderMenuView' is defined but never used. |
| motivation.js | 14 | A | 'MOT_FLOOR' is assigned a value but never used. |
| natlive.js | 22 | A | 'natCtxActive' is defined but never used. |
| navigation.js | 41 | B | 'MENU_LABELS' is assigned a value but never used. |
| negotiation.js | 386 | C | 'SALARY_STEPS' is assigned a value but never used. |
| package_audio.js | 52 | C | 'PackageAudio' is assigned a value but never used. |
| setup.js | 455 | A | 'countDbCountries' is defined but never used. |
| setup.js | 456 | A | 'countDbClubs' is defined but never used. |
| skills.js | 295 | C | 'POSITION_FIT_LABEL' is assigned a value but never used. |
| sponsors.js | 595 | A | Unexpected constant truthiness on the left-hand side of a `||` expression. |
| sponsors.js | 658 | A | Unexpected constant truthiness on the left-hand side of a `||` expression. |
| stadium3d.js | 420 | C | 'closeStadiumPreview' is assigned a value but never used. |
| standard.js | 24 | C | 'STANDARD_SEARCH_ICON' is assigned a value but never used. |
| standard.js | 25 | C | 'FRESH_JUMPS' is assigned a value but never used. |
| storage.js | 231 | D | 'setSlotIndex' is defined but never used. |
| texts.js | 214 | C | 'TICKER_QUIPS' is assigned a value but never used. |
| texts.js | 239 | D | 'isOwnSide' is defined but never used. |
| texts.js | 300 | C | 'INJURY_TICKER_TEXTS' is assigned a value but never used. |
| world.js | 202 | C | 'INBOX_GROUPS' is assigned a value but never used. |
| zipdata.js | 2 | C | 'PackageZip' is assigned a value but never used. |
