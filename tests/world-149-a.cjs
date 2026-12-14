const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch();
  const report={source:'d2fc09ff02cee0892245975db578aec9c8084e73',scope:'v1.49 AI trainer performance and persistence',seasons:[]};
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
    const result=await page.evaluate(()=>{
      const check=(v,m)=>{if(!v)throw Error(m)};
      const uid=GameState.activeClubId,w=ensureAiCoachWorld();
      const clubs=aiCareerClubList().filter(c=>c.id!==uid);
      check(Object.keys(w.jobs).length===clubs.length,'Every AI club has one coach');
      check(new Set(Object.values(w.jobs)).size===clubs.length,'No duplicate coach assignment');
      check(!w.jobs[uid],'User does not have AI coach');
      check(clubs.every(c=>getAiCareerCoach(c.id)&&getAiCoachStyle(c.id)===getAiCareerCoach(c.id).style),'Actual tactics use persistent coach style');
      const old=JSON.parse(JSON.stringify(w)),oldStandings=GameState.prevStandings,oldInbox=JSON.parse(JSON.stringify(GameState.inbox));
      try{
        const league=GameState.clubs[uid].leagueId;
        const cs=clubs.filter(c=>c.leagueId===league).sort((a,b)=>getClubTop11Strength(b.id)-getClubTop11Strength(a.id));
        const strong=cs[0],weak=cs[cs.length-1];
        const fired=getAiCareerCoach(strong.id),successful=getAiCareerCoach(weak.id);
        const style=successful.style,oldRep=successful.rep;
        const order=[weak.id,...cs.slice(1,-1).map(c=>c.id),uid,strong.id];
        GameState.prevStandings={[league]:order};w.expect[strong.id]={rank:1,size:order.length};w.expect[weak.id]={rank:order.length,size:order.length};
        const events=reviewAiCoachSeason({promoted:[],relegated:[strong.id]},'2027/28');
        check(events.some(e=>e.type==='dismissal'&&e.coachId===fired.id),'Poor performance dismissal');
        check(events.some(e=>e.type==='move'&&e.coachId===successful.id&&e.clubId===strong.id),'Successful coach recruited');
        check(getAiCareerCoach(strong.id).id===successful.id&&getAiCoachStyle(strong.id)===style,'Style moves with coach');
        check(successful.rep>=oldRep&&successful.history.length===1,'Persistent performance history');
        check(!fired.clubId,'Dismissed coach available later');
        check(Object.keys(w.jobs).length===clubs.length&&new Set(Object.values(w.jobs)).size===clubs.length,'Vacancies filled uniquely');
        check(reviewAiCoachSeason({},'2027/28').length===0,'No duplicate season review');
        return {clubs:clubs.length,events,style,rep:successful.rep};
      }finally{GameState.aiWorld=old;GameState.prevStandings=oldStandings;GameState.inbox=oldInbox;aiStrCache.clear();aiFormationPick.clear();}
    });
    report.result=result;console.log(JSON.stringify(result));
    await page.evaluate(()=>switchToView('trainer'));
    await page.locator('[data-trtab="world"]').click();
    assert.match(await page.locator('#main-viewport').innerText(),/KI-TRAINERKARRIEREN/);
    const jobs=await page.evaluate(()=>JSON.stringify(GameState.aiWorld.jobs));
    assert.ok(await page.evaluate(()=>saveGameNow()));
    await page.reload();await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:90000});
    assert.equal(await page.evaluate(()=>JSON.stringify(GameState.aiWorld.jobs)),jobs);
    assert.deepEqual(errors,[]);
    report.passed=true;
  }finally{fs.mkdirSync('report',{recursive:true});fs.writeFileSync('report/world-149-a.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
