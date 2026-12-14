const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch();
  const report={source:'50c8a9100f470b957206561b0bbee001ea623227',scope:'v1.48 phase 3: production rate model and complete controlled live matches',seasons:[]};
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
    const balance=await page.evaluate(()=>{
      const uid=GameState.activeClubId;
      const others=Object.values(GameState.clubs).filter(c=>c.id!==uid&&c.leagueId===GameState.clubs[uid].leagueId);
      const opp=others[0].id,old=GameState.tactics.mentality;
      const modes=['ultra_def','defensive','normal','offensive','all_out'];
      const check=(v,m)=>{if(!v)throw Error(m)};
      // Exact score-difference distribution for the production categorical minute
      // goal draw with constant strengths, normal weather and no other modifiers.
      // Not a full-match forecast: fatigue, cards, coach changes etc. are separate.
      function distribution(rt,userHome,lead=0,n=90){
        const ph=Math.max(.003,Math.min(.066,rt.lh/90));
        const pa=Math.max(.003,Math.min(.063,rt.la/90));
        const pOwn=userHome?ph:pa,pOpp=userHome?pa:ph;
        let d=new Map([[lead,1]]);
        for(let t=0;t<n;t++){
          const next=new Map();
          for(const [x,v] of d)for(const [k,p] of [[x+1,pOwn],[x-1,pOpp],[x,1-pOwn-pOpp]])next.set(k,(next.get(k)||0)+v*p);
          d=next;
        }
        let win=0,draw=0,loss=0;
        for(const [x,p] of d){if(x>0)win+=p;else if(x===0)draw+=p;else loss+=p;}
        check(Math.abs(win+draw+loss-1)<1e-10,'Distribution mass');
        return {win,draw,loss,points:3*win+draw,goalsFor:pOwn*n,goalsAgainst:pOpp*n};
      }
      const scenarios=[];
      try{
        const squad=getClubPlayers(uid);
        GameState.tactics.mentality='normal';const strength=getUserTeamStrengthMods(squad);
        for(const mode of modes){
          GameState.tactics.mentality=mode;
          check(Math.abs(getUserTeamStrengthMods(squad)-strength)<1e-12,'No hidden mentality strength bonus');
          const base=getGoalRates(.7),ai=getTacticalGoalRates(.7,others[0].id,others[1].id);
          check(ai.lh===base.lh&&ai.la===base.la,'Unchanged neutral AI-only rates');
        }
        for(const userHome of [true,false]){
          const home=userHome?uid:opp,away=userHome?opp:uid;
          for(const diff of [-1.5,0,1.5]){
            const rows={};
            for(const mode of modes){
              GameState.tactics.mentality=mode;
              const rt=getTacticalGoalRates(diff*(userHome?1:-1),home,away);
              check(Number.isFinite(rt.lh)&&Number.isFinite(rt.la)&&rt.lh>0&&rt.la>0,'Valid rates');
              rows[mode]={full:distribution(rt,userHome),lead:distribution(rt,userHome,1,15),trail:distribution(rt,userHome,-1,15)};
            }
            const n=rows.normal;
            check(rows.ultra_def.full.goalsFor<n.full.goalsFor&&rows.ultra_def.full.goalsAgainst<n.full.goalsAgainst,'Defensive tradeoff');
            check(rows.all_out.full.goalsFor>n.full.goalsFor&&rows.all_out.full.goalsAgainst>n.full.goalsAgainst,'All-out tradeoff');
            check(rows.ultra_def.lead.win>n.lead.win,'Protecting late lead improves retention');
            check(rows.all_out.trail.win+rows.all_out.trail.draw>n.trail.win+n.trail.draw,'Chasing late improves recovery');
            if(diff===-1.5)check(rows.ultra_def.full.loss<n.full.loss,'Underdog defensive loss risk');
            if(diff===1.5)check(rows.offensive.full.win>n.full.win,'Favorite attacking win chance');
            scenarios.push({userHome,diff,rows});
          }
        }
        // Neutral mentality leaves exactly the established AI baseline intact.
        GameState.tactics.mentality='normal';
        check(getTacticalGoalRates(0,uid,opp).lh===1.4,'Home scoring baseline');
        return {scenarios,checkCount:5*2+6*6};
      }finally{GameState.tactics.mentality=old;}
    });
    report.balance=balance;console.log(JSON.stringify({scenarios:balance.scenarios.map(s=>({home:s.userHome,diff:s.diff,points:Object.fromEntries(Object.entries(s.rows).map(([m,r])=>[m,Number(r.full.points.toFixed(3))]))}))}));
    // Run each mentality with the actual production ticker and reload the same
    // starting save between matches. A smoke matrix, not a significance claim.
    assert.ok(await page.evaluate(()=>saveGameNow()));
    report.live=[];
    for(const mode of ['ultra_def','defensive','normal','offensive','all_out']){
      for(const home of [true,false]){
        await page.reload();await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:90000});
        const match=await page.evaluate(({mode,home})=>{
          Math.random=seededRng(home?148301:148302);
          GameState.meta.phase='season';autoPickBestLineup(false);ensureAllSchedulesInitialized();
          const uid=GameState.activeClubId,lid=GameState.clubs[uid].leagueId;
          const md=GameState.schedule[lid].matchdays.find(d=>!d.played&&d.matches.some(m=>(home?m.homeId:m.awayId)===uid&&m.homeGoals===null));
          GameState.meta.matchday=md.matchday;GameState.tactics.mentality=mode;
          startLiveSession({mode:'league'});stopLiveTickerTimer();
          const st=liveMatchState;if(!st?.userMatch||(st.userMatch.homeId===uid)!==home)throw Error('Wrong fixture');
          if(st.phase==='PREMATCH'){startMatchFromPrematch();stopLiveTickerTimer();}
          st.autoPause=false;
          let ticks=0;
          while(st.phase!=='FULLTIME'&&ticks++<155){
            if(st.phase==='HALFTIME'){st.teamTalkApplied=true;startSecondHalf();stopLiveTickerTimer();}
            st.isPaused=false;st.inAppAlert=null;tickLiveMatchday(true);stopLiveTickerTimer();
          }
          const um=st.userMatch,t=st.aiTac,xi=st.xiCache[t.oppId];
          if(st.phase!=='FULLTIME'||um.events.filter(e=>e.type==='goal').length!==um.homeGoals+um.awayGoals||t.subs>t.maxSubs)throw Error('Live match invariants');
          const ids=xi.filter(x=>x.id).map(x=>x.id);if(new Set(ids).size!==ids.length)throw Error('Duplicate XI');
          return {mode,userHome:home,home:um.homeGoals,away:um.awayGoals,subs:t.subs,minutes:st.minute,ticker:st.tickerLog.length,stamina:getUserAbsStamina()};
        },{mode,home});
        report.live.push(match);console.log(JSON.stringify(match));
      }
    }
    assert.equal(report.live.length,10);
    assert.deepEqual(errors,[]);
    report.passed=true;
  }finally{fs.mkdirSync('report',{recursive:true});fs.writeFileSync('report/match-148-balance.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
