const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {isDeepStrictEqual}=require('node:util');
const base=process.env.BASE||'http://127.0.0.1:3600/';
const browserName=process.argv[2]||'chromium';
const source=process.argv[3]||'3.2.0';
(async()=>{
  const browser=browserName==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try {
    const context=await browser.newContext({acceptDownloads:true});
    const old=await context.newPage();
    const live=source==='live';
    const legacy = source === '2.3.3'||live;
    const oldRoot=live?'fcm-live-source/':'test-v2303/';
    await old.goto(base + (legacy ? oldRoot+'start.html' : source === '3.6.3' ? 'test-v3603/' : source === '3.6.2' ? 'test-v3602/' : source === '3.6.1' ? 'test-v3601/' : 'test-v' + source.replaceAll('.', '') + '0/'));
    let file;
    if (legacy) {
      await old.waitForSelector('#btn-new-game');
      await old.evaluate(async live => {
        if (live ? FCM_TEST_MODE : FCM_TEST_BUILD !== '2303') throw Error('Unerwarteter TEST-Namensraum');
        useCareerDatabase(buildFictionalDatabase(), FICTIONAL_DB_ID);
        Object.assign(GameState.meta, {managerName: 'Test 3.6.2', selectedCountry: 'DE', playableCountries: null});
        resetCareerFields('fiction-bl1-1');
        await saveSlotAtomic('seed', encodeSaveState(GameState), GameState, {activate: true});
      },live);
      await old.goto(base + oldRoot+'index.html');
      await old.waitForFunction(() => window.FCM_APP_LOADED);
      await old.evaluate(()=>saveGameNow());
      const download=old.waitForEvent('download');
      await old.evaluate(()=>exportSlotBackup('seed'));
      file=fs.readFileSync(await (await download).path());
    } else {
      await old.waitForSelector('[data-action=career]');
      const id = await old.evaluate(async () => {
        const {core} = await import('./kernel.js');
        await core.initialize();
        const draft = core.prepare(0);
        await draft.create('Test 3.6.2', ['DE'], 'DE', draft.leagues('DE')[1].clubs.at(-1).id);
        await core.save();
        return core.current;
      });
      const download = old.waitForEvent('download');
      await old.evaluate(async id => (await import('./kernel.js')).core.export(id), id);
      file = fs.readFileSync(await (await download).path());
    }
    const backup=JSON.parse(file), prior=JSON.parse(backup.save);
    assert.equal(backup.version,live?'2.3.3':source);
    const page=await context.newPage();
    await page.goto(base+'test-v4000/');
    await page.click('[data-action=load]');
    await page.locator('[data-import=save]').setInputFiles({name:'prior-test-copy.json',mimeType:'application/json',buffer:file});
    await page.waitForSelector('text=Kopie importiert.');
    await page.locator('[data-action^="open:"]').first().click();
    await page.waitForSelector('.club-hero');
    const download2=page.waitForEvent('download');
    await page.evaluate(async()=>{const {core:k}=await import('./kernel.js');await k.export(k.current)});
    const next=JSON.parse(JSON.parse(fs.readFileSync(await (await download2).path())).save);
    if (!isDeepStrictEqual(next.players, prior.players)) {
      const first = next.players.findIndex((player, index) => !isDeepStrictEqual(player, prior.players[index]));
      const player = next.players[first], oldPlayer = prior.players[first];
      const fields = Object.keys({...player, ...oldPlayer}).filter(key => !isDeepStrictEqual(player?.[key], oldPlayer?.[key]));
      assert.fail('Players differed: ' + JSON.stringify({first, fields, oldCount: prior.players.length, newCount: next.players.length}));
    }
    for (const key of ['tactics','schedule','clubs','leagues','training','captain']) {
      assert.ok(isDeepStrictEqual(next[key],prior[key]), key + ' differed');
    }
    for(const key of ['finance','sponsors','staff','scouting','intl','inbox','agenda']){
      if(prior[key]!==undefined)assert.ok(isDeepStrictEqual(next[key],prior[key]), key + ' differed');
    }
    const originalYouth=prior.youthAcademy, newYouth=next.youthAcademy;
    if(originalYouth?.league)assert.deepEqual(newYouth,originalYouth,'existing youth league');
    else if(originalYouth){
      const {league,...preserved}=newYouth;
      assert.deepEqual(preserved,originalYouth,'youth players and metadata');
      assert.equal(league.played,0,'older saves only initialize an empty youth schedule');
    }
    if (legacy) {
      assert.equal(await old.evaluate(() => storeGet(slotKey('seed'))), backup.save);
    } else {
      const originalDownload = old.waitForEvent('download');
      await old.evaluate(async () => {
        const {core} = await import('./kernel.js');
        await core.export(core.current);
      });
      const original = JSON.parse(fs.readFileSync(await (await originalDownload).path()));
      assert.equal(original.save, backup.save);
    }
    console.log(browserName,source+' JSON export and migration OK');
  }finally{await browser.close()}
})();
