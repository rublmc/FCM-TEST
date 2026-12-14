const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch();
  const report={source:'d2fc09ff02cee0892245975db578aec9c8084e73',scope:'v1.49 club life personal conversations',seasons:[]};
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
      const players=getClubPlayers().filter(p=>!p.pendingMove).slice(0,4);
      check(players.length===4,'Fixtures');
      const c=ensureChronicle(),oldHistory=c.playerTalks,oldTick=GameState.meta.tick;
      const snapshots=players.map(p=>({p,motivation:p.motivation,motF:p.motF,playEma:p.playEma,wantsOut:p.wantsOut,trait:p.trait}));
      try{
        c.playerTalks=[];GameState.meta.tick=100;
        const p=players[0];p.motivation=50;p.motF=50;p.wantsOut=true;
        const before=currentMotivationFloat(p);
        check(!resolvePlayerTalk(p.id,'bogus').ok,'Invalid action');
        check(getPlayerTalkHistory().length===0,'Invalid choice does not consume quota');
        const res=resolvePlayerTalk(p.id,'listen');
        check(res.ok&&res.delta===3&&currentMotivationFloat(p)===before+3,'Contextual support');
        check(p.wantsOut,'No fabricated removal of transfer wish');
        check(!resolvePlayerTalk(p.id,'listen').ok,'Player cooldown');
        check(resolvePlayerTalk(players[1].id,'role').ok,'Role conversation');
        check(resolvePlayerTalk(players[2].id,'praise').ok,'Praise conversation');
        check(!resolvePlayerTalk(players[3].id,'listen').ok,'Club conversation limit');
        GameState.meta.tick=104;
        check(playerTalkStatus(p).ok,'Cooldown expires');
        p.motivation=100;p.motF=100;
        const max=resolvePlayerTalk(p.id,'listen');
        check(max.ok&&max.delta===0&&p.motivation===100,'Motivation upper bound');
        check(!resolvePlayerTalk('missing','listen').ok,'No unknown player');
        return {id:players[0].id,supportDelta:res.delta,cooldown:PLAYER_TALK_COOLDOWN,limit:PLAYER_TALK_LIMIT,history:getPlayerTalkHistory().length};
      }finally{
        c.playerTalks=oldHistory;GameState.meta.tick=oldTick;
        for(const x of snapshots)Object.assign(x.p,{motivation:x.motivation,motF:x.motF,playEma:x.playEma,wantsOut:x.wantsOut,trait:x.trait});
      }
    });
    report.result=result;console.log(JSON.stringify(result));
    await page.evaluate(()=>{UI.squadSubTab='roster';switchToView('squad');});
    await page.locator('.roster-row[data-pid="'+result.id+'"]').click();
    await page.locator('.btn-player-talk[data-choice="listen"]').click();
    assert.equal(await page.locator('.btn-player-talk').count(),0);
    assert.ok(await page.evaluate(id=>getPlayerTalkHistory().some(x=>x.pid===id),result.id));
    assert.ok(await page.evaluate(()=>saveGameNow()));
    await page.reload();await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:90000});
    assert.ok(await page.evaluate(id=>getPlayerTalkHistory().some(x=>x.pid===id)&&!playerTalkStatus(getClubPlayers().find(p=>p.id===id)).ok,result.id));
    assert.deepEqual(errors,[]);
    report.passed=true;
  }finally{fs.mkdirSync('report',{recursive:true});fs.writeFileSync('report/life-149-a.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
