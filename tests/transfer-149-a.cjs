const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch();
  const report={source:'d2fc09ff02cee0892245975db578aec9c8084e73',scope:'v1.49 transfer shortlist and rival signing safety',seasons:[]};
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
      const base={youthMode:false,maxFee:10000000,fee:2000000,sameCountry:false};
      const items=Array.from({length:60},(_,i)=>({id:'s'+i,rating:6,age:25}));
      items.push({id:'best',rating:7.8,age:24});
      const ranked=arr=>rankAiTransferCandidates(arr.map(p=>({p,score:aiTransferCandidateScore(p,base)})));
      const a=ranked(items),b=ranked([...items].reverse());
      check(a[0].p.id==='best','Best candidate beyond first 40 must be found');
      check(a.map(x=>x.p.id).join()===b.map(x=>x.p.id).join(),'Order independent shortlist');
      check(aiTransferCandidateScore({id:'y',rating:6.5,pot:8.5,age:19},{...base,youthMode:true})>aiTransferCandidateScore({id:'o',rating:7,pot:7,age:26},{...base,youthMode:true}),'Youth potential');
      check(aiTransferCandidateScore({rating:7,age:25},base)>aiTransferCandidateScore({rating:7,age:25},{...base,fee:9000000}),'Affordability');
      const uid=GameState.activeClubId;
      const clubs=Object.values(GameState.clubs).filter(c=>c.id!==uid&&c.leagueId===GameState.clubs[uid].leagueId);
      const seller=clubs.find(c=>getClubPlayers(c.id).some(p=>p.pos!=='TW'&&!p.loanFrom));
      const buyer=clubs.find(c=>c.id!==seller.id&&getClubPlayers(c.id).length<MAX_SQUAD_SIZE);
      check(seller&&buyer,'Suitable fixtures');
      const p=getClubPlayers(seller.id).find(p=>p.pos!=='TW'&&!p.loanFrom);
      const offer={clubId:buyer.id,fee:100000,salary:100000,years:3};
      const before={buyer:buyer.budget,seller:seller.budget,club:p.clubId};
      check(!executeAiDeal(p,{...offer,fee:-1},seller.id),'Reject negative fee');
      check(!executeAiDeal(p,{...offer,salary:NaN},seller.id),'Reject invalid salary');
      check(!executeAiDeal(p,offer,buyer.id),'Reject stale ownership');
      check(!executeAiDeal(p,{...offer,clubId:seller.id},seller.id),'Reject same club');
      check(!executeAiDeal(p,{...offer,clubId:uid},seller.id),'Reject user bypass');
      check(before.buyer===buyer.budget&&before.seller===seller.budget&&before.club===p.clubId,'Invalid deals do not mutate balances or ownership');
      buyer.budget=Math.max(1000000,buyer.budget);
      const total=buyer.budget+seller.budget;
      check(executeAiDeal(p,offer,seller.id),'Valid rival deal');
      check(p.clubId===buyer.id&&buyer.budget+seller.budget===total,'Fee conserved and ownership updated');
      return {shortlist:a.map(x=>x.p.id),validDeal:p.id,feeConserved:true,rejectedInvalidDeals:5};
    });
    report.result=result;console.log(JSON.stringify(result));
    assert.deepEqual(errors,[]);
    report.passed=true;
  }finally{fs.mkdirSync('report',{recursive:true});fs.writeFileSync('report/transfer-149-a.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
