const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  const report={source:'d2fc09ff02cee0892245975db578aec9c8084e73',scope:'v1.49 personality and rival budget checks',seasons:[]};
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
    assert.equal(await page.evaluate(()=>GAME_VERSION),'1.50.0');
    const result=await page.evaluate(()=>{
      const check=(v,m)=>{if(!v)throw Error(m)};
      const uid=GameState.activeClubId;
      const clubs=Object.values(GameState.clubs).filter(c=>c.id!==uid&&c.leagueId===GameState.clubs[uid].leagueId);
      const seller=clubs[0],target=getClubPlayers(seller.id).find(p=>p.pos!=='TW'&&!p.loanFrom);
      const buyer=clubs.find(c=>c.id!==seller.id&&getClubPlayers(c.id).length<MAX_SQUAD_SIZE&&aiPositionAllows(getClubPlayers(c.id),target,getClubTop11Strength(c.id)));
      check(buyer,'Eligible rival fixture');
      const oldBudget=buyer.budget,oldTrait=target.trait,oldAge=target.age,oldRandom=Math.random;
      try{
        const asking=1000000,offer={clubId:buyer.id,name:buyer.name,fee:1000000,salary:100000,years:3};
        buyer.budget=1000000;
        const reserve=getAiTransferLiquidity(buyer).reserve;
        const expected=Math.floor(Math.min(900000,Math.max(0,1000000-reserve))/25000)*25000;
        check(aiRivalFeeCap(buyer,asking)===expected,'Fee cap protects the operating reserve');
        check(!isEligibleTransferRival(target,offer,asking),'Unaffordable bid excluded');
        buyer.budget=10000000;
        check(isEligibleTransferRival(target,offer,asking),'Valid bid');
        check(getEligibleTransferRivals(target,[offer,{...offer,fee:-1},{...offer,clubId:uid},{...offer,fee:1800000}],asking).length===1,'Only valid bids remain');
        Math.random=()=>0.99;escalateRivals([offer],asking,1);
        check(offer.fee<=aiRivalFeeCap(buyer,asking),'Escalation cap');
        buyer.budget=10000;
        check(!isEligibleTransferRival(target,offer,asking),'Withdrawn affordability');
        buyer.budget=10000000;
        target.age=25;
        const ctx={asking,sellerId:seller.id,marketSalary:100000};
        const weights={};
        for(const trait of ['diva','loyal','pro','leader','normal']){
          target.trait=trait;
          const priority=getTransferPriority(target);
          check(Math.abs(priority.salary+priority.prestige+priority.playtime-1)<1e-10,'Normalized preference');
          const a=computeBidTotal({...offer,fee:1000000,salary:100000},target,ctx);
          const b=computeBidTotal({...offer,fee:1000000,salary:120000},target,ctx);
          check(Number.isFinite(a.total)&&b.total>a.total,'Salary response');
          weights[trait]={priority:priority.key,delta:b.total-a.total};
          check(explainBid(b,a).includes('das bessere Gehalt'),'Correct explanation');
        }
        check(weights.diva.delta>weights.pro.delta,'Salary-driven player reacts more');
        target.trait='normal';target.age=19;
        check(getTransferPriority(target).key==='playtime','Young player prioritizes minutes');
        Math.random=seededRng(149021);
        let count=0;
        for(let i=0;i<80;i++){
          const rivals=rollTransferRivals(target,calculateTransferFee(target));
          check(new Set(rivals.map(r=>r.clubId)).size===rivals.length,'No duplicate rivals');
          check(rivals.every(r=>isEligibleTransferRival(target,r,calculateTransferFee(target))),'All generated rivals eligible');
          count+=rivals.length;
        }
        return {weights,generatedRivals:count,feeCapVerified:true};
      }finally{buyer.budget=oldBudget;target.trait=oldTrait;target.age=oldAge;Math.random=oldRandom;}
    });
    report.result=result;console.log(JSON.stringify(result));
    assert.deepEqual(errors,[]);
    report.passed=true;
  }finally{fs.mkdirSync('report',{recursive:true});fs.writeFileSync('report/transfer-149-b.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
