#!/bin/bash
set -eu
: "${P:?}" "${STADIUM:?}" "${FCM_DATABASE:?}" "${FCM_GRAPHICS:?}"
build=$1
export FCM_BUILD="$build" FCM_RELEASE="4.5.${build:3}" BASE="http://127.0.0.1:4510/test-v$build/"
export FCM_CANDIDATE_ROOT=candidates/v$FCM_RELEASE FCM_CANDIDATE=candidates/v$FCM_RELEASE
dir=$P/qa-$build
mkdir -p "$dir"
for file in funding-browser fan-funding ai-funding;do
 sed "s@candidates/v4.3.1/@$FCM_CANDIDATE/@g" reports/v4.3.1/$file.cjs > "$dir/$file.cjs"
done
sed -i "/const page=await context.newPage();/a\    page.setDefaultTimeout(120000);" "$dir/funding-browser.cjs"
testCase(){
 local key=$1;shift
 if grep -Fqx "$key OK" "$dir/status" 2>/dev/null;then return;fi
 if node "$@" >"$dir/$key.log" 2>&1;then echo "$key OK";else echo "$key FAIL";fi >> "$dir/status"
}
testCase fan "$dir/fan-funding.cjs"
testCase ai "$dir/ai-funding.cjs"
for e in chromium webkit;do
 testCase migration-$e reports/v4.5.1/chain.cjs "$e" live,$build $((build-1)),$build
 testCase fan-$e "$dir/funding-browser.cjs" "$e" --widths
 testCase double-$e "$dir/funding-browser.cjs" "$e" --multiple-windows
 testCase trade-$e reports/v4.3.0/finance-transactions.cjs "$e"
 testCase stale-$e reports/v4.3.0/finance-transactions.cjs "$e" --multiple-windows
 testCase live-$e reports/v4.3.2/live-presentation.cjs "$e"
 testCase update-$e reports/v4.2.3/update.cjs "$e" "$STADIUM"
done
