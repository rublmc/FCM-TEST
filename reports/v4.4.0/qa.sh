#!/bin/bash
set -u
: "${Q:?private results directory}" "${STADIUM:?stadium archive}"
for e in chromium webkit; do
  runQA() {
    local name=$1
    shift
    node "$1" "$e" "${@:2}" >"$Q/$name-$e.txt" 2>&1
    echo "$name $e $?" >>"$Q/status"
  }
  runQA transfers reports/v4.3.0/finance-transactions.cjs
  runQA stale reports/v4.3.0/finance-transactions.cjs --multiple-windows
  runQA live reports/v4.3.2/live-presentation.cjs
  runQA competitions reports/v4.3.0/competition-browser.cjs
  FCM_CHECKPOINT_INPUT="$Q/4.3.2-3.cp3" runQA migration reports/v4.3.1/migration.cjs
  runQA update reports/v4.2.3/update.cjs "$STADIUM"
done
