const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch();
  const report={source:'d2fc09ff02cee0892245975db578aec9c8084e73',scope:'v1.49 compact live ticker and measured newspaper report',seasons:[]};
  try {
    const page=await browser.newPage({...devices['iPhone 13'],locale:'de-DE'});
    const errors=[];
    page.on('pageerror', e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')console.log('Browser:',m.text());});
    page.on('dialog',d=>{console.log('Dialog:',d.message());return d.dismiss();});
    // A real country package, isolated to Germany for the accelerated integration run.
    await page.route('**/Data/packs.json*',async route=>{
      const response=await route.fetch();
      const manifest=await response.json();
      manifest.packs=manifest.packs.filter(p=>p.file==='update_de_bl1_bl2_bl3.json');
      await route.fulfill({response,json:manifest});
    });
    await page.goto('http://127.0.0.1:8765/start.html');
    await page.locator('#btn-new-game').waitFor({timeout:90000});
    await page.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:90000});
    assert.ok(await page.evaluate(()=>Object.keys(GameState.leagues).length>0));
    await page.locator('#btn-new-game').click();
    await page.locator('#input-manager-name').fill('Regression 146');
    await page.locator('#btn-step1-next').click();
    await page.locator('#btn-world-next').click();
    await page.locator('.country-select-btn[data-country="DE"]').click();
    await page.locator('.club-pick-btn[data-club="fcb"]').click();
    await page.waitForURL('**/index.html',{timeout:90000});
    await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:90000});
    assert.equal(await page.evaluate(()=>GAME_VERSION),'1.48.0');
    const media=await page.evaluate(()=>{
      const uid=GameState.activeClubId,club=GameState.clubs[uid],chron=ensureChronicle();
      const old={meet:chron.boardMeetings,tick:GameState.meta.tick,phase:GameState.meta.phase,budget:club.budget,board:JSON.parse(JSON.stringify(GameState.board)),inbox:JSON.parse(JSON.stringify(GameState.inbox))};
      try{
        GameState.meta.phase='season';GameState.meta.tick=100;
        chron.boardMeetings={active:null,history:[],lastTick:null};
        if(!startBoardMeeting('finance'))throw Error('Finance meeting');
        const target=getBoardMeetingState().active.target;
        club.budget=target;GameState.meta.tick=104;
        const result=reviewBoardMeeting();
        const article=GameState.inbox.find(m=>m.action?.type==='newspaper'&&m.action.kicker==='VEREINSBILANZ');
        if(!result.success||!article||!article.action.body.includes('erfüllt'))throw Error('Measured newspaper');
        const count=GameState.inbox.filter(m=>m.action?.kicker==='VEREINSBILANZ').length;
        if(reviewBoardMeeting()!==null||GameState.inbox.filter(m=>m.action?.kicker==='VEREINSBILANZ').length!==count)throw Error('Duplicate article');
        return {target,body:article.action.body};
      }finally{chron.boardMeetings=old.meet;GameState.meta.tick=old.tick;GameState.meta.phase=old.phase;club.budget=old.budget;GameState.board=old.board;GameState.inbox=old.inbox;}
    });
    report.media=media;console.log(JSON.stringify(media));
    await page.evaluate(()=>{
      Math.random=seededRng(149041);
      GameState.meta.phase='season';autoPickBestLineup(false);ensureAllSchedulesInitialized();
      startLiveSession({mode:'league'});stopLiveTickerTimer();
      const st=liveMatchState;if(!st?.userMatch)throw Error('No live fixture');
      if(st.phase==='PREMATCH'){startMatchFromPrematch();stopLiveTickerTimer();}
      st.autoPause=false;st.activeSubTab='ticker';st.isPaused=false;
      for(let i=0;i<8;i++){tickLiveMatchday(true);stopLiveTickerTimer();st.isPaused=false;st.inAppAlert=null;}
      renderView('liveticker');
    });
    const dimensions=[];
    for(const width of [320,390,1024]){
      await page.setViewportSize({width,height:844});
      await page.locator('#live-pressure-slot .mom-bar').waitFor();
      assert.equal(await page.locator('#live-pressure-slot svg').count(),0);
      assert.equal(await page.locator('.mini-pitch').count(),0);
      assert.ok(await page.locator('.ticker-feed-box .ticker-item').count()>0);
      const screen=await page.evaluate(()=>{
        const bar=document.querySelector('#live-pressure-slot .mom-bar');
        const feed=document.querySelector('.ticker-feed-box');
        const scoreboard=document.querySelector('.live-scoreboard-card');
        return {width:innerWidth,barHeight:bar.getBoundingClientRect().height,feedTop:Math.round(feed.getBoundingClientRect().top),scoreboardHeight:Math.round(scoreboard.getBoundingClientRect().height),stats:feed.previousElementSibling.textContent};
      });
      assert.ok(screen.barHeight>0);assert.match(screen.stats,/Ballbesitz/);assert.match(screen.stats,/Schüsse/);assert.match(screen.stats,/Ecken/);
      dimensions.push(screen);
    }
    const result=await page.evaluate(()=>{
      const st=liveMatchState;
      st.mp.flash={phase:st.phase,minute:st.minute,mine:true,headline:'TOR!',text:'Test'};
      updateLiveClockOnly();
      if(!document.querySelector('#live-pressure-slot .goal-flash'))throw Error('Goal flash missing');
      if(!document.querySelector('#live-pressure-slot .mom-bar'))throw Error('Pressure bar missing on partial render');
      if(document.querySelector('#live-pressure-slot svg'))throw Error('Pitch came back');
      let ticks=0;
      while(st.phase!=='FULLTIME'&&ticks++<150){
        if(st.phase==='HALFTIME'){st.teamTalkApplied=true;startSecondHalf();stopLiveTickerTimer();}
        st.isPaused=false;st.inAppAlert=null;tickLiveMatchday(true);stopLiveTickerTimer();
      }
      if(st.phase!=='FULLTIME')throw Error('Full match failed');
      return {minute:st.minute,score:st.userMatch.homeGoals+':'+st.userMatch.awayGoals,tickerRows:st.tickerLog.length};
    });
    report.dimensions=dimensions;report.match=result;console.log(JSON.stringify({dimensions,result}));
    assert.deepEqual(errors,[]);
    report.passed=true;
  }finally{fs.mkdirSync('report',{recursive:true});fs.writeFileSync('report/life-149-d.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
