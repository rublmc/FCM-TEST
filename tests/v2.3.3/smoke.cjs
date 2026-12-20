const {chromium,webkit,devices}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const engine=process.env.FCM_BROWSER==='webkit'?webkit:chromium;
(async()=>{
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM_PATH}:{});
 try {
  const page=await browser.newPage({...devices['iPhone 13']});
  page.on('pageerror',e=>console.log('PAGE ERROR',e.message));
  page.on('console',e=>{if(e.type()==='error')console.log('CONSOLE',e.text());});
  await page.goto(process.env.FCM_URL || 'http://127.0.0.1:3000/test-v2303/start.html');
  await page.locator('#btn-new-game').click();
  await page.locator('[data-career-db="fictional"]').click();
  await page.locator('#input-manager-name').fill('Paketprüfung');
  await page.locator('#btn-step1-next').click();
  await page.locator('#btn-world-next').click();
  await page.locator('.country-select-btn[data-country="DE"]').click();
  await page.locator('.club-pick-btn').first().click();
  await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId&&document.querySelector('#main-viewport').childElementCount);
  let snapshot=await page.evaluate(()=>({version:GAME_VERSION, db:GameState.meta.databaseId, club:GameState.activeClubId, leagues:Object.keys(GameState.leagues).length, players:GameState.players.length, bench:GameState.tactics.bench.length}));
  assert.equal(snapshot.version,'2.3.3');
  assert.equal(snapshot.leagues,37);
  assert.equal(snapshot.bench,10);
  console.log(snapshot);
  await page.evaluate(()=>openNavigationItem('settings'));
  assert.equal(await page.locator('[data-package-import]').count(),3);
  const match=await page.evaluate(()=>{
    setSetting('sound',false);
    setSetting('preTalk',false);
    GameState.meta.phase='season';
    ensureAllSchedulesInitialized();
    const oldCancel=shouldCancelMatch;
    shouldCancelMatch=()=>false;
    try{startLiveSession({mode:'league'});}finally{shouldCancelMatch=oldCancel;stopLiveTickerTimer();}
    const st=liveMatchState;
    st.autoPause=false;
    let ticks=0;
    while(st.phase!=='FULLTIME'&&ticks++<150){
      if(st.phase==='HALFTIME'){st.teamTalkApplied=true;startSecondHalf();stopLiveTickerTimer();}
      st.isPaused=false;st.inAppAlert=null;
      tickLiveMatchday(true);stopLiveTickerTimer();
    }
    return {phase:st.phase,home:st.userMatch.homeGoals,away:st.userMatch.awayGoals,bench:st.initialBench.length,maxSubs:st.maxSubs};
  });
  assert.equal(match.phase,'FULLTIME');
  assert.equal(match.bench,10);
  assert.equal(match.maxSubs,5);
  await fs.writeFile('reports/v2.3.3/fictional-match-'+(process.env.FCM_BROWSER||'chromium')+'.json',JSON.stringify({passed:true,...snapshot,match},null,2)+'\n');
 } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
