#!/bin/bash
set -u
: "${P:?}" "${STADIUM:?}"
export FCM_CANDIDATE_ROOT=candidates/v4.5.0 FCM_CANDIDATE=candidates/v4.5.0 FCM_BUILD=4500 FCM_RELEASE=4.5.0 FCM_MIGRATION_TARGET=4.5.0
runQA(){
 local name=$1 script=$2
 shift 2
 node "$script" "$e" "$@" >"$P/$name-$e" 2>&1
 local status=$?
 echo "$name $e $status" >>"$P/status"
 if [[ "$name" == migration* && $status != 0 ]]; then exit 1; fi
}
for e in chromium webkit; do
 FCM_ORIGIN=http://127.0.0.1:4583 FCM_MIGRATION_SOURCE=4.4.0 runQA migration44 reports/v4.3.1/migration.cjs
 FCM_ORIGIN=http://127.0.0.1:4584 FCM_MIGRATION_SOURCE=4.3.2 runQA migration43 reports/v4.3.1/migration.cjs
 runQA bench reports/v4.5.0/bench.cjs
 runQA backup reports/v4.4.0/backup.cjs
 runQA transfers reports/v4.3.0/finance-transactions.cjs
 runQA stale reports/v4.3.0/finance-transactions.cjs --multiple-windows
 runQA live reports/v4.3.2/live-presentation.cjs
 runQA competitions reports/v4.3.0/competition-browser.cjs
 runQA update reports/v4.2.3/update.cjs "$STADIUM"
done
