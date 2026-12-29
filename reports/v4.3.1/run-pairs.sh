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
  sport) restart=1; defaults=(1 4 6); : "${FCM_SPORTS_START_DIR:?Verzeichnis der verifizierten Start-Prüfstände fehlt}" ;;
  *) printf '%s\n' 'Erwarteter Modus: compact, extended oder sport' >&2; exit 2 ;;
esac
(($#)) || set -- "${defaults[@]}"
case "${FCM_MATRIX_VARIANT:-both}" in
  both) variants=(baseline candidate) ;;
  baseline|candidate) variants=("$FCM_MATRIX_VARIANT") ;;
  *) printf '%s\n' 'Erwartete Variante: both, baseline oder candidate' >&2; exit 2 ;;
esac

seeds=(0 4301 4319 4327 4319 4301 4327 4301 4327)
strategies=(unused sustainable passive balanced sustainable ambitious ambitious passive balanced)
export FCM_RESUMABLE=1 FCM_MATRIX_RESTART_EACH_SEASON="$restart"
export FCM_MATRIX_SEED_INITIAL_NATIONAL="${FCM_MATRIX_SEED_INITIAL_NATIONAL:-1}"
seed_extension() {
  local prefix=$1 profile=$2 root=$3
  local compact=$FCM_COMPACT_RESULTS_DIR/$prefix-$profile
  local checkpoint=$FCM_RESULTS_DIR/$prefix-$profile.checkpoint
  local result=$FCM_RESULTS_DIR/$prefix-$profile.json
  [[ ! -e "$checkpoint" ]] || return 0
  if [[ -f "$result" ]] && FCM_CANDIDATE="$root" FCM_SEASON_RESULT="$result" \
      node reports/v4.3.0/finance-season.cjs "$profile" "${FCM_ENGINE:-chromium}" --reuse; then
    return 0
  fi
  FCM_CANDIDATE="$root" FCM_SEASONS=3 FCM_MATRIX_RESTART_EACH_SEASON=0 FCM_SEASON_RESULT="$compact.json" \
    node reports/v4.3.0/finance-season.cjs "$profile" "${FCM_ENGINE:-chromium}" --reuse || return 1
  node - "$compact" "$checkpoint" <<'JS'
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const [source, target] = process.argv.slice(2);
const compact = JSON.parse(fs.readFileSync(source + '.json', 'utf8'));
const checkpoint = JSON.parse(fs.readFileSync(source + '.checkpoint', 'utf8'));
assert.deepEqual(checkpoint.identity, compact.identity);
assert.equal(checkpoint.resume.completed, 3);
assert(typeof checkpoint.resume.save === 'string' && Number.isInteger(checkpoint.resume.rng));
assert.deepEqual(checkpoint.result, compact);
const temp = path.join(path.dirname(target), '.' + path.basename(target) + '.' + process.pid);
try {
  fs.writeFileSync(temp, JSON.stringify(checkpoint), {mode:0o600, flag:'wx'});
  fs.linkSync(temp, target);
} finally {
  if (fs.existsSync(temp)) fs.unlinkSync(temp);
}
JS
}

if [[ "$mode" == extended && -n "${FCM_COMPACT_RESULTS_DIR:-}" ]]; then
  root=$(realpath .)
  mkdir -p -m 700 "$FCM_RESULTS_DIR"
  output=$(realpath "$FCM_RESULTS_DIR")
  case "$output/" in "$root/"*) printf '%s\n' 'Ausgabeordner muss außerhalb des Repositorys liegen.' >&2; exit 1;; esac
  [[ "$output" != "$(realpath "$FCM_COMPACT_RESULTS_DIR")" ]] || exit 2
fi

failed=0
for profile; do
  [[ "$profile" =~ ^[1-8]$ ]] || exit 2
  seasons=3
  if [[ "$mode" == extended ]]; then
    case "$profile" in 1) seasons=10;; 4|6) seasons=5;; *) exit 2;; esac
  fi
  if [[ "$mode" == sport ]]; then
    seasons=2
    export FCM_SPORTS_AUDIT=1 FCM_SPORTS_START_CHECKPOINT="$FCM_SPORTS_START_DIR/candidate-$profile.checkpoint"
  fi
  export FCM_SEED="${seeds[profile]}" FCM_STRATEGY="${FCM_MATRIX_STRATEGY:-${strategies[profile]}}" FCM_SEASONS="$seasons"
  for variant in "${variants[@]}"; do
    if [[ "$variant" == baseline ]]; then
      root=$FCM_REFERENCE_ROOT; base=$FCM_REFERENCE_BASE
    else
      root=$FCM_CANDIDATE_ROOT; base=$FCM_CANDIDATE_BASE
    fi
    if [[ "$mode" == extended && -n "${FCM_COMPACT_RESULTS_DIR:-}" ]]; then
      if ! seed_extension "$variant" "$profile" "$root"; then
        printf 'Kompakter Prüfstand für %s %s fehlt oder ist ungültig.\n' "$variant" "$profile" >&2
        failed=1
        continue
      fi
    fi
    if ! FCM_RESULT_PREFIX="$variant" FCM_CANDIDATE="$root" BASE="$base" \
      bash reports/v4.3.0/run-finance-matrix.sh "$profile"; then
      failed=1
    fi
  done
done
exit "$failed"
