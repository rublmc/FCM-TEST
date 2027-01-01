set -eu
Q=${Q:-$(mktemp -d)}
export FCM_CANDIDATE=candidates/v4.7.1 FCM_BUILD=4701 FCM_RELEASE=4.7.1
adapt(){
 sed -e "s|require('playwright')|require(process.env.PW\|\|'playwright')|g" -e 's/webkit.launch()/webkit.launch(process.env.WK?{executablePath:process.env.WK}:{})/g;s@/usr/bin/chromium\x27}:{}@/usr/bin/chromium\x27}:process.env.WK?{executablePath:process.env.WK}:{}@g' "$1"
}
case "$1" in
migration) adapt reports/v4.5.1/chain.cjs | sed "s/v==='4501'||v==='4502'/v==='4701'/;s/const after=read(data);/const after=read(data);if(v==='4701'){assert.equal(after.career.wallet.cash,0);}/" > "$Q/chain.cjs"
 node "$Q/chain.cjs" "$2" 4700,4701;;
update) adapt reports/v4.2.3/update.cjs |sed "s@'fixtures/v2.3.0/neutral-sound.zip'@process.env.SOUND||'fixtures/v2.3.0/neutral-sound.zip'@" |sed "/location.hash='settings'/a\  await page.locator('[data-action=settings-open]').click();" > "$Q/update.cjs" 
 node "$Q/update.cjs" "$2" "$STADIUM";;
stale) adapt reports/v4.3.0/finance-transactions.cjs > "$Q/stale.cjs"
 node "$Q/stale.cjs" "$2" --multiple-windows;;
roll) adapt reports/v4.5.4/roll.cjs |sed 's/v4.5.4/v4.7.1/g;s/const {core,roll}/const {core,roll,clubOps}/;s/roll();const after/roll();if(clubOps.wealth().history.length!==2||!clubOps.wealth().salary)throw Error("Saisonabrechnung");const after/' > "$Q/roll.cjs"
 node "$Q/roll.cjs";;
esac
