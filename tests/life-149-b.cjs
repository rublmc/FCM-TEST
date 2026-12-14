const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch();
  const report={source:'d2fc09ff02cee0892245975db578aec9c8084e73',scope:'v1.49 club life hierarchy and climate',seasons:[]};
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
      const squad=getClubPlayers(),old=squad.map(p=>({p,motivation:p.motivation,motF:p.motF,wantsOut:p.wantsOut,unhappyWeeks:p.unhappyWeeks,pendingMove:p.pendingMove}));
      ensureCaptain();
      try{
        for(const p of squad){p.motivation=78;p.motF=78;p.wantsOut=false;p.unhappyWeeks=0;p.pendingMove=false;}
        const d=getDressingRoomClimate(squad);
        check(d.hierarchy.length===squad.length,'Hierarchy covers squad');
        check(d.leaders.length===Math.min(3,squad.length),'Three leaders max');
        check(new Set(d.hierarchy.map(x=>x.p.id)).size===squad.length,'Unique roles');
        const cap=getCaptain(),vice=getViceCaptain();
        if(cap)check(d.hierarchy.find(x=>x.p.id===cap.id)?.role==='captain','Current captain preserved');
        if(vice)check(d.hierarchy.find(x=>x.p.id===vice.id)?.role==='vice','Current vice preserved');
        const leader=d.leaders[0].p,member=d.hierarchy.find(x=>x.influence===1).p;
        const normal=d.score;
        leader.motivation=40;leader.motF=40;leader.wantsOut=true;
        const leaderUnrest=getDressingRoomClimate(squad);
        leader.motivation=78;leader.motF=78;leader.wantsOut=false;
        member.motivation=40;member.motF=40;member.wantsOut=true;
        const memberUnrest=getDressingRoomClimate(squad);
        check(leaderUnrest.score<memberUnrest.score&&memberUnrest.score<normal,'Leader unrest has greater impact');
        check(leaderUnrest.unrest.some(x=>x.p.id===leader.id),'Unrest detected');
        for(const p of squad){p.motivation=30;p.motF=30;p.unhappyWeeks=4;}
        const poor=getDressingRoomClimate(squad);
        check(getDressingRoomTargetFactor(poor)===-3,'Negative effect bounded');
        const role=getSquadRoleInfo(squad);
        const low=getMotivationTarget(leader,role,poor);
        for(const p of squad){p.motivation=100;p.motF=100;p.wantsOut=false;p.unhappyWeeks=0;}
        const good=getDressingRoomClimate(squad);
        check(getDressingRoomTargetFactor(good)===2,'Positive effect bounded');
        const high=getMotivationTarget(leader,role,good);
        check(low.factors.find(f=>f.k==='climate').d===-3&&high.factors.find(f=>f.k==='climate').d===2,'Actual motivation integration');
        check(getDressingRoomClimate([]).score===78,'Empty squad default');
        return {leaders:d.leaders.map(x=>x.p.id),normal,leaderUnrest:leaderUnrest.score,memberUnrest:memberUnrest.score,poor:poor.score,good:good.score,delta:[-3,2]};
      }finally{for(const x of old)Object.assign(x.p,{motivation:x.motivation,motF:x.motF,wantsOut:x.wantsOut,unhappyWeeks:x.unhappyWeeks,pendingMove:x.pendingMove});}
    });
    report.result=result;console.log(JSON.stringify(result));
    await page.evaluate(()=>switchToView('trainer'));
    await page.locator('[data-trtab="world"]').click();
    assert.match(await page.locator('#main-viewport').innerText(),/KABINENHIERARCHIE/);
    assert.match(await page.locator('#main-viewport').innerText(),/SPORTPRESSE/);
    await page.evaluate(()=>{UI.squadSubTab='roster';switchToView('squad');});
    await page.locator('.roster-row').first().click();
    assert.match(await page.locator('.player-card').innerText(),/Kabinenklima|Angespannte Kabine/);
    assert.deepEqual(errors,[]);
    report.passed=true;
  }finally{fs.mkdirSync('report',{recursive:true});fs.writeFileSync('report/life-149-b.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
