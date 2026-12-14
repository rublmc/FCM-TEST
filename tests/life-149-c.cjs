const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch();
  const report={source:'d2fc09ff02cee0892245975db578aec9c8084e73',scope:'v1.49 board commitments and club-specific fan reactions',seasons:[]};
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
      const c=ensureChronicle(),oldMeet=c.boardMeetings,oldTick=GameState.meta.tick,oldPhase=GameState.meta.phase,oldBudget=club.budget;
      const oldBoard=JSON.parse(JSON.stringify(GameState.board)),oldInbox=JSON.parse(JSON.stringify(GameState.inbox));
      const oldExpectation=GameState.career?.expectation;
      GameState.meta.phase='season';ensureAllSchedulesInitialized();ensureBoardPress();
      const schedule=GameState.schedule[club.leagueId],snapshots=schedule.matchdays.flatMap(md=>md.matches.filter(m=>m.homeId===uid||m.awayId===uid)).map(m=>({m,h:m.homeGoals,a:m.awayGoals}));
      const youth=getClubPlayers().find(p=>(p.age||25)<=21),oldMinutes=youth?.seasonMinutes;
      try{
        c.boardMeetings={active:null,history:[],lastTick:null};GameState.meta.tick=100;GameState.board.mood=60;
        const identity=getClubIdentityProfile();
        check(identity.rank>=1&&identity.rank<=identity.size,'Valid club expectation');
        check(getIdentityFanReaction(-5,{fanSensitivity:1.12})<getIdentityFanReaction(-5,{fanSensitivity:.9}),'Ambitious fans stricter');
        check(getIdentityFanReaction(5,{fanSensitivity:1},true)>5,'Derby reaction');
        check(!startBoardMeeting('invalid'),'Invalid choice rejected');
        check(startBoardMeeting('finance'),'Finance meeting starts');
        const floor=getBoardMeetingState().active.target;
        check(!startBoardMeeting('sport'),'Cannot stack meetings');
        GameState.meta.tick=103;check(reviewBoardMeeting()===null,'Not reviewed early');
        GameState.meta.tick=104;club.budget=floor;
        const finance=reviewBoardMeeting();
        check(finance.success&&GameState.board.mood===63,'Finance fulfilled');
        check(reviewBoardMeeting()===null,'No repeat reward');
        check(!startBoardMeeting('sport'),'Meeting cooldown');
        GameState.meta.tick=108;check(startBoardMeeting('sport'),'Sport meeting starts');
        const active=getBoardMeetingState().active;
        const fresh=snapshots.filter(x=>!Number.isInteger(x.h)||!Number.isInteger(x.a)).slice(0,3);
        check(fresh.length===3,'Three available fixtures');
        for(const x of fresh){const h=x.m.homeId===uid;x.m.homeGoals=h?2:0;x.m.awayGoals=h?0:2;}
        GameState.meta.tick=112;
        const sport=reviewBoardMeeting();
        check(sport.success&&sport.value===9&&GameState.board.mood===66,'Actual league results scored');
        GameState.meta.tick=116;check(startBoardMeeting('sport'),'Another sport commitment');
        GameState.meta.tick=120;check(reviewBoardMeeting()===null,'Wait for new fixtures');
        GameState.meta.tick=124;const expired=reviewBoardMeeting();
        check(expired.success===null&&GameState.board.mood===66,'No penalty when insufficient games');
        GameState.meta.tick=125;
        if(youth){
          check(startBoardMeeting('youth'),'Youth meeting');
          youth.seasonMinutes=(youth.seasonMinutes||0)+180;GameState.meta.tick=129;
          check(reviewBoardMeeting().success,'Youth minutes measured');
        }
        GameState.meta.tick=140;check(startBoardMeeting('finance'),'Another finance commitment');
        club.budget=getBoardMeetingState().active.target-1;GameState.meta.tick=144;
        const priorMood=GameState.board.mood;
        check(reviewBoardMeeting().success===false&&GameState.board.mood===priorMood-3,'Missed target penalty');
        return {identity,finance,sport,expired,history:getBoardMeetingState().history.length};
      }finally{
        c.boardMeetings=oldMeet;GameState.meta.tick=oldTick;GameState.meta.phase=oldPhase;club.budget=oldBudget;GameState.board=oldBoard;GameState.inbox=oldInbox;
        if(GameState.career)GameState.career.expectation=oldExpectation;
        for(const x of snapshots){x.m.homeGoals=x.h;x.m.awayGoals=x.a;}
        if(youth)youth.seasonMinutes=oldMinutes;
      }
    });
    report.result=result;console.log(JSON.stringify(result));
    await page.evaluate(()=>{GameState.meta.phase='season';switchToView('trainer');});
    await page.locator('[data-trtab="world"]').click();
    assert.match(await page.locator('#main-viewport').innerText(),/PRÄSIDIUM & VEREINSIDENTITÄT/);
    await page.locator('[data-board-meeting="finance"]').click();
    assert.ok(await page.evaluate(()=>getBoardMeetingState().active?.choice==='finance'));
    assert.equal(await page.locator('[data-board-meeting]').count(),0);
    assert.ok(await page.evaluate(()=>saveGameNow()));
    await page.reload();await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:90000});
    assert.ok(await page.evaluate(()=>getBoardMeetingState().active?.choice==='finance'));
    assert.deepEqual(errors,[]);
    report.passed=true;
  }finally{fs.mkdirSync('report',{recursive:true});fs.writeFileSync('report/life-149-c.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
