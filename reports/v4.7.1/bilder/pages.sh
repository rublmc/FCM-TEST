set -eu
export FCM_BUILD=4701g FCM_RELEASE='4.7.1 · 4701g'
q=$(mktemp -d)
sed -e "s|require('playwright')|require(process.env.PW\|\|'playwright')|" \
 -e 's/webkit.launch({proxy})/webkit.launch({proxy,executablePath:process.env.WK})/;s/\.\.\.settings,executablePath/...settings,proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY}:undefined,executablePath/' \
 -e "/const storage = await page.evaluate/i\    await page.evaluate(()=>location.hash='wealth/Aktienmarkt');await page.waitForSelector('[data-setting=personal-sector]');" \
 -e "/location.hash='settings'/a\    await page.locator('[data-action=settings-open]').click();" reports/v4.2.3/pages-smoke.cjs > "$q/smoke.cjs"
sed -i '/await action(.*continue.*);/r reports/v4.7.1/bilder/offline-images.js' "$q/smoke.cjs"
node "$q/smoke.cjs" "$1"
