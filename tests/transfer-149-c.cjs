const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch();
  const report={source:'d2fc09ff02cee0892245975db578aec9c8084e73',scope:'v1.49 scouting shortlist, squad fit and negotiation outlook',seasons:[]};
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
      const uid=GameState.activeClubId,club=GameState.clubs[uid];
      const p=GameState.players.find(x=>x.clubId!==uid&&x.clubId!=='free'&&GameState.clubs[x.clubId]&&!x.virtual&&!x.pendingMove&&!x.loanFrom&&x.pos==='ST');
      check(p,'Eligible player');
      const oldScouting=GameState.scouting,oldTrait=p.trait,oldList=p.aiListed,oldRng=Math.random;
      try{
        GameState.scouting={known:{},jobs:[],reports:{},results:[]};
        check(getScoutShortlist().length===0,'Old save default');
        check(toggleScoutShortlist(p.id)&&getScoutShortlist().includes(p.id),'Add shortlist');
        check(toggleScoutShortlist(p.id)&&!getScoutShortlist().includes(p.id),'Remove shortlist');
        check(!toggleScoutShortlist('missing'),'Reject absent ID');
        check(!toggleScoutShortlist(getClubPlayers()[0].id),'Reject own player');
        for(const x of GameState.players.filter(x=>x.clubId!==uid&&!x.virtual).slice(0,30))check(toggleScoutShortlist(x.id),'Fill shortlist');
        check(getScoutShortlist().length===30,'Bound list');
        const other=GameState.players.find(x=>x.clubId!==uid&&!x.virtual&&!getScoutShortlist().includes(x.id));
        check(!toggleScoutShortlist(other.id),'Reject overflow');
        const s=ensureScouting();s.shortlists[uid]=[p.id,p.id,'missing',getClubPlayers()[0].id];
        check(JSON.stringify(getScoutShortlist())===JSON.stringify([p.id]),'Sanitize duplicates and retired/own IDs');
        const poor=[{id:'one',pos:'ST',rating:3}],strong=Array.from({length:6},(_,i)=>({id:'s'+i,pos:'ST',rating:9.9}));
        check(scoutSquadFit(p,poor)>scoutSquadFit(p,strong),'Squad need prioritized');
        p.trait='loyal';p.aiListed=false;
        const loyal=getTransferOutlook(p);
        p.aiListed=true;const listed=getTransferOutlook(p);
        check(loyal.loyalty>listed.loyalty&&loyal.adjustment>=listed.adjustment,'Club loyalty affects demands');
        p.trait='normal';
        check(Math.abs(getTransferOutlook(p).adjustment)<=0.13,'Bounded negotiation adjustment');
        setScoutLevel(p.id,2);const report=buildScoutReport(p);
        check(report.lines.some(l=>l.includes('Wechselpriorität'))&&report.lines.some(l=>l.includes('Budget:')),'Scout report includes new details');
        ensureScouting().reports[p.id]=report;
        Math.random=seededRng(149031);
        const ids=runScoutSearch({crit:{pos:'ST',maxAge:26,maxFee:0,region:'ALL'}});
        check(ids.length>0&&ids.length<=5,'Search result count');
        check(ids.every(id=>{const x=GameState.players.find(p=>p.id===id);return x.pos==='ST'&&x.age<=26&&x.clubId!==uid;}),'Filters preserved');
        return {id:p.id,report:report.lines,searchCount:ids.length,shortlistCapacity:30,loyalty:loyal.loyalty};
      }finally{GameState.scouting=oldScouting;p.trait=oldTrait;p.aiListed=oldList;Math.random=oldRng;}
    });
    report.result=result;console.log(JSON.stringify(result));
    // Open actual scouting UI and use the real controls, then verify save persistence.
    await page.evaluate(id=>{UI.squadSubTab='scout';switchToView('squad');UI.viewedPlayerId=id;renderSquadAndMarketView(document.getElementById('main-viewport'));},result.id);
    const add=page.locator('.btn-scout-shortlist').filter({hasText:'AUF MERKLISTE'});
    await add.click({timeout:10000});
    assert.ok(await page.evaluate(id=>getScoutShortlist().includes(id),result.id));
    await page.waitForFunction(()=>getScoutShortlist().length>0);
    assert.ok(await page.evaluate(()=>saveGameNow()));
    await page.reload();await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:90000});
    assert.ok(await page.evaluate(id=>getScoutShortlist().includes(id),result.id));
    await page.evaluate(()=>{UI.squadSubTab='scout';switchToView('squad');});
    await page.locator('.scout-short-open').first().click();
    assert.ok(await page.locator('.scout-block').isVisible());
    await page.locator('.btn-scout-shortlist').filter({hasText:'VON MERKLISTE ENTFERNEN'}).click();
    assert.ok(await page.evaluate(id=>!getScoutShortlist().includes(id),result.id));
    assert.deepEqual(errors,[]);
    report.passed=true;
  }finally{fs.mkdirSync('report',{recursive:true});fs.writeFileSync('report/transfer-149-c.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
