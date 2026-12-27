const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit}=require('playwright');
const engine=process.argv[2]||'chromium';
const fixture=require('./neutral-row.cjs')+`
export const nationalTest={
    async database(){
      const db=neutralRowDatabase(buildFictionalDatabase());
      const file=PackageZip.createStored({
        'manifest.json':JSON.stringify({schemaVersion:1,packageType:'database',packageId:'qa-neutral-national',
          name:'TEST ROW National',version:'1.0.0',entryPoint:'database.json',compatibleGameVersions:'4.1.1'}),
        'database.json':JSON.stringify(db)
      });
      await core.install(file,'database');
    },
    offer:()=>{
      const [eligible,unproven]=getClubPlayers(participatingRowClubs()[0].id);
      setBaseRating(eligible,9.95);
      setBaseRating(unproven,9.95);
      GameState.intl.offers.push({nat:'DE',until:'2027-01-01'});
      return [eligible.id,unproven.id];
    },
    read:()=>({nominated:GameState.intl.userSquad||[],club:GameState.natCtx?.realClubId||GameState.activeClubId,active:GameState.activeClubId,
      captain:GameState.captain?.captainId,national:GameState.intl.user?.nat,
      dates:GameState.intl.results.filter(x=>x.h==='DE'||x.a==='DE').map(x=>[x.d,x.c,x.hg,x.ag]),
      date:GameState.meta.currentDate,queue:natLiveQueue().length,backups:GameState.meta.roundsSinceBackup||0,phase:liveMatchState?.phase,mode:liveMatchState?.mode}),
    async qualify(){
      for(let i=0;i<70;i++){
        if(GameState.natCtx)return;
        if(interviewState||UI.currentView==='trainer')throw Error('Offene Karriereentscheidung: '+UI.currentView);
        if(!getLineupStatus().ok)team.tactic('auto');
        lastAdvance=0;
        await matchOps.advance(UI.currentView==='matchprep'?'prep':'normal');
        if(!liveMatchState)continue;
        nationalTest.finish();
      }
      throw Error('Kein Länderspiel im erwarteten Zeitraum erreicht');
    },
    finish(){
      for(let i=0;i<30&&liveMatchState;i++){
        const st=liveMatchState;
        st.autoPause=false;
        if(st.etBreak)matchOps.control('toggle');
        else if(st.phase==='HALFTIME'){matchOps.control('half','none');matchOps.control('toggle')}
        else if(st.phase==='FULLTIME'){matchOps.control('toggle');return;}
        else matchOps.control('skip');
      }
      if(liveMatchState)throw Error('Begegnung nicht beendet');
    }
};`;
(async()=>{
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
    const source=fs.readFileSync(__dirname+'/../../candidates/v4.1.1/kernel.js','utf8');
    await ctx.route('**/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:source+fixture}));
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('dialog',d=>d.accept());
    await page.goto(process.env.BASE||'http://127.0.0.1:4181/');
    await page.waitForSelector('[data-action=career]');
    const [eligible,unproven]=await page.evaluate(async()=>{
      const {core,nationalTest}=await import('./kernel.js');
      let seed=4002;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      Date.now=()=>1783339200000;
      await nationalTest.database();
      const d=core.prepare(1);
      for(const [key,value] of [['sound',false],['interviews',false],['matchPrep','co'],['weekPlan','co'],['preTalk',false]]){
        await core.preference(key,value);
      }
      await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
      return nationalTest.offer();
    });
    const read=()=>page.evaluate(async()=>(await import('./kernel.js')).nationalTest.read());
    const act=(action)=>page.locator(`[data-action="${action}"]`).first().click();
    const before=await read();
    await page.evaluate(()=>location.hash='league');
    await page.waitForSelector('[data-route=league]');
    await act('tab:4');
    await act('club:intl-accept:DE');
    await act('match-national:auto');
    await page.locator('[data-match-change=national-tactic]').selectOption('def');
    await page.evaluate(async()=>(await import('./kernel.js')).nationalTest.qualify());
    await page.waitForSelector('[data-route=tactics] [data-action="match-nat-fixture:back"]');
    const pending=await read();
    assert.equal(pending.national,'DE');
    assert(pending.nominated.includes(eligible)&&!pending.nominated.includes(unproven));
    assert.equal(pending.club,before.club);
    assert.equal(pending.active,'NAT_DE');
    assert(pending.queue>0);
    if(process.env.FCM_NATIONAL_SCREEN)await page.screenshot({path:process.env.FCM_NATIONAL_SCREEN});
    await act('tactic-action:auto');
    await act('match-go:normal');
    await page.waitForSelector('[data-route=live] .scoreboard');
    assert.equal((await read()).mode,'intl');
    await page.evaluate(async()=>(await import('./kernel.js')).nationalTest.finish());
    let after=await read();
    assert(after.dates.length>pending.dates.length);
    assert.equal(after.backups,pending.backups+1);
    if(after.active==='NAT_DE'){
      await page.waitForSelector('[data-route=tactics] [data-action="match-nat-fixture:simulate"]');
      await act('match-nat-fixture:simulate');
      after=await read();
      assert.equal(after.backups,pending.backups+2);
    }
    assert.equal(after.active,before.club);
    assert.equal(after.captain,before.captain);
    assert(after.dates.some(r=>r[1]==='Q'||r[1]==='F'));
    await page.evaluate(async()=>{const {core}=await import('./kernel.js');await core.save();});
    await page.evaluate(()=>location.hash='start');
    await page.reload();
    await act('continue');
    await page.waitForSelector('[data-route=home]');
    assert.deepEqual(await read(),after);
    assert.deepEqual(errors,[]);
    console.log(engine, JSON.stringify({seed:4002,national:'DE',firstFixture:pending.date,results:after.dates,queue:after.queue}));
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
