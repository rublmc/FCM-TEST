const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.BASE||'http://127.0.0.1:3000/';
const browserName=process.argv[2]||'chromium';
const source=process.argv[3]||'3.2.0';
(async()=>{
  const browser=browserName==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try {
    const context=await browser.newContext({acceptDownloads:true});
    const old=await context.newPage();
    await old.goto(base+'test-v'+source.replaceAll('.','')+'0/');
    await old.waitForSelector('[data-action=career]');
    const id=await old.evaluate(async()=>{
      const {core:k}=await import('./kernel.js');
      await k.initialize();
      const d=k.prepare(0);
      await d.create('Michi',['DE'],'DE',d.leagues('DE')[1].clubs.at(-1).id);
      await k.save();return k.current;
    });
    const download=old.waitForEvent('download');
    await old.evaluate(async id=>{const {core}=await import('./kernel.js');return core.export(id)},id);
    const file=fs.readFileSync(await (await download).path());
    const backup=JSON.parse(file), prior=JSON.parse(backup.save);
    assert.equal(backup.version,source);
    const page=await context.newPage();
    await page.goto(base+'test-v3500/');
    await page.click('[data-action=load]');
    await page.locator('[data-import=save]').setInputFiles({name:'prior-test-copy.json',mimeType:'application/json',buffer:file});
    await page.waitForSelector('text=Kopie importiert.');
    await page.locator('[data-action^="open:"]').first().click();
    await page.waitForSelector('.club-hero');
    const download2=page.waitForEvent('download');
    await page.evaluate(async()=>{const {core:k}=await import('./kernel.js');await k.export(k.current)});
    const next=JSON.parse(JSON.parse(fs.readFileSync(await (await download2).path())).save);
    for(const key of ['players','tactics','schedule','clubs','leagues','training','captain'])assert.deepEqual(next[key],prior[key]);
    for(const key of ['finance','sponsors','staff','scouting','intl','inbox','agenda']){
      if(prior[key]!==undefined)assert.deepEqual(next[key],prior[key],key);
    }
    const originalYouth=prior.youthAcademy, newYouth=next.youthAcademy;
    if(originalYouth?.league)assert.deepEqual(newYouth,originalYouth,'existing youth league');
    else if(originalYouth){
      const {league,...preserved}=newYouth;
      assert.deepEqual(preserved,originalYouth,'youth players and metadata');
      assert.equal(league.played,0,'older saves only initialize an empty youth schedule');
    }
    assert.equal(await old.evaluate(async()=>{const {core:k}=await import('./kernel.js');return k.slots().length}),1);
    console.log(browserName,source+' JSON export and migration OK');
  }finally{await browser.close()}
})();
