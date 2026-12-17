const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit}=require('playwright');
const {startCareer,ready,comprehensive}=require('./fixtures.cjs');
const engine=process.env.FCM_BROWSER==='webkit'?webkit:chromium;
const base=process.env.FCM_URL || 'http://127.0.0.1:3000/test-v2000';
const path='reports/v2.0.0';
(async()=>{
 const options=engine===chromium?{executablePath:process.env.CHROMIUM_PATH}:{};
 const browser=await engine.launch(options);
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',locale:'de-DE',isMobile:true,hasTouch:true});
  const faults=[];page.on('pageerror',err=>faults.push(err.message));
  page.on('dialog',d=>d.dismiss());
  await startCareer(page,base,'Fresh-Testleitung');
  assert.equal(await page.evaluate(()=>GAME_VERSION),'2.0.0');
  if (base.endsWith('test-v2000')) assert.equal(await page.evaluate(()=>FCM_IDB_NAME),'fcm27-test-2000');
  assert.equal(await page.evaluate(()=>Object.keys(GameState.leagues).length),37);
  assert.equal(await page.locator('.bmh-nav button').count(),5);
  await page.locator('.bmh-nav [data-view="team"]').tap();
  await page.locator('.fresh-destination[data-standard-view="squad"]').tap();
  await page.locator('.fresh-context-select').selectOption('training');
  assert.equal(await page.evaluate(()=>UI.currentView),'training');
  await page.locator('.fresh-context-select').selectOption('squad');
  const firstName=await page.locator('.roster-row').first().getAttribute('data-fresh-name');
  await page.locator('#fresh-roster-query').fill(firstName);
  assert.equal(await page.locator('.roster-row:visible').count(),1);
  await page.locator('.roster-row:visible').first().tap();
  assert.ok(await page.locator('.player-card').isVisible());
  await page.locator('.standard-tools [data-standard-view="search"]').tap();
  await page.locator('#standard-search-input').fill('Scouting');
  await page.locator('#standard-search-results [data-standard-view="scout"]').tap();
  assert.equal(await page.evaluate(()=>UI.squadSubTab),'scout');
  await page.evaluate(()=>openNavigationItem('standards'));
  await page.waitForFunction(()=>document.querySelector('#tactics-standards')?.open);
  const lineup=page.locator('[data-layout-section="lineup"]');
  assert.ok(await lineup.locator('.pitch-board').isVisible());
  assert.ok(await lineup.locator('[data-zone="bench"]').count()>0);
  assert.ok(await lineup.locator('[data-zone="stands"]').count()>0);
  await page.locator('[data-layout-command="edit"]').click();
  assert.equal(await lineup.locator('.fcm-layout-content').evaluate(el=>el.inert),true);
  await page.locator('[data-layout-command="cancel"]').click();
  assert.equal(await lineup.locator('.fcm-layout-content').evaluate(el=>el.inert),false);
  await page.locator('.standard-tools [data-standard-view="inbox"]').tap();
  assert.equal(await page.evaluate(()=>UI.currentView),'inbox');
  await page.evaluate(async report=>{
   GameState.matchReports=[report];GameState.lastMatchReport=report;
   if (!await saveGameNow()) throw Error('Speichern fehlgeschlagen');
  },comprehensive);
  await page.evaluate(()=>openNavigationItem('reports'));
  await page.locator('[data-fresh-report] summary').click();
  await page.waitForFunction(()=>document.querySelectorAll('.match-scorers li').length===6);
  assert.doesNotMatch(await page.locator('.match-report-card').innerText(),/\bxGA?\b/i);
  await page.evaluate(()=>openNavigationItem('settings'));
  await page.locator('#fresh-color-mode').selectOption('dark');
  await page.reload();await ready(page);
  assert.equal(await page.locator('html').getAttribute('data-color-mode'),'dark');
  assert.equal(await page.evaluate(()=>GameState.meta.managerName),'Fresh-Testleitung');
  let subviews=0;
  for (const [route,attr] of [['training','data-ttab'],['league','data-lsub'],['intl','data-itab'],
     ['profile','data-trtab'],['contracts','data-ctab'],['statistics','data-stat-tab'],
     ['chronicle','data-cht'],['calendar','data-calsub']]) {
   await page.evaluate(id=>openNavigationItem(id),route);
   const selector=`#main-viewport button[${attr}]`;
   const keys = await page.locator(selector).evaluateAll((buttons,attr)=>[...new Set(buttons.map(b=>b.getAttribute(attr)))],attr);
   for(const key of keys){
    await page.locator(selector+`[${attr}="${key}"]`).first().click();
    assert.ok(await page.locator('#main-viewport .section-title').first().isVisible());
    subviews++;
   }
  }
  await page.evaluate(()=>openNavigationItem('training'));
  await page.locator('[data-ttab="plan"]').click();
  await page.locator('[data-tmode="manual"]').click();
  const firstUnit=page.locator('.train-sel').first();
  const newUnit=await firstUnit.evaluate(el=>[...el.options].find(option=>option.value!==el.value)?.value);
  assert.ok(newUnit);
  await firstUnit.selectOption(newUnit);
  assert.equal(await firstUnit.inputValue(),newUnit);
  await page.evaluate(()=>openNavigationItem('market'));
  const freeAgent=await page.evaluate(()=>{
   const player=GameState.players.find(p=>p.clubId==='free' && !p.pendingMove && !isTransferBlocked(p.id));
   return player && {id:player.id,name:player.name};
  });
  assert.ok(freeAgent);
  await page.locator('#market-name-search').fill(freeAgent.name);
  await page.locator(`.mkt-row[data-pid="${freeAgent.id}"]`).click();
  assert.ok(await page.locator('.player-card').isVisible());
  await page.locator('#btn-oc-bid:not(:disabled)').click();
  await page.locator('.negotiation-box').first().waitFor();
  await page.evaluate(()=>openNavigationItem('settings'));
  await page.locator('[data-fcm-mobile-open]').click();
  assert.ok(await page.locator('#fcm-app-dialog').isVisible());
  await page.locator('#fcm-app-close').click();
  assert.equal(await page.locator('#fcm-app-dialog').isVisible(),false);
  const results=[];
  const routes=['today','team','planning','matches','clubhub','search','tasks','squad','market','playersearch','deals','loans','scout','youth','tactics','standards','leadership','training','contracts','finance','stadium','sponsors','staff','league','fixtures','cups','eurocups','intl','calendar','statistics','chronicle','reports','settings','inbox','jobs','profile','titles','life','matchprep'];
  const sizes=[[320,775],[390,844],[430,932],[844,390],[768,1024],[1024,850],[1440,900]];
  fs.mkdirSync(path+'/screenshots',{recursive:true});
  for(const mode of ['light','dark']){
   for(const density of ['normal','compact']){
    await page.evaluate(()=>openNavigationItem('settings'));
    await page.locator('#fresh-color-mode').selectOption(mode);
    await page.locator('#fcm-layout-density').selectOption(density);
    for(const [width,height] of sizes){
     await page.setViewportSize({width,height});
     for(const id of routes){
      await page.evaluate(id=>openNavigationItem(id),id);
      await page.evaluate(()=>new Promise(requestAnimationFrame));
      const measured=await page.evaluate(()=>{const v=document.querySelector('#main-viewport');return {window:document.documentElement.scrollWidth,inner:innerWidth,view:v.scrollWidth,client:v.clientWidth};});
      const result={id,mode,density,width,height,...measured};
      results.push(result);
      if (engine===chromium&&density==='normal'&&(width===390||width===1440))
       await page.screenshot({path:`${path}/screenshots/${id}-${mode}-${width}.png`});
     }
    }
   }
  }
  const overflows=results.filter(m=>m.window>m.inner+1 || m.view>m.client+1);
  fs.writeFileSync(`${path}/fresh-${engine.name()}.json`,JSON.stringify({passed:!faults.length&&!overflows.length,checks:results.length,subviews,rosterSearch:true,playerProfile:true,trainingPlan:true,transferProfile:true,appDialog:true,overflows,faults},null,2));
  assert.deepEqual(faults,[]);
  assert.deepEqual(overflows,[]);
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
