#!/usr/bin/env bash
# Run in the repository root. Start a local server for the selected candidate first.
# Keep the package, raw results and logs outside the repository.
set -euo pipefail

: "${FCM_DATABASE:?Pfad zum lokal autorisierten Datenbankpaket fehlt}"
: "${BASE:?URL des lokalen Servers fehlt}"
: "${FCM_RESULTS_DIR:?Privater Ergebnisordner fehlt}"
mkdir -p -m 700 "$FCM_RESULTS_DIR"
root=$(realpath .)
output=$(realpath "$FCM_RESULTS_DIR")
case "$output/" in "$root/"*) printf '%s\n' 'Ergebnisordner muss außerhalb des Repositorys liegen.' >&2; exit 1;; esac
prefix=${FCM_RESULT_PREFIX:-baseline}
engine=${FCM_ENGINE:-chromium}
umask 077
case "$prefix" in baseline|candidate) ;; *) exit 2;; esac
if ((!$#)); then set -- 1 2 3 4 5 6 7 8; fi
failed=0
for profile; do
  [[ "$profile" =~ ^[1-8]$ ]] || exit 2
  result="$output/$prefix-$profile.json"
  if [[ "${FCM_RESUMABLE:-0}" == 1 ]]; then
    export FCM_SEASON_RESULT="$result" FCM_MATRIX_CHECKPOINT="$output/$prefix-$profile.checkpoint"
    if node reports/v4.3.0/finance-season.cjs "$profile" "$engine" --reuse; then
      printf 'Profil %s bereits vollständig und Prüfsummen bestätigt.\n' "$profile"
      continue
    fi
  elif [[ -f "$result" ]] && node -e '
      try {
        const r=require(process.argv[1]);
        const expected=Number(process.env.FCM_SEASONS||3);
        process.exit(r.end && !r.exceptions.length && r.seasons.length===expected && r.finance.length===expected ? 0 : 1);
      } catch (_) {process.exit(1);}
    ' "$result"; then
    printf 'Profil %s bereits vollständig.\n' "$profile"
    continue
  fi
  if ! FCM_SEASON_RESULT="$result" node reports/v4.3.0/finance-season.cjs "$profile" "$engine" >> "$output/$prefix-$profile.log" 2>&1; then
    printf 'Profil %s fehlgeschlagen. Lokales Protokoll prüfen.\n' "$profile" >&2
    failed=1
  fi
done
exit "$failed"
