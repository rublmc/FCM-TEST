const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
(async()=>{
  let root=path.resolve('baseline');
  const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
  const server=http.createServer((req,res)=>{
    const u=new URL(req.url,'http://127.0.0.1');
    const f=path.resolve(root,'.'+decodeURIComponent(u.pathname==='/'?'/start.html':u.pathname));
    if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
    fs.readFile(f,(err,data)=>{if(err){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);});
  });
  await new Promise(resolve=>server.listen(8766,'127.0.0.1',resolve));
  let browser;
  try{
    browser=await chromium.launch();
    const page=await browser.newPage({...devices['iPhone 13'],locale:'de-DE',serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('dialog',d=>{console.log('Dialog:',d.message());return d.dismiss();});
    await page.goto('http://127.0.0.1:8766/start.html');
    await page.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:120000});
    const packs=await page.evaluate(()=>({sync:packSync.result,leagues:Object.keys(GameState.leagues).length}));
    assert.equal(packs.sync.loaded,20);assert.equal(packs.sync.missing.length,0);assert.equal(packs.leagues,37);
    await page.locator('#btn-new-game').click();
    await page.locator('#input-manager-name').fill('Upgrade 149');
    await page.locator('#btn-step1-next').click();
    await page.locator('#btn-world-next').click();
    await page.locator('.country-select-btn[data-country="DE"]').click();
    await page.locator('.club-pick-btn[data-club="fcb"]').click();
    await page.waitForURL('**/index.html',{timeout:120000});
    await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:120000});
    assert.equal(await page.evaluate(()=>GAME_VERSION),'1.48.0');
    const snapshot=()=>page.evaluate(()=>({club:GameState.activeClubId,season:GameState.meta.season,manager:GameState.meta.managerName,players:GameState.players.length,budget:GameState.clubs[GameState.activeClubId].budget,history:GameState.career.stations.length}));
    assert.ok(await page.evaluate(()=>saveGameNow()));
    const before=await snapshot();
    root=path.resolve('source');
    await page.reload();
    await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:120000});
    assert.equal(await page.evaluate(()=>GAME_VERSION),'1.49.0');
    assert.equal(await page.evaluate(()=>ASSET_VERSION),'52.0');
    assert.deepEqual(await snapshot(),before);
    for(const view of ['menu','office','finance','calendar','training','squad','tactics','contracts','sponsors','stadium','league','cups','trainer','intl','chronicle','admin']){
      await page.evaluate(v=>switchToView(v),view);
      const cards=await page.evaluate(()=>[...document.querySelectorAll('#main-viewport :is(.menu-tile,.bmh-box,.kpi-card,.dash-card,.sponsor-card,.calendar-week-card,.career-station,.player-card)')].filter(el=>el.getClientRects().length).map(el=>getComputedStyle(el).borderTopLeftRadius));
      assert.ok(cards.every(r=>r==='5px'),'Shipped CSS missing: '+view);
    }
    await page.evaluate(()=>switchToView('trainer'));
    await page.locator('[data-trtab="market"]').click();
    await page.locator('[data-trtab="world"]').click();
    assert.match(await page.locator('#main-viewport').innerText(),/SPORTPRESSE/);
    assert.equal(await page.evaluate(()=>auditFinanceLedger().diff),0);
    assert.ok(await page.evaluate(()=>saveGameNow()));
    await page.reload();
    await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:120000});
    assert.deepEqual(await snapshot(),before);
    const feature=await page.evaluate(()=>({
      factors:matchMentalityFactors('all_out',true),
      scenes:ACTION_LIB.length,
      hint:chooseLiveContextHint({remaining:15,lead:-1,mentality:'ultra_def',opponentMood:0,subsLeft:2,stamina:80,benchReady:true,pressing:'medium'}).key
    }));
    assert.deepEqual(feature,{factors:{home:1.30,away:1.47},scenes:59,hint:'chase'});
    const world=await page.evaluate(()=>{
      const w=ensureAiCoachWorld(),clubs=aiCareerClubList(),ai=clubs.filter(c=>c.id!==GameState.activeClubId);
      return {clubs:clubs.length,jobs:Object.keys(w.jobs).length,expectedJobs:ai.length,countries:new Set(clubs.map(c=>getLeagueCountry(c.leagueId))).size,
        unique:new Set(Object.values(w.jobs)).size===ai.length,allRep:clubs.every(c=>Number.isFinite(w.reputation[c.id]?.value)),allCoaches:ai.every(c=>getAiCareerCoach(c.id)),noUser:!w.jobs[GameState.activeClubId]};
    });
    assert.ok(world.countries>1&&world.jobs===world.expectedJobs&&world.unique&&world.allRep&&world.allCoaches&&world.noUser);
    console.log(JSON.stringify({world}));
    assert.deepEqual(errors,[]);
    fs.mkdirSync('report',{recursive:true});fs.writeFileSync('report/upgrade.json',JSON.stringify({passed:true,packs,before,after:await snapshot()},null,2));
    console.log('20 packs, 37 leagues: v1.48.0 save migrated to v1.49.0 and reloaded successfully');
  }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(err=>{console.error(err);process.exitCode=1;});
