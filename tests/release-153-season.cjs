const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  const report={source:'486d88eda77694af9204e54bf9d63c68a7229e6f',scope:'v1.53.0 German league accelerated real season-close integration, not full daily user play',seasons:[]};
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
      if(!process.env.FCM_ALL_COUNTRIES) manifest.packs=manifest.packs.filter(p=>p.file==='update_de_bl1_bl2_bl3.json');
      await route.fulfill({response,json:manifest});
    });
    await page.goto('http://127.0.0.1:8765/start.html');
    await page.locator('#btn-new-game').waitFor({timeout:90000});
    await page.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:90000});
    assert.ok(await page.evaluate(()=>Object.keys(GameState.leagues).length>0));
    await page.locator('#btn-new-game').click();
    await page.locator('#input-manager-name').fill('Regression 148');
    await page.locator('#btn-step1-next').click();
    await page.locator('#btn-world-next').click();
    await page.locator('.country-select-btn[data-country="DE"]').click();
    await page.locator('.club-pick-btn[data-club="fcb"]').click();
    await page.waitForURL('**/index.html',{timeout:90000});
    await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:90000});
    assert.equal(await page.evaluate(()=>GAME_VERSION),'1.53.0');
    await page.evaluate(()=>switchToView('trainer'));
    await page.locator('[data-trtab="market"]').click();
    await page.locator('[data-trtab="world"]').click();
    assert.match(await page.locator('#main-viewport').innerText(),/SPORTPRESSE/);
    const fullWorld=Boolean(process.env.FCM_ALL_COUNTRIES);
    for(let i=0;i<(fullWorld ? 1 : 2);i++){
      const row=await page.evaluate(async ()=>{
        const stamp=performance.now();
        const season=GameState.meta.season;
        const club=GameState.activeClubId;
        const clubsBefore=Object.keys(GameState.clubs).sort().join(',');
        const sizes=()=>Object.fromEntries(Object.keys(GameState.leagues).map(l=>[l,Object.values(GameState.clubs).filter(c=>c.leagueId===l).length]));
        const expectedRows=Object.values(sizes()).reduce((a,b)=>a+b,0);
        const beforeSizes=JSON.stringify(sizes());
        // Fast-forward league matchdays using the actual match engine; skip the daily agenda
        // and manual live ticker. Finish through the actual production season-end routine.
        GameState.meta.phase='season';
        ensureCareerSeasonExpectation();
        const beforeBytes=serializeGameState().length;
        flushRemainingLeagueMatchdays();
        const matches=GameState.schedule[GameState.clubs[club].leagueId].matchdays.flatMap(md=>md.matches).filter(m=>m.homeId===club||m.awayId===club);
        for(const m of matches){
          const home=m.homeId===club, gf=home?m.homeGoals:m.awayGoals, ga=home?m.awayGoals:m.homeGoals;
          recordCareerMatch(gf,ga,gf>ga,gf===ga);
        }
        GameState.meta.matchday=getLeagueTotalMatchdays(getUserLeagueId())+1;
        const prospects=GameState.youthAcademy.players.filter(y=>y.age<19).map(y=>y.id);
        finishSeasonAndAdvance();
        const academy=GameState.youthAcademy;
        const youthOk=academy.players.length>=16&&academy.players.length<=20&&
          prospects.every(id=>academy.players.some(y=>y.id===id&&y.history.at(-1)?.season===season));
        const archive=ensureStatistics().seasons[season];
        const stats={leagues:Object.keys(archive?.leagues||{}).length,
          rows:Object.values(archive?.leagues||{}).reduce((a,l)=>a+l.rows.length,0),
          balanced:Object.values(archive?.leagues||{}).every(l=>l.rows.reduce((a,r)=>a+r[4]-r[5],0)===0),
          count:Object.keys(ensureStatistics().seasons).length, bytes:JSON.stringify(ensureStatistics()).length,
          expectedRows,beforeBytes,afterBytes:serializeGameState().length,elapsedMs:Math.round(performance.now()-stamp)};
        const international=ensureInternationalLeagues();
        const intl={leagueCount:Object.keys(international.leagues).length,
          updated:Object.values(international.leagues).filter(l=>l.history.some(h=>h[0]===season)).length,
          bounded:Object.values(international.leagues).every(l=>l.history.every(h=>Math.abs(h[2])<=3)),
          news:international.news.length};
        const out={season,youthOk,stats,intl,next:GameState.meta.season,club,phase:GameState.meta.phase,history:getCurrentStation().seasons.length,
          clubsUnchanged:Object.keys(GameState.clubs).sort().join(',')===clubsBefore,leagueSizesUnchanged:JSON.stringify(sizes())===beforeSizes,
          uniquePlayers:new Set(GameState.players.map(p=>p.id)).size===GameState.players.length,
          validPlayers:GameState.players.every(p=>Number.isFinite(p.rating)&&p.rating>=1&&p.rating<=10&&Number.isFinite(p.salary)&&p.salary>=0&&(p.clubId==='free'||GameState.clubs[p.clubId])),
          finance:auditFinanceLedger(),cupsSeason:GameState.cups?.season,
          aiWorldValid:GameState.aiWorld.lastReview===season&&GameState.aiWorld.season===GameState.meta.season&&
            aiCareerClubList().filter(c=>c.id!==club).every(c=>getAiCareerCoach(c.id))&&
            new Set(Object.values(GameState.aiWorld.jobs)).size===Object.keys(GameState.aiWorld.jobs).length&&!GameState.aiWorld.jobs[club],
          aiCoachEvents:GameState.aiWorld.news.filter(e=>e.season===season).length,
          saved:await saveGameNow()};
        return out;
      });
      report.seasons.push(row);
      console.log(JSON.stringify(row));
      assert.notEqual(row.next,row.season,'Season advance failed');
      assert.equal(row.phase,'preseason');
      assert.ok(row.history>=1&&row.clubsUnchanged&&row.leagueSizesUnchanged&&row.uniquePlayers&&row.validPlayers&&row.youthOk);
      assert.equal(row.finance.diff,0);
      assert.deepEqual([row.intl.leagueCount,row.intl.bounded],[fullWorld ? 37 : 3,true]);
      assert.ok(row.intl.updated>0&&row.intl.news>0);
      assert.deepEqual([row.stats.leagues,row.stats.rows,row.stats.balanced,row.stats.count],[fullWorld ? 37 : 3,row.stats.expectedRows,true,i+1]);
      assert.ok(row.aiWorldValid,'AI career state valid after actual season change');
      assert.equal(row.cupsSeason,row.next);
      assert.ok(row.saved);
      const reloading=Date.now();
      await page.reload();
      await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:90000});
      row.reloadMs=Date.now()-reloading;
      assert.equal(await page.evaluate(()=>GameState.meta.season),row.next);
      assert.equal(await page.evaluate(()=>Object.keys(ensureStatistics().seasons).length),i+1);
      assert.equal(await page.evaluate(()=>GameState.activeClubId),row.club);
      const trophy=page.locator('#btn-trophy-close');
      for(let n=0;n<12&&await trophy.isVisible();n++) await trophy.click();
      const aggregates=await page.evaluate(season=>Object.entries(ensureStatistics().seasons[season].leagues).every(([id,l])=>{
        const filtered=getAllTimeLeagueTable(id,season,season);
        return filtered.length===l.rows.length && filtered.reduce((a,r)=>a+r.points,0)===l.rows.reduce((a,r)=>a+r[6],0);
      }),row.season);
      assert.ok(aggregates,'All-time interval matches the archived rows and points');
      await page.evaluate(()=>switchToView('statistics'));
      await page.getByRole('button',{name:'Saisonarchiv'}).click();
      await page.getByRole('heading',{name:'Torschützen'}).waitFor();
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
      if(fullWorld){
        const cross=await page.evaluate(async()=>{
          // A successful career fixture to exercise a real cross-border contract and domestic cup change.
          const st=getCurrentStation();
          st.games=72;st.w=54;st.d=12;st.l=6;
          st.seasons=[{season:'2025/26',rank:1,size:18},{season:'2026/27',rank:2,size:18}];
          GameState.career.titles.push({type:'cl',name:'Champions League',season:'2025/26'});
          GameState.pendingCelebrations=[];
          const before=GameState.activeClubId;
          const cupIdentity=()=>JSON.stringify(Object.values(GameState.cups.comps).filter(c=>c.type==='euro')
              .map(c=>[c.id,c.teams,c.rounds.map(r=>r.matches)]));
          const european=cupIdentity();
          const offer=getCareerContractOffers().find(o=>o.foreign);
          if(!offer)return {ok:false,profile:careerProfile(GameState.career),block:careerSwitchBlockReason()};
          const switched=await acceptCareerOffer(offer.clubId);
          const country=getInternationalClubCountry(GameState.activeClubId);
          const domestic=GameState.cups.comps.national;
          return {...switched,country,before,target:offer.clubId,europePreserved:european===cupIdentity(),
            domesticValid:domestic.teams.includes(offer.clubId)&&domestic.teams.every(id=>getInternationalClubCountry(id)===country),
            balance:auditFinanceLedger().diff,assignments:Object.keys(GameState.aiWorld.jobs).every(id=>Boolean(getAiCareerCoach(id)))};
        });
        assert.ok(cross.ok,JSON.stringify(cross));
        assert.ok(cross.country!=='DE'&&cross.europePreserved&&cross.domesticValid&&cross.assignments);
        assert.equal(cross.balance,0);
        report.foreignSwitch=cross;
        await page.reload();
        await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:90000});
        assert.equal(await page.evaluate(()=>GameState.activeClubId),cross.target);
      }
      if(i===0&&!fullWorld){
        const result=await page.evaluate(async()=>{
          // Mark trophy overlays as acknowledged, as a user would before accepting a new contract.
          GameState.pendingCelebrations=[];
          const overlay=document.getElementById('trophy-overlay');if(overlay)overlay.remove();
          const block=careerSwitchBlockReason();
          const offers=getCareerContractOffers();
          if(block||!offers.length)return {ok:false,block,offers:offers.length};
          const target=offers[0].clubId,previous=GameState.activeClubId;
          const cupIdentity=()=>JSON.stringify(Object.values(GameState.cups.comps).map(c=>({id:c.id,teams:c.teams,rounds:c.rounds.map(r=>r.matches)})));
          const cups=cupIdentity(),titles=JSON.stringify(GameState.career.titles);
          const switched=await acceptCareerOffer(target);
          return {...switched,target,previous,active:GameState.activeClubId,cupsPreserved:cupIdentity()===cups,titlesPreserved:JSON.stringify(GameState.career.titles)===titles,stations:GameState.career.stations.length,finance:auditFinanceLedger(),repeatBlock:careerSwitchBlockReason(),aiWorldValid:!GameState.aiWorld.jobs[GameState.activeClubId]&&Boolean(getAiCareerCoach(previous))&&new Set(Object.values(GameState.aiWorld.jobs)).size===Object.keys(GameState.aiWorld.jobs).length};
        });
        report.switch=result;console.log(JSON.stringify(result));
        assert.ok(result.ok,JSON.stringify(result));assert.equal(result.active,result.target);
        assert.ok(result.cupsPreserved&&result.titlesPreserved&&result.stations>=2&&result.repeatBlock);
        assert.equal(result.finance.diff,0);
        assert.ok(result.aiWorldValid,'AI coach state after user career switch');
        await page.reload();
        await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:90000});
        assert.equal(await page.evaluate(()=>GameState.activeClubId),result.target);
      }
    }
    assert.deepEqual(errors,[]);
    report.passed=true;
  } finally{
    fs.mkdirSync('report',{recursive:true});
    fs.writeFileSync(process.env.FCM_ALL_COUNTRIES ? 'report/international-world.json' : 'report/season-integration.json',JSON.stringify(report,null,2));
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
