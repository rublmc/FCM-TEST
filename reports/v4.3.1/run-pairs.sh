#!/usr/bin/env bash
# Start the existing HTTP server for each pinned candidate before calling this runner.
set -euo pipefail

: "${FCM_REFERENCE_ROOT:?Entpackter Referenzbaum fehlt}"
: "${FCM_REFERENCE_BASE:?Lokale HTTP-URL der Referenz fehlt}"
: "${FCM_CANDIDATE_ROOT:?Entpackter Kandidatenbaum fehlt}"
: "${FCM_CANDIDATE_BASE:?Lokale HTTP-URL des Kandidaten fehlt}"
: "${FCM_DATABASE:?Autorisierte lokale Datenbank fehlt}"
: "${FCM_RESULTS_DIR:?Privater Ausgabeordner außerhalb des Repositorys fehlt}"

mode=${1:-compact}
(($# == 0)) || shift
case "$mode" in
  compact) restart=0; defaults=(1 2 3 4 5 6 7 8) ;;
  extended) restart=1; defaults=(1 4 6) ;;
  *) printf '%s\n' 'Erwarteter Modus: compact oder extended' >&2; exit 2 ;;
esac
(($#)) || set -- "${defaults[@]}"

seeds=(0 4301 4319 4327 4319 4301 4327 4301 4327)
strategies=(unused sustainable passive balanced sustainable ambitious ambitious passive balanced)
export FCM_RESUMABLE=1 FCM_MATRIX_RESTART_EACH_SEASON="$restart"
export FCM_MATRIX_SEED_INITIAL_NATIONAL="${FCM_MATRIX_SEED_INITIAL_NATIONAL:-1}"
failed=0
for profile; do
  [[ "$profile" =~ ^[1-8]$ ]] || exit 2
  seasons=3
  if [[ "$mode" == extended ]]; then
    case "$profile" in 1) seasons=10;; 4|6) seasons=5;; *) exit 2;; esac
  fi
  export FCM_SEED="${seeds[profile]}" FCM_STRATEGY="${strategies[profile]}" FCM_SEASONS="$seasons"
  for variant in baseline candidate; do
    if [[ "$variant" == baseline ]]; then
      root=$FCM_REFERENCE_ROOT; base=$FCM_REFERENCE_BASE
    else
      root=$FCM_CANDIDATE_ROOT; base=$FCM_CANDIDATE_BASE
    fi
    if ! FCM_RESULT_PREFIX="$variant" FCM_CANDIDATE="$root" BASE="$base" \
      bash reports/v4.3.0/run-finance-matrix.sh "$profile"; then
      failed=1
    fi
  done
done
exit "$failed"
