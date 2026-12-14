const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch();
  const report={source:'50c8a9100f470b957206561b0bbee001ea623227',scope:'v1.48 phase 4: contextual commentary and bounded coach hints',seasons:[]};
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
    const fixtures=await page.evaluate(()=>{
      const check=(v,m)=>{if(!v)throw Error(m)};
      const base={counter:false,attack:false,possession:false,press:false,late:false,trailing:false,leading:false};
      const count=ACTION_LIB.length, tags={};
      ACTION_LIB.forEach((entry,i)=>{if(entry[4]){(tags[entry[4]]||=[]).push(i);}});
      check(Object.values(tags).flat().length===10,'Ten added scenes');
      for(const tag of ['counter','attack','possession','press']){
        const i=tags[tag][0];
        check(liveSceneWeight(ACTION_LIB[i],{...base,[tag]:true})>liveSceneWeight(ACTION_LIB[i],base),'Context weight '+tag);
      }
      check(liveSceneWeight(ACTION_LIB[tags.late[0]],base)===0,'No late scene early');
      check(liveSceneWeight(ACTION_LIB[tags.late[0]],{...base,late:true,leading:true})===0,'No chasing scene when leading');
      check(liveSceneWeight(ACTION_LIB[tags.protect[0]],{...base,late:true,trailing:true})===0,'No protecting scene when trailing');
      const recent=[],seen=new Set();
      const rng=seededRng(148401);
      for(let n=0;n<1000;n++){
        const idx=pickLiveSceneIndex({...base,attack:true,late:true,trailing:true},recent,rng());
        check(idx>=0&&idx<count&&!recent.includes(idx),'Scene repeat or invalid index');
        check(ACTION_LIB[idx][4]!=='protect','Wrong score context');
        seen.add(idx);recent.push(idx);if(recent.length>3)recent.shift();
      }
      const c={remaining:15,lead:1,mentality:'normal',opponentMood:0,subsLeft:2,stamina:80,benchReady:true,pressing:'medium'};
      check(chooseLiveContextHint({...c,mentality:'all_out'}).key==='protect','Protect lead');
      check(chooseLiveContextHint({...c,lead:-1,mentality:'ultra_def'}).key==='chase','Chase deficit');
      check(chooseLiveContextHint({...c,stamina:50}).key==='fresh','Fatigue');
      check(chooseLiveContextHint({...c,stamina:50,subsLeft:0})===null,'No impossible substitution');
      check(chooseLiveContextHint({...c,stamina:50,benchReady:false})===null,'No unavailable substitution');
      check(chooseLiveContextHint({...c,opponentMood:1}).key==='counter','Counter opportunity');
      check(chooseLiveContextHint({...c,lead:0,mentality:'all_out'}).key==='risk','Risk reminder');
      check(chooseLiveContextHint({...c,remaining:70,mentality:'all_out'})===null,'No early tactical spam');
      const uid=GameState.activeClubId,opp=Object.values(GameState.clubs).find(c=>c.id!==uid&&c.leagueId===GameState.clubs[uid].leagueId);
      const old=liveMatchState,oldLog=addLiveTickerEntry,oldMentality=GameState.tactics.mentality;
      const logs=[];
      const st={phase:'SECOND_HALF',minute:65,userMatch:{homeId:uid,awayId:opp.id,homeGoals:1,awayGoals:0},maxSubs:5,subsUsed:0,subbedOutIds:[],sentOffIds:[],injuredIds:[],aiTac:{mood:0}};
      const mp={};
      liveMatchState=st;addLiveTickerEntry=(...args)=>logs.push(args);
      try{
        GameState.tactics.mentality='all_out';
        liveContextCoachTick("65'",st,mp,true);
        check(logs.length===1&&mp.contextHints[0]==='protect','Real coach ticker call');
        check(GameState.tactics.mentality==='all_out','No automatic change');
        st.minute=66;st.userMatch.homeGoals=0;st.userMatch.awayGoals=1;GameState.tactics.mentality='ultra_def';
        liveContextCoachTick("66'",st,mp,true);check(logs.length===1,'Cooldown');
        st.minute=77;liveContextCoachTick("77'",st,mp,true);check(logs.length===2&&mp.contextHints[1]==='chase','Second distinct hint');
        st.minute=89;st.userMatch.awayGoals=0;GameState.tactics.mentality='all_out';
        liveContextCoachTick("89'",st,mp,true);check(logs.length===3&&mp.contextHints[2]==='risk','Third distinct hint');
        st.minute=102;st.etStage=1;st.aiTac.mood=1;GameState.tactics.mentality='normal';
        liveContextCoachTick("102'",st,mp,true);check(logs.length===3,'Maximum three hints');
      }finally{liveMatchState=old;addLiveTickerEntry=oldLog;GameState.tactics.mentality=oldMentality;}
      return {sceneCount:count,newScenes:10,uniqueSampled:seen.size,sampled:1000,coachHints:logs.map(x=>x[3]),tags:Object.keys(tags)};
    });
    report.fixtures=fixtures;console.log(JSON.stringify(fixtures));
    const live=await page.evaluate(()=>{
      Math.random=seededRng(148405);
      GameState.meta.phase='season';GameState.meta.matchday=1;autoPickBestLineup(false);ensureAllSchedulesInitialized();
      startLiveSession({mode:'league'});stopLiveTickerTimer();
      const st=liveMatchState;if(!st?.userMatch)throw Error('Missing user match');
      if(st.phase==='PREMATCH'){startMatchFromPrematch();stopLiveTickerTimer();}
      st.autoPause=false;
      const uid=GameState.activeClubId,home=st.userMatch.homeId===uid;
      // Use real game state and the actual ticker generation for a controlled
      // variety sample. No fake player names or goals are added.
      st.minute=80;st.phase='SECOND_HALF';
      st.stats.homePossession=55;
      const seen=new Set(),recent=[];
      for(let i=0;i<80;i++){
        buildActionTickerEntry("80'",st.userMatch,7,7);
        const idx=st.lastActionIdx;
        if(recent.includes(idx))throw Error('Repeated action within last three');
        recent.push(idx);if(recent.length>3)recent.shift();
        seen.add(idx);
      }
      if(seen.size<15)throw Error('Insufficient scene variation');
      const lines=st.tickerLog.filter(e=>e.type==='info');
      if(!lines.some(e=>e.text.includes('<strong>')))throw Error('No rendered player names');
      return {distinct:seen.size,scenes:80,home,lines:lines.slice(0,5).map(e=>e.text)};
    });
    report.live=live;console.log(JSON.stringify(live));
    assert.deepEqual(errors,[]);
    report.passed=true;
  }finally{fs.mkdirSync('report',{recursive:true});fs.writeFileSync('report/match-148-atmosphere.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
