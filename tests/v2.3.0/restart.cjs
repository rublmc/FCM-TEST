// Launch two new tabs with the origin genuinely stopped. No network emulation.
const { chromium, webkit, devices } = require('playwright');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const which = process.env.FCM_BROWSER || 'chromium';
const root = path.resolve(process.env.FCM_RESTORED || 'source');
const scope = '/FCM-TEST/test-v2300/';
const types = {'.js':'application/javascript','.css':'text/css','.html':'text/html',
  '.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp',
  '.svg':'image/svg+xml','.woff':'font/woff'};
const server = http.createServer(async(req,res)=>{
  const url = new URL(req.url,'http://localhost');
  const file = path.resolve(root,url.pathname.slice(scope.length));
  if(!url.pathname.startsWith(scope)||!file.startsWith(root+path.sep))return res.writeHead(404).end();
  try {
    const bytes=await fs.readFile(file);
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream',
      'Cache-Control':'no-store'}).end(bytes);
  } catch {res.writeHead(404).end();}
});
(async()=>{
  const browser=await (which==='webkit'?webkit.launch():chromium.launch({executablePath:process.env.CHROMIUM_PATH}));
  try {
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const base='http://127.0.0.1:'+server.address().port+scope;
    const ctx=await browser.newContext({...devices['iPhone 13']});
    await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}));
    const errors=[];
    ctx.on('page',p=>{
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{ if (['error','warning'].includes(m.type())) console.log(m.text().slice(0,320)); });
    });
    let page=await ctx.newPage();
    const tap=sel=>page.locator(sel).first().tap();
    const ready=async()=>{
      await page.waitForFunction(()=>window.FCM_APP_LOADED && GameState.activeClubId==='neutral-0');
      return page.evaluate(()=>({
        version:GAME_VERSION, db:FCM_IDB_NAME, slot:getActiveSlotId(),
        database:GameState.meta.databaseId,club:GameState.activeClubId,
        lineup:GameState.tactics.lineup,bench:GameState.tactics.bench,
        budget:GameState.clubs[GameState.activeClubId].budget,
        packs:PackageStore.all().map(x=>x.manifest.packageId).sort()
      }));
    };
    await page.goto(base+'start.html');
    await page.waitForFunction(()=>window.FCM_START_READY && navigator.serviceWorker.controller);
    await tap('#btn-new-game');
    await tap('#btn-career-db-import');
    await page.locator('[data-package-import="database"]').setInputFiles('fixtures-neutral/neutral-database.zip');
    await page.getByText('Fiktive Testliga · 1.0.0').waitFor();
    await tap('#btn-import-back');
    await tap('[data-career-db="database:neutral-database"]');
    await page.locator('#input-manager-name').fill('Neustart');
    for (const selector of ['#btn-step1-next','#btn-world-next','[data-country="DE"]','[data-club="neutral-0"]'])await tap(selector);
    await ready();
    await page.evaluate(()=>openNavigationItem('settings'));
    for (const type of ['graphics','sound']){
      await page.locator('[data-package-import="'+type+'"]').setInputFiles('fixtures-neutral/neutral-'+type+'.zip');
      await page.locator('[data-package-export="'+type+'"]').waitFor();
    }
    assert.equal(await page.evaluate(()=>saveGameNow()),true);
    const original=await ready();
    assert.equal(original.db,'fcm27-test-2300');
    assert.equal(original.version,'2.3.0');
    assert.equal(original.database,'neutral-database');
    assert.equal(original.packs.length,3);
    await page.close();
    await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});
    await assert.rejects(fetch(base+'start.html'));
    for(let i=0;i<2;i++){
      page=await ctx.newPage();
      await page.goto(base+'start.html',{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.FCM_START_READY||document.getElementById('boot-retry'));
      if (!await page.locator('#btn-continue-game').count()) throw new Error(await page.locator('body').innerText());
      await tap('#btn-goto-slots');
      assert.equal(await page.locator('.slot-card.active').count(),1);
      assert.match(await page.locator('.slot-info').innerText(),/Saison .+Vorbereitung/);
      if(i===0) {
        await tap('#btn-slots-back');
        await tap('#btn-continue-game');
      } else {
        await tap('.slot-card.active .btn-slot-load');
      }
      assert.deepEqual(await ready(),original);
      await tap('.bmh-nav [data-view="tactics"]');
      await page.locator('.ng-pitch').first().waitFor();
      assert.equal(await page.evaluate(()=>saveGameNow()),true);
      await page.close();
    }
    assert.deepEqual(errors,[]);
    const result={which,passed:true,simulatedStandalone:true,serverClosed:true,offlineTabLaunches:2,
      storedAndReloaded:true,packageIds:original.packs,version:original.version,db:original.db,errors};
    await fs.writeFile('reports/v2.3.0/restart-'+which+'.json',JSON.stringify(result,null,2));
    console.log(result);
  } finally {if(server.listening)server.close();await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
