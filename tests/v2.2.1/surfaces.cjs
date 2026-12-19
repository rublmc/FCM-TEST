const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium,webkit,devices}=require('playwright');
const which=process.env.FCM_BROWSER||'chromium';
const base=process.env.FCM_URL||'http://127.0.0.1:3000/test-v2210';
const sizes=[320,375,390,402,430,768,1024,1440];
const entries=['today','calendar','tasks','inbox','squad','tactics','training','leadership','market','scout','deals','contracts','loans','fixtures','league','cups','eurocups','intl','statistics','reports','finance','stadium','sponsors','staff','youth','chronicle','life','profile','jobs','titles','settings','search'];
const focus=['today','squad','tactics','market','settings'];
const target='reports/v2.2.1';
(async()=>{
 const engine=which==='webkit'?webkit:chromium;
 const b=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM_PATH}:{});
 const pages=[], errors=[];
 try{
  const page=await b.newPage({...devices['iPhone 13']});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.dismiss());
  await page.goto(base+'/start.html');
  await page.locator('#btn-new-game').click();
  await page.locator('[data-career-db="fictional"]').click();
  await page.locator('#input-manager-name').fill('Next Generation');
  await page.locator('#btn-step1-next').click();
  await page.locator('#btn-world-next').click();
  await page.locator('.country-select-btn[data-country="DE"]').click();
  await page.locator('.club-pick-btn[data-club="fiction-bl1-1"]').click();
  await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId&&document.querySelector('#main-viewport').childElementCount);
  await fs.mkdir(target+'/screenshots',{recursive:true});
  for(const mode of ['light','dark']){
   await page.evaluate(mode=>setFreshMode(mode),mode);
   for(const width of sizes){
    await page.setViewportSize({width,height:900});
    for(const entry of width===390||width===1440?entries:focus){
     const result=await page.evaluate(id=>{
      openNavigationItem(id);
      const vp=document.querySelector('#main-viewport');
      const nav=document.querySelector('.bmh-nav');
      const root=document.documentElement;
      return {view:document.querySelector('#app-container').dataset.view,title:vp.querySelector('.section-title,h2,h3')?.textContent.trim(),
       rootOverflow:root.scrollWidth>root.clientWidth+1, navOverflow:nav.scrollWidth>nav.clientWidth+1,
       children:vp.childElementCount};
     },entry);
     assert.ok(result.children>0,entry);
     assert.equal(result.rootOverflow,false,entry);
     assert.equal(result.navOverflow,false,entry);
     pages.push({width,mode,entry,...result});
     if(which==='chromium' && (width===390||width===1440) && focus.includes(entry))
      await page.screenshot({scale:'css',path:target+`/screenshots/${entry}-${mode}-${width}.png`});
    }
   }
  }
  await page.evaluate(()=>{
    openNavigationItem('stadium');
    showStadiumView(GameState.clubs[GameState.activeClubId]);
  });
  await page.locator('#btn-st3d-auto').click();
  await page.evaluate(()=>switchToView('office'));
  assert.equal(await page.locator('#stadium-overlay').count(),0);
  await page.evaluate(()=>openNavigationItem('market'));
  await page.locator('[data-player-search-tab="scout"]').click();
  assert.ok(await page.locator('[data-player-search-tab="market"]').count());
  await page.locator('[data-player-search-tab="market"]').click();
  assert.ok(await page.locator('#market-name-search').count());
  await page.evaluate(()=>{openNavigationItem('tactics');document.querySelector('#tactics-standards').open=true;});
  assert.ok(await page.locator('#tactics-standards[open]').count());
  await page.evaluate(()=>{
   setSetting('preTalk',false);setSetting('sound',false);
   GameState.meta.phase='season';ensureAllSchedulesInitialized();
   const opp=Object.values(GameState.clubs).find(c=>c.id!==GameState.activeClubId&&c.leagueId==='bl1');
   startLiveSession({mode:'friendly',booking:{venue:'home',oppClubId:opp.id},date:getCurrentGameDate(),breakKey:'pre',week:1});
   stopLiveTickerTimer();renderView('liveticker');
  });
  for(const width of [320,390,1440]){
   await page.setViewportSize({width,height:900});
   for(const mode of ['light','dark']){
    await page.evaluate(mode=>setFreshMode(mode),mode);
    await page.evaluate(()=>{liveMatchState.phase='FIRST_HALF';liveMatchState.isPaused=true;renderView('liveticker');});
    assert.equal(await page.locator('.next-score .club-crest-inline').count(),2);
    await page.locator('[data-livetab="stats"]').click();
    assert.equal(await page.locator('.classic-match-stats').count(),1);
    await page.locator('[data-livetab="ticker"]').click();
    if(which==='chromium'&&width!==320)await page.screenshot({scale:'css',path:target+`/screenshots/live-${mode}-${width}.png`});
    await page.evaluate(()=>{Object.assign(liveMatchState,{phase:'HALFTIME',minute:45,activeSubTab:'overview',teamTalkApplied:false});renderView('liveticker');});
    assert.equal(await page.locator('#btn-live-pause').count(),0);
    assert.equal(await page.locator('#btn-next-day').isVisible(),false);
    assert.equal(await page.locator('#btn-start-second-half').count(),1);
    assert.equal(await page.locator('#btn-start-second-half').isDisabled(),true);
    assert.equal(await page.locator('.next-match').evaluate(el=>getComputedStyle(el).position==='sticky'),false);
    if(which==='chromium'&&width!==320)await page.screenshot({scale:'css',path:target+`/screenshots/half-${mode}-${width}.png`});
   }
  }
  assert.deepEqual(errors,[]);
  await fs.writeFile(target+'/surfaces-'+which+'.json',JSON.stringify({passed:true,pages,browser:which},null,2)+'\n');
  console.log(which,pages.length,'view checks');
 } finally{await b.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
