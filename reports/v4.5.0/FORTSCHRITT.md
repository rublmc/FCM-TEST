# TEST 4.5.0 · 4500 · 30.12.2026
Basis dev/v4.4.0 f75c31b. Anhang SHA-256 33d709e2c57c2e7f26b45bab7942888cbae58867239899353387093c0853b459 geprüft. Alle gemeinsamen Dateien identisch, GitHub-Archiv enthält zusätzlich die Übergabe. Vor Änderungen separates git archive des Kandidaten, der Übergabe und Berichte geprüft.

Neu isolierte TEST-Version. Karriere läuft mit eigener Datenbankkopie außerhalb von Git. Wiederaufnahme nur mit unverändertem Messkernel und passendem Prüfstand. Auf localhost:4581 den Ausgangskandidaten bedienen und die Variablen FCM_DATABASE, FCM_MATRIX_CHECKPOINT und FCM_SEASON_RESULT auf private Pfade setzen.

    BASE=http://127.0.0.1:4581/ FCM_CANDIDATE=candidates/v4.5.0 FCM_SEASONS=20 FCM_SEED=4501 FCM_STRATEGY=balanced FCM_MATRIX_RESTART_EACH_SEASON=1 FCM_MATRIX_SEED_INITIAL_NATIONAL=1 FCM_SPORTS_AUDIT=1 node reports/v4.5.0/season.cjs 3
