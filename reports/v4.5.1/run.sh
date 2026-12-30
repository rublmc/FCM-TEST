#!/bin/bash
set -eu
build=$1
case "$2" in
 early) cp=pair4.5.0.cp; profile=4; export FCM_SEED=4511;;
 late) cp=checkpoint; profile=3; export FCM_SEED=4512;;
 *) exit 2;;
esac
if [[ "${FCM_RECOVERY:-}" = "2029-2036" ]]; then
 cp=$2.cp
 if [[ "$2" = late ]]; then profile=1; fi
fi
export FCM_CANDIDATE=candidates/v4.5.${build:3} BASE=http://127.0.0.1:4510/test-v$build/
export FCM_SEASONS=3 FCM_STRATEGY=balanced FCM_MATRIX_RESTART_EACH_SEASON=1 FCM_MATRIX_SEED_INITIAL_NATIONAL=1 FCM_SPORTS_AUDIT=1
export FCM_SPORTS_START_CHECKPOINT="$START/$cp" FCM_MATRIX_CHECKPOINT="$OUT/$build-$2.cp" FCM_SEASON_RESULT="$OUT/$build-$2.json"
node "$OUT/runner.cjs" "$profile" >"$OUT/$build-$2.log" 2>&1
