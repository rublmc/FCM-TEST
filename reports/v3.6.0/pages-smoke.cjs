const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const app = 'https://rublmc.github.io/FCM-TEST/test-v3600/';
  const browser = await chromium.launch({executablePath: '/usr/bin/chromium'});
  try {
    const context = await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const document = await page.goto(app,{waitUntil:'domcontentloaded'});
    assert.equal(document.status(), 200);
    assert.equal(page.url(), app);
    const action = id => page.locator(`[data-action="${id}"]`).first().click();
    await page.locator('.start-brand').getByText('TEST · 3.6.0',{exact:true}).waitFor();
    await action('career');
    await action('database:0');
    await page.locator('#manager').fill('Pages Test 3600');
    await action('countries');
    await action('country:0');
    await action('create:0');
    await page.waitForSelector('[data-route=home] .club-hero');
    const storage = await page.evaluate(async () => {
      const {core} = await import('./kernel.js');
      await core.save();
      const registrations = await navigator.serviceWorker.getRegistrations();
      return { club:core.snapshot().name, scope:registrations.find(r=>r.scope===location.href.split('#')[0])?.scope,
        databases:(await indexedDB.databases()).map(x=>x.name).sort() };
    });
    assert.equal(storage.scope, app);
    assert.ok(storage.databases.includes('fcm27-test-3600'));
    assert.ok(!storage.databases.includes('fcm27'));
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await page.evaluate(() => location.hash = 'start');
    await context.setOffline(true);
    await page.reload();
    await action('continue');
    await page.waitForSelector('[data-route=home] .club-hero');
    assert.equal(await page.evaluate(async () => (await import('./kernel.js')).core.snapshot().name), storage.club);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({url:app,status:200,offline:true,...storage}));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
