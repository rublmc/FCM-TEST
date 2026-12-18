const { chromium, devices } = require('playwright');
const base=process.env.FCM_URL || 'http://127.0.0.1:3000/test-v2020';
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  const report={target:'2.0.2',scope:'Auswärtsspiel, KI-Wechsel, Verlängerung und Elfmeterschießen'};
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
    await page.goto(base+'/start.html');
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
    assert.equal(await page.evaluate(()=>GAME_VERSION),'2.0.2');
    assert.ok(await page.evaluate(()=>saveGameNow()));
    const fixtures=await page.evaluate(()=>{
      const check=(v,m)=>{if(!v)throw Error(m)};
      const uid=GameState.activeClubId;
      const opp=Object.values(GameState.clubs).find(c=>c.id!==uid&&c.leagueId===GameState.clubs[uid].leagueId);
      const old=liveMatchState,oldCup=GameState.cups,oldRandom=Math.random,oldLog=addLiveTickerEntry;
      const logs=[];
      addLiveTickerEntry=(...args)=>logs.push(args);
      Math.random=()=>0.99;
      try{
        const results=[];
        for(const userHome of [true,false]){
          const homeId=userHome?uid:opp.id,awayId=userHome?opp.id:uid;
          const um={homeId,awayId,homeName:GameState.clubs[homeId].name,awayName:GameState.clubs[awayId].name,homeGoals:0,awayGoals:0,ref:{idx:0}};
          const leg1={homeId:awayId,awayId:homeId,homeGoals:userHome?0:2,awayGoals:userHome?2:0};
          GameState.cups={...oldCup,comps:{...oldCup.comps,phase2test:{id:'phase2test',rounds:[{stage:'leg1',matches:[leg1]},{stage:'leg2',matches:[{homeId,awayId,tie:0}]}]}}};
          liveMatchState={userMatch:um,minute:80,phase:'SECOND_HALF',mode:'cup',cupCtx:{compId:'phase2test',roundIdx:1,decided:false},tickerLog:[],stats:{},isPaused:true};
          const t=ensureLiveAiTac();t.plan=[];
          getLiveSideXI(opp.id);
          const xi=liveMatchState.xiCache[opp.id],bench=[...liveMatchState.oppBench[opp.id]];
          const a=liveAiCoachTick("80'",userHome);
          check(t.mood===1,'Trailing on aggregate must attack');
          const agg=liveKoAggregate();
          check((userHome?agg.hg-agg.ag:agg.ag-agg.hg)===2,'Aggregate orientation');
          // Lead now reversed; AI must protect advantage, not follow leg result alone.
          leg1.homeGoals=userHome?3:0;leg1.awayGoals=userHome?0:3;
          liveMatchState.minute=90;t.lastChange=0;
          liveAiCoachTick("90'",userHome);check(t.mood===-1,'Aggregate lead must protect');
          // In extra time, the regulation limit increases before the scheduled decision.
          t.subs=5;t.mood=0;t.lastChange=90;liveMatchState.etStage=1;liveMatchState.minute=96;
          liveAiCoachTick("96'",userHome);
          check(t.maxSubs===6&&t.subs===6,'Sixth substitution in extra time');
          check(t.plan.includes(108),'Extra-time reserve decision scheduled');
          const inPlayer=xi.find(x=>x.subIn);
          check(bench.includes(inPlayer.id),'Extra-time replacement from real bench');
          check(!liveAiSubstitute(t,opp.name,"97'",'fresh',null),'No seventh competitive substitution');
          results.push({userHome,aggregate:agg.hg+':'+agg.ag,attackingFactors:a,extraTimeSubs:t.subs,bench:bench.length});
        }
        // Actual injury replacement: allow the keeper to be replaced by a keeper only.
        const um={homeId:uid,awayId:opp.id,homeName:GameState.clubs[uid].name,awayName:opp.name,homeGoals:0,awayGoals:0};
        liveMatchState={userMatch:um,minute:35,phase:'FIRST_HALF',mode:'friendly',tickerLog:[],stats:{},isPaused:true};
        const t=ensureLiveAiTac();getLiveSideXI(opp.id);
        const xi=liveMatchState.xiCache[opp.id],gk=xi.find(x=>x.pos==='TW');
        check(t.maxSubs===7,'Existing friendly AI limit preserved');
        check(liveAiSubstitute(t,opp.name,"35'",'injury',gk.name),'Keeper injury substitution');
        const replacement=xi.find(x=>x.pos==='TW');
        check(replacement.id!==gk.id&&replacement.natPos==='TW','Keeper replaced by real keeper');
        t.subs=t.maxSubs;check(!liveAiSubstitute(t,opp.name,"36'",'fresh',null),'Friendly limit');
        return {aggregate:results,keeperSub:replacement.id,logs:logs.length};
      }finally{GameState.cups=oldCup;liveMatchState=old;Math.random=oldRandom;addLiveTickerEntry=oldLog;}
    });
    report.fixtures=fixtures;console.log(JSON.stringify(fixtures));
    const away=await page.evaluate(()=>{
      Math.random=seededRng(148002);
      GameState.meta.phase='season';autoPickBestLineup(false);ensureAllSchedulesInitialized();
      const uid=GameState.activeClubId,lid=GameState.clubs[uid].leagueId;
      const md=GameState.schedule[lid].matchdays.find(d=>!d.played&&d.matches.some(m=>m.awayId===uid&&m.homeGoals===null));
      if(!md)throw Error('No away fixture');
      GameState.meta.matchday=md.matchday;
      const cancellation = shouldCancelMatch;
      try {
        shouldCancelMatch = () => false;
        startLiveSession({mode:'league'});
      } finally { shouldCancelMatch = cancellation; }
      stopLiveTickerTimer();
      const st=liveMatchState;
      if(st.userMatch?.awayId!==uid)throw Error('No live away match');
      if(st.phase==='PREMATCH'){startMatchFromPrematch();stopLiveTickerTimer();}
      st.autoPause=false;
      let ticks=0;
      while(st.phase!=='FULLTIME'&&ticks++<150){
        if(st.phase==='HALFTIME'){st.teamTalkApplied=true;startSecondHalf();stopLiveTickerTimer();}
        st.isPaused=false;st.inAppAlert=null;
        if(st.minute===60)GameState.tactics.mentality='offensive';
        if(st.minute===78)GameState.tactics.mentality='defensive';
        tickLiveMatchday(true);stopLiveTickerTimer();
      }
      const um=st.userMatch,t=st.aiTac,xi=st.xiCache[t.oppId];
      if(st.phase!=='FULLTIME'||um.events.filter(e=>e.type==='goal').length!==um.homeGoals+um.awayGoals||t.subs>t.maxSubs)throw Error('Away match invariants');
      if(new Set(xi.filter(x=>x.id).map(x=>x.id)).size!==xi.filter(x=>x.id).length)throw Error('Duplicate XI');
      return {minute:st.minute,home:um.homeGoals,away:um.awayGoals,subs:t.subs,ticker:st.tickerLog.length,stats:st.stats};
    });
    report.away=away;
    await page.evaluate(()=>renderView('liveticker'));
    const awayStats=page.locator('.classic-match-stats');
    assert.equal(await awayStats.count(),1);
    assert.equal(await page.locator('.match-scorers li').count(),away.home+away.away);
    assert.doesNotMatch(await page.locator('#main-viewport').innerText(),/Chancenmodell|Expected Goals|\bxGA?\b/);
    fs.mkdirSync('reports/v2.0.2/screenshots',{recursive:true});
    for (const width of [390,1440]) {
        await page.setViewportSize({width,height:900});
        await page.screenshot({path:`reports/v2.0.2/screenshots/liveticker-light-${width}.png`});
    }
    // Reload saved preseason: independent full cup ticker with controlled draw.
    await page.reload();
    await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:90000});
    const cup=await page.evaluate(()=>{
      const uid=GameState.activeClubId;
      const opp=Object.values(GameState.clubs).find(c=>c.id!==uid&&c.leagueId===GameState.clubs[uid].leagueId);
      Math.random=seededRng(148003);
      GameState.meta.phase='season';autoPickBestLineup(false);ensureCompetitionsInitialized();
      const compId='phase2-cup-test';
      const fixture={homeId:uid,awayId:opp.id,homeGoals:null,awayGoals:null,played:false,neutral:false};
      GameState.cups.comps[compId]={id:compId,icon:'🏆',name:'Testpokal',short:'TEST',teams:[uid,opp.id],alive:{[uid]:true,[opp.id]:true},rounds:[{stage:'single',name:'Test-K.o.',date:GameState.meta.currentDate,matches:[fixture]}]};
      startLiveSession({mode:'cup',cupEv:{compId,roundIdx:0}});stopLiveTickerTimer();
      const st=liveMatchState;
      if(!st?.userMatch)throw Error('No cup match');
      const matchBench = [...getActiveBench()];
      if(matchBench.length!==10 || !matchBench.every(Boolean))throw Error('Pokalbank mit zehn Spielern');
      const xiBefore=GameState.tactics.lineup[1];
      performManualLiveSub(1,10);
      if(GameState.tactics.lineup[1]!==xiBefore)throw Error('Non-nominated cup player entered');
      if(st.phase==='PREMATCH'){startMatchFromPrematch();stopLiveTickerTimer();}
      st.autoPause=false;
      // Deliberately suppress random goals until 120; actual production overtime
      // transitions and penalty resolution are exercised, not a random draw claim.
      const rng=Math.random;Math.random=()=>0.99;
      let ticks=0,sawET=false,sawETBreak=false,sawPens=false;
      try{
        while(st.phase!=='FULLTIME'&&ticks++<220){
          if(st.phase==='HALFTIME'){st.teamTalkApplied=true;startSecondHalf();stopLiveTickerTimer();}
          if(st.etStage)sawET=true;
          if(st.etHalfDone)sawETBreak=true;
          if(st.penState&&!sawPens){sawPens=true;Math.random=seededRng(148004);}
          st.isPaused=false;st.inAppAlert=null;
          tickLiveMatchday(true);stopLiveTickerTimer();
        }
      }finally{Math.random=rng;}
      const um=st.userMatch,t=st.aiTac;
      if(st.phase!=='FULLTIME'||!sawET||!sawETBreak||!sawPens||!st.cupCtx.decided||!um.winnerId||!um.pens)throw Error('Cup extra time/penalty transitions failed');
      if(t.maxSubs!==6||t.subs>6||st.maxSubs!==6)throw Error('Extra time substitution limits');
      if(um.homeGoals!==0||um.awayGoals!==0)throw Error('Controlled draw not maintained');
      return {minute:st.minute,home:um.homeGoals,away:um.awayGoals,pens:um.pens,winner:um.winnerId,subs:t.subs,maxSubs:t.maxSubs,benchSize:matchBench.length,sawET,sawETBreak,sawPens,ticker:st.tickerLog.length};
    });
    report.cup=cup;
    assert.equal(cup.benchSize,10);
    await page.evaluate(()=>renderView('liveticker'));
    assert.equal(await page.locator('.live-score-digits').innerText(),'0 : 0');
    assert.equal(await page.locator('.match-scorer-note').innerText(),'Keine Tore.');
    assert.equal(await page.locator('.live-scoreboard-card .match-decision').innerText(),'Elfmeterschießen '+cup.pens);
    assert.equal(await page.locator('.classic-match-stats').count(),1);
    assert.doesNotMatch(await page.locator('#main-viewport').innerText(),/Chancenmodell|Expected Goals|\bxGA?\b/);
    await page.reload();
    await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:90000});
    report.modes=await page.evaluate(()=>{
      const check=(v,m)=>{if(!v)throw Error(m)};
      Math.random=seededRng(202012);
      GameState.meta.phase='season';
      ensureAllSchedulesInitialized();
      ensureCompetitionsInitialized();
      const uid=GameState.activeClubId, lid=GameState.clubs[uid].leagueId;
      const opp=Object.values(GameState.clubs).find(c=>c.id!==uid&&c.leagueId===lid);
      const date=GameState.meta.currentDate;
      const matches=[];
      const inspect=(label,userMax,aiMax)=>{
        stopLiveTickerTimer();
        const st=liveMatchState;
        check(st?.userMatch&&st.initialBench.length===10&&st.initialBench.every(Boolean),label+': Platz zehn nominiert');
        const t=ensureLiveAiTac();
        getLiveSideXI(t.oppId);
        const bank=st.oppBench[t.oppId];
        check(bank?.length===10&&new Set(bank).size===10,label+': zehn eindeutige KI-Bankspieler');
        check(st.maxSubs===userMax&&t.maxSubs===aiMax,label+': bestehende Wechselgrenzen');
        matches.push({label,bench:st.initialBench.length,aiBench:bank.length,userMax,aiMax});
      };
      autoPickBestLineup(false);
      const matchday=GameState.schedule[lid].matchdays.find(d=>d.matches.some(m=>m.homeId===uid||m.awayId===uid));
      const idx=matchday.matches.findIndex(m=>m.homeId===uid||m.awayId===uid);
      startLiveSession({mode:'catchup',catchUp:{leagueId:lid,md:matchday.matchday,idx,date}});
      inspect('Nachholspiel',5,5);
      liveMatchState=null;

      for(const id of ['national','cl','el','ecl']){
        const original=GameState.cups.comps[id];
        const fixture={homeId:uid,awayId:opp.id,homeGoals:null,awayGoals:null,played:false};
        GameState.cups.comps[id]={...original,id,rounds:[{name:'Testansetzung',stage:'single',date,matches:[fixture]}]};
        startLiveSession({mode:'cup',cupEv:{compId:id,roundIdx:0}});
        inspect(id,5,5);
        liveMatchState=null;
        GameState.cups.comps[id]=original;
      }

      const t=GameState.intl;
      t.user={nat:'DE'};
      const squads={DE:autoNatSquad('DE'),EN:autoNatSquad('EN')};
      const nat=natBestXI(squads.DE);
      check(nat.xi.length===11&&nat.bench.length===10,'Nationalteam Schnellberechnung');
      t.tactics={...natDefaultTactics(GameState.tactics),lineup:nat.xi.map(p=>p.id),bench:nat.bench.slice(0,7).map(p=>p.id),formation:nat.formation};
      const legacyLineup=[...t.tactics.lineup], legacyBench=[...t.tactics.bench];
      check(natCtxEnter({kind:'window',h:'DE',a:'EN',date,label:'DE – EN',squads}), 'Nationalteam öffnen');
      check(JSON.stringify(legacyLineup)===JSON.stringify(GameState.tactics.lineup),'Nationale Altaufstellung erhalten');
      check(JSON.stringify([...legacyBench,null,null,null])===JSON.stringify(GameState.tactics.bench),'Nationale Altbank ergänzt');
      autoPickBestLineup(false);
      natCtxKickoff();
      inspect('Nationalteam',5,5);
      liveMatchState=null;
      natCtxExit();

      startLiveSession({mode:'friendly',booking:{venue:'home',oppClubId:opp.id},date,breakKey:'pre',week:1});
      inspect('Freundschaftsspiel',11,7);
      const st=liveMatchState;
      if(st.phase==='PREMATCH'){startMatchFromPrematch();stopLiveTickerTimer();}
      st.isPaused=true;
      st.activeSubTab='livetactics';
      UI.liveSelectedPitchSlot=1;
      renderView('liveticker');
      return matches;
    });
    const tenButton=page.locator('.live-bench-grid [data-bidx="9"]');
    assert.equal(await page.locator('.live-bench-grid .player-chip').count(),10);
    for(const width of [320,390,1440]){
      await page.setViewportSize({width,height:900});
      const box=await page.locator('.live-bench-grid').evaluate(el=>({
        cols:getComputedStyle(el).gridTemplateColumns.split(' ').length,
        overflow:[...el.children].some(c=>c.scrollWidth>c.clientWidth+1),
      }));
      assert.deepEqual(box,{cols:width<560?3:5,overflow:false});
      if(width!==390) await page.locator('.live-bench-grid').screenshot({path:`reports/v2.0.2/screenshots/live-ersatzbank-${width}.png`});
    }
    await tenButton.click();
    assert.equal(await page.evaluate(()=>liveMatchState.subsUsed),1);
    assert.equal(await page.locator('.live-bench-grid .empty-bench').count(),1);
    assert.match(await page.locator('.live-bench-grid .empty-bench').innerText(),/Platz 10 frei/);
    report.liveGridAndTenthClick=true;
    assert.deepEqual(errors,[]);
    report.passed=true;
  }finally{fs.mkdirSync('reports/v2.0.2',{recursive:true});fs.writeFileSync('reports/v2.0.2/live-chromium.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
