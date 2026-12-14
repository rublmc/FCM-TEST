const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch();
  const report={source:'d2fc09ff02cee0892245975db578aec9c8084e73',scope:'v1.49 reputation progression and transfer effects',seasons:[]};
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
    assert.equal(await page.evaluate(()=>GAME_VERSION),'1.49.0');
    const result=await page.evaluate(()=>{
      const check=(v,m)=>{if(!v)throw Error(m)};
      const w=ensureAiCoachWorld(),uid=GameState.activeClubId;
      const clubs=aiCareerClubList(),old=JSON.parse(JSON.stringify(w)),oldStandings=GameState.prevStandings,oldCups=GameState.cups;
      try{
        check(clubs.every(c=>Number.isFinite(w.reputation[c.id]?.value)),'Reputation initialized');
        check(clubReputationInitial(1,8)>clubReputationInitial(3,5),'Initial reputation differentiates');
        const own=GameState.clubs[uid],other=clubs.find(c=>c.id!==uid&&c.leagueId===own.leagueId);
        const order=[uid,...Object.values(GameState.clubs).filter(c=>c.id!==uid&&c.id!==other.id&&c.leagueId===own.leagueId).map(c=>c.id),other.id];
        GameState.prevStandings={[own.leagueId]:order};
        w.expect[uid]={rank:order.length,size:order.length};w.expect[other.id]={rank:1,size:order.length};
        const before=getClubReputation(uid),otherBefore=getClubReputation(other.id);
        GameState.cups=null;
        reviewClubReputations(w,{promoted:[],relegated:[other.id],champions:[]});
        check(getClubReputation(uid)>before,'Successful club improves');
        check(getClubReputation(other.id)<otherBefore,'Poor season loses prestige');
        const updated=getClubReputation(uid);
        reviewClubReputations(w,{});
        check(getClubReputation(uid)===updated,'No duplicate season update');
        const target=GameState.players.find(p=>p.clubId!==uid&&p.clubId===other.id);
        const bid={clubId:uid,fee:1000000,salary:100000,years:3,isUser:true},ctx={asking:1000000,marketSalary:100000,sellerId:other.id};
        w.reputation[uid].value=25;const low=computeBidTotal(bid,target,ctx);
        w.reputation[uid].value=90;const high=computeBidTotal(bid,target,ctx);
        check(high.total>low.total&&high.total-low.total<.1,'Bounded reputation influence on actual bid');
        check(clubReputationSeasonDelta(1,18,18,1,true,false,true,3)<=9,'Positive annual limit');
        check(clubReputationSeasonDelta(18,18,1,1,false,true,false)>=-9,'Negative annual limit');
        return {clubs:clubs.length,before,after:updated,otherBefore,otherAfter:getClubReputation(other.id),bidGain:high.total-low.total};
      }finally{GameState.aiWorld=old;GameState.prevStandings=oldStandings;GameState.cups=oldCups;}
    });
    report.result=result;console.log(JSON.stringify(result));
    await page.evaluate(()=>switchToView('trainer'));
    await page.locator('[data-trtab="world"]').click();
    assert.match(await page.locator('#main-viewport').innerText(),/VEREINSREPUTATION/);
    const rep=await page.evaluate(()=>JSON.stringify(GameState.aiWorld.reputation));
    assert.ok(await page.evaluate(()=>saveGameNow()));
    await page.reload();await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:90000});
    assert.equal(await page.evaluate(()=>JSON.stringify(GameState.aiWorld.reputation)),rep);
    assert.deepEqual(errors,[]);
    report.passed=true;
  }finally{fs.mkdirSync('report',{recursive:true});fs.writeFileSync('report/world-149-b.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
