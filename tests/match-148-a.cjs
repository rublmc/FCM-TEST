const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch();
  const report={source:'50c8a9100f470b957206561b0bbee001ea623227',scope:'v1.48 candidate A German live match, tactical risk and substitutions',seasons:[]};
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
    assert.equal(await page.evaluate(()=>GAME_VERSION),'1.47.0');
    const result=await page.evaluate(()=>{
      const check=(v,m)=>{if(!v)throw Error(m)};
      const factors=['ultra_def','defensive','normal','offensive','all_out'].map(m=>({m,h:matchMentalityFactors(m,true),a:matchMentalityFactors(m,false)}));
      for(const row of factors){check(row.h.home===row.a.away&&row.h.away===row.a.home,'Home/away symmetry');}
      check(factors[0].h.home<factors[2].h.home&&factors[0].h.away<factors[2].h.away,'Defensive risk');
      check(factors[4].h.home>1&&factors[4].h.away>1,'All-out risk');
      check(factors[4].h.away>factors[4].h.home,'All-out exposure');
      const mood=(lead,minute=80,style='ballbesitz',decisive=false)=>chooseLiveAiMood({minute,lead,style,decisive,fatigue:80});
      check(mood(-1)===1&&mood(1)===-1&&mood(0)===0,'Score reaction');
      check(mood(-2,52)===1&&mood(-1,46)===0,'Time-sensitive reaction');
      check(mood(0,85,'offensiv',true)===0,'Knockout caution');
      check(mood(0,85,'offensiv',false)===1,'Attacking philosophy');
      check(chooseLiveAiMood({minute:100,lead:-1,style:'ballbesitz',fatigue:80,endMinute:120})===0,'Extra time horizon');
      const uid=GameState.activeClubId;
      const opp=Object.values(GameState.clubs).find(c=>c.id!==uid&&c.leagueId===GameState.clubs[uid].leagueId);
      const old=liveMatchState;
      const um={homeId:uid,awayId:opp.id,homeName:GameState.clubs[uid].name,awayName:opp.name,homeGoals:1,awayGoals:0};
      liveMatchState={userMatch:um,minute:80,phase:'SECOND_HALF',mode:'league',tickerLog:[],stats:{},isPaused:true};
      const t=ensureLiveAiTac();
      getLiveSideXI(opp.id);
      const xi=liveMatchState.xiCache[opp.id],initial=xi.map(x=>x.id);
      const bench=[...liveMatchState.oppBench[opp.id]];
      const savedLog=addLiveTickerEntry;
      // Preserve actual substitution code; isolate UI sound/log from synthetic fixture.
      const logs=[];
      addLiveTickerEntry=(...args)=>logs.push(args);
      try{
        const sent=xi.find(x=>x.pos!=='TW');
        liveMatchState.oppSentOff=[sent.name];
        check(liveAiSubstitute(t,opp.name,"80'",'fresh',null),'Expected eligible bench substitution');
        const added=xi.find(x=>x.subIn);
        check(bench.includes(added.id)&&!initial.includes(added.id),'Real unused bench player');
        check(xi.some(x=>x.id===sent.id),'Sent-off slot unchanged');
        check(new Set(xi.map(x=>x.id)).size===xi.length,'Unique on-field IDs');
        liveMatchState.oppBench[opp.id]=[];
        const count=t.subs;
        check(!liveAiSubstitute(t,opp.name,"81'",'fresh',null)&&t.subs===count,'No invented player on empty bench');
        liveMatchState.oppBench[opp.id]=bench.filter(id=>id!==added.id);
        t.subs=t.maxSubs;
        check(!liveAiSubstitute(t,opp.name,"82'",'fresh',null),'Substitution limit');
        t.subs=0;t.plan=[];t.mood=0;t.lastChange=0;
        // Suppress random injuries and tactical subs for deterministic score transitions.
        const rng=Math.random;Math.random=()=>0.99;
        try{
          liveAiCoachTick("80'",true);check(t.mood===1,'Trailing AI attacks');
          um.awayGoals=1;liveMatchState.minute=86;liveAiCoachTick("86'",true);
          const style=getAiCoachStyleInfo(opp.id).key;
          if(style!=='offensiv')check(t.mood===0,'AI resets after equalizer');
        }finally{Math.random=rng;}
        return {factors,bench:bench.length,realSub:added.id,logs:logs.length};
      }finally{addLiveTickerEntry=savedLog;liveMatchState=old;}
    });
    report.fixtures=result;console.log(JSON.stringify(result));
    // Full real league match through the production ticker, including halftime.
    const match=await page.evaluate(()=>{
      Math.random=seededRng(148001);
      GameState.meta.phase='season';GameState.meta.matchday=1;
      autoPickBestLineup(false);
      ensureAllSchedulesInitialized();
      startLiveSession({mode:'league'});
      stopLiveTickerTimer();
      if(!liveMatchState?.userMatch)throw Error('No user match');
      if(liveMatchState.phase==='PREMATCH'){startMatchFromPrematch();stopLiveTickerTimer();}
      const st=liveMatchState;
      st.autoPause=false;
      let ticks=0;
      while(st.phase!=='FULLTIME'&&ticks++<150){
        if(st.phase==='HALFTIME'){st.teamTalkApplied=true;startSecondHalf();stopLiveTickerTimer();}
        st.isPaused=false;st.inAppAlert=null;
        if(st.minute===60)GameState.tactics.mentality='offensive';
        if(st.minute===78)GameState.tactics.mentality='defensive';
        tickLiveMatchday(true);
        stopLiveTickerTimer();
      }
      const um=st.userMatch,t=st.aiTac,xi=st.xiCache[t.oppId];
      const goals=um.events.filter(e=>e.type==='goal');
      if(st.phase!=='FULLTIME')throw Error('Match did not finish');
      if(goals.length!==um.homeGoals+um.awayGoals)throw Error('Goal events disagree');
      if(t.subs>t.maxSubs)throw Error('Too many AI substitutions');
      if(new Set(xi.filter(x=>x.id).map(x=>x.id)).size!==xi.filter(x=>x.id).length)throw Error('Duplicate XI');
      return {minute:st.minute,home:um.homeGoals,away:um.awayGoals,subs:t.subs,mood:t.mood,ticker:st.tickerLog.length,stats:st.stats};
    });
    report.match=match;console.log(JSON.stringify(match));
    assert.deepEqual(errors,[]);
    report.passed=true;
  }finally{fs.mkdirSync('report',{recursive:true});fs.writeFileSync('report/match-148.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
