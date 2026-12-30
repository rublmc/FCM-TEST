set -eu
export QA_BASE=http://127.0.0.1:4504/
sed "s/v==='4501'||v==='4502'/v==='4504'/;s/career intl/career fans press board captain intl/" reports/v4.5.1/chain.cjs > "$Q/migration.cjs"
sed 's/const page=await context.newPage();/const page=await context.newPage();page.setDefaultTimeout(90000);/;s/:scope > span:not(.player-positions)/.reserve-name > span/;s/conference.locator(\x27td:nth-child(2)/conference.locator(\x27td:nth-child(3)/' reports/v4.3.2/live-presentation.cjs >"$Q/live.cjs"
run(){
 if grep -qx "$1 OK" "$Q/status" 2>/dev/null;then return;fi
 local id=$1;shift
 if node "$@" >"$Q/$id.log" 2>&1;then echo "$id OK";else echo "$id FAIL";fi >>"$Q/status"
}
for e in chromium webkit;do
 run migration-$e "$Q/migration.cjs" "$e" 4530,4504
 run ticker-$e "$Q/live.cjs" "$e"
 (unset FCM_DATABASE FCM_GRAPHICS;run neutral-$e "$Q/live.cjs" "$e")
 run stale-$e reports/v4.3.0/finance-transactions.cjs "$e" --multiple-windows
 run update-$e reports/v4.2.3/update.cjs "$e" "$STADIUM"
done
