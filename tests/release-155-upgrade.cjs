const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
(async()=>{
  const previousVersion=process.env.FCM_BASELINE_VERSION || '1.54.0';
  let root=path.resolve(process.env.FCM_BASELINE_PATH || 'baseline');
  const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
  const server=http.createServer((req,res)=>{
    const u=new URL(req.url,'http://127.0.0.1');
    const f=path.resolve(root,'.'+decodeURIComponent(u.pathname==='/'?'/start.html':u.pathname));
    if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
    fs.readFile(f,(err,data)=>{if(err){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);});
  });
  await new Promise(resolve=>server.listen(8766,'127.0.0.1',resolve));
  let browser;
  try{
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    const page=await browser.newPage({...devices['iPhone 13'],locale:'de-DE',serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('dialog',d=>{console.log('Dialog:',d.message());return d.dismiss();});
    await page.goto('http://127.0.0.1:8766/start.html');
    await page.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:120000});
    const packs=await page.evaluate(()=>({sync:packSync.result,leagues:Object.keys(GameState.leagues).length}));
    assert.equal(packs.sync.loaded,20);assert.equal(packs.sync.missing.length,0);assert.equal(packs.leagues,37);
    await page.locator('#btn-new-game').click();
    await page.locator('#input-manager-name').fill('Upgrade 149');
    await page.locator('#btn-step1-next').click();
    await page.locator('#btn-world-next').click();
    await page.locator('.country-select-btn[data-country="DE"]').click();
    await page.locator('.club-pick-btn[data-club="fcb"]').click();
    await page.waitForURL('**/index.html',{timeout:120000});
    await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:120000});
    assert.equal(await page.evaluate(()=>GAME_VERSION),previousVersion);
    const snapshot=()=>page.evaluate(()=>({club:GameState.activeClubId,season:GameState.meta.season,manager:GameState.meta.managerName,players:GameState.players.length,budget:GameState.clubs[GameState.activeClubId].budget,history:GameState.career.stations.length}));
    assert.ok(await page.evaluate(()=>saveGameNow()));
    const before=await snapshot();
    const previousYouth=await page.evaluate(()=>GameState.youthAcademy.players.map(y=>y.id));
    root=path.resolve('source');
    await page.reload();
    await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:120000});
    assert.equal(await page.evaluate(()=>GAME_VERSION),'1.55.0');
    assert.equal(await page.evaluate(()=>ASSET_VERSION),'58.0');
    assert.deepEqual(await snapshot(),before);
    for(const view of ['menu','office','finance','calendar','training','squad','tactics','contracts','sponsors','stadium','league','cups','trainer','intl','chronicle','admin']){
      await page.evaluate(v=>switchToView(v),view);
      const cards=await page.evaluate(()=>[...document.querySelectorAll('#main-viewport :is(.menu-tile,.bmh-box,.kpi-card,.dash-card,.sponsor-card,.calendar-week-card,.career-station,.player-card)')].filter(el=>el.getClientRects().length).map(el=>getComputedStyle(el).borderTopLeftRadius));
      assert.ok(cards.every(r=>r==='5px'),'Shipped CSS missing: '+view);
    }
    await page.evaluate(()=>switchToView('finance'));
    await page.getByText('Finanzplanung über drei Spielzeiten').waitFor();
    await page.locator('#main-viewport details summary').first().click();
    assert.ok(await page.locator('#main-viewport details').first().evaluate(el=>el.open));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth + 1));
    const finance = await page.evaluate(()=>{
      const club=GameState.clubs[GameState.activeClubId];
      const ledger=JSON.stringify(GameState.finance);
      const budget=club.budget;
      const price=club.stadium.ticketPrice;
      club.stadium.ticketPrice=getIdealTicketPrice(club);
      const fair=calculateStadiumForecast(club);
      club.stadium.ticketPrice=70;
      const expensive=calculateStadiumForecast(club);
      club.stadium.ticketPrice=price;
      const beforeSponsors=GameState.sponsors;
      const year=getCurrentSeasonEndYear();
      GameState.sponsors={...beforeSponsors,naming:{perMatch:50000,winBonus:10000,untilYear:year,
        renewal:{perMatch:80000,winBonus:0,untilYear:year+1}}};
      const current=getSponsorMatchIncome(true,1,year)-getSponsorMatchIncome(false,1,year);
      const extended=getSponsorMatchIncome(true,0,year+1)-getSponsorMatchIncome(false,0,year+1);
      const plan=buildClubFinancePlan();
      const contractLast=getSponsorDealForSeason('naming',year+2);
      GameState.sponsors=beforeSponsors;
      const soldMissing=completePlayerSale(getClubPlayers()[0],'missing-test-buyer',50000);
      return {budget,unchanged:club.budget===budget&&JSON.stringify(GameState.finance)===ledger,
        soldMissing,current,extended,contractLast,plan,fair,expensive,capacity:club.stadium.capacity};
    });
    assert.ok(finance.unchanged);
    assert.equal(finance.soldMissing,false);
    assert.equal(finance.contractLast,null);
    assert.ok(finance.current>=60000&&finance.extended>=80000);
    assert.ok(finance.fair.totalVisitors<=finance.capacity&&finance.expensive.totalVisitors<finance.fair.totalVisitors);
    assert.equal(finance.plan.length,2);
    for(const rows of finance.plan){
      assert.equal(rows.length,3);
      let cash=finance.budget;
      for(const row of rows){
        cash+=row.net;
        assert.ok(Number.isFinite(row.cash));
        assert.equal(row.cash,cash);
      }
    }
    assert.ok(finance.plan[1].at(-1).cash<=finance.plan[0].at(-1).cash);
    await page.evaluate(()=>switchToView('trainer'));
    await page.locator('[data-trtab="market"]').click();
    await page.locator('[data-trtab="world"]').click();
    assert.match(await page.locator('#main-viewport').innerText(),/SPORTPRESSE/);
    assert.equal(await page.evaluate(()=>auditFinanceLedger().diff),0);
    assert.ok(await page.evaluate(()=>saveGameNow()));
    await page.reload();
    await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:120000});
    assert.deepEqual(await snapshot(),before);
    const feature=await page.evaluate(()=>({
      factors:matchMentalityFactors('all_out',true),
      scenes:ACTION_LIB.length,
      hint:chooseLiveContextHint({remaining:15,lead:-1,mentality:'ultra_def',opponentMood:0,subsLeft:2,stamina:80,benchReady:true,pressing:'medium'}).key
    }));
    assert.deepEqual(feature,{factors:{home:1.30,away:1.47},scenes:59,hint:'chase'});
    const world=await page.evaluate(()=>{
      const w=ensureAiCoachWorld(),clubs=aiCareerClubList(),ai=clubs.filter(c=>c.id!==GameState.activeClubId);
      return {clubs:clubs.length,jobs:Object.keys(w.jobs).length,expectedJobs:ai.length,countries:new Set(clubs.map(c=>getLeagueCountry(c.leagueId))).size,
        unique:new Set(Object.values(w.jobs)).size===ai.length,allRep:clubs.every(c=>Number.isFinite(w.reputation[c.id]?.value)),allCoaches:ai.every(c=>getAiCareerCoach(c.id)),noUser:!w.jobs[GameState.activeClubId]};
    });
    assert.ok(world.countries>1&&world.jobs===world.expectedJobs&&world.unique&&world.allRep&&world.allCoaches&&world.noUser);
    await page.evaluate(()=>{UI.squadSubTab='youth';switchToView('squad');});
    await page.getByText('U19-Nachwuchsliga', {exact:false}).first().waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth + 1));
    const beforeScout=await page.evaluate(()=>({count:GameState.youthAcademy.players.length,budget:GameState.clubs[GameState.activeClubId].budget}));
    await page.locator('#btn-scout-youth').click();
    await page.waitForFunction(count=>GameState.youthAcademy.players.length===count+2,beforeScout.count);
    assert.equal(await page.evaluate(()=>GameState.clubs[GameState.activeClubId].budget),beforeScout.budget-250000);
    assert.equal(await page.evaluate(()=>auditFinanceLedger().diff),0);
    await page.locator('.btn-promote-youth').first().click();
    await page.locator('#youth-plan').selectOption('firstTeam');
    const chosen=await page.locator('#youth-plan').getAttribute('data-yid');
    const youth=await page.evaluate(({previousYouth,chosen})=>{
      const academy=GameState.youthAcademy, club=GameState.clubs[GameState.activeClubId];
      const check=(test,msg)=>{if(!test)throw Error(msg)};
      check(previousYouth.every(id=>academy.players.some(y=>y.id===id)),'Legacy prospects preserved');
      check(academy.players.length>=16&&academy.players.length<=20,'Initial roster size');
      check(academy.players.filter(y=>y.pos==='TW').length>=2,'Two goalkeepers');
      const start=academy.players.map(y=>y.rating);
      const fullCash=club.budget;
      const league=ensureYouthLeague();
      check(league.teams.length===8&&league.matchdays.length===14,'Double round robin');
      advanceYouthLeague(league.matchdays[3].date);
      const snapshot=JSON.stringify(academy);
      advanceYouthLeague(league.matchdays[3].date);
      check(snapshot===JSON.stringify(academy),'Round replay is idempotent');
      check(getYouthStandings(league).every(row=>row.played===4),'Standings apply results once');
      check(academy.players.some((y,i)=>y.minutes>0&&y.rating>start[i]),'Match-driven growth');
      const prospect=academy.players.find(y=>y.id===chosen);
      check(prospect.plan==='firstTeam','Development plan saved');
      const invalid=promoteYouthTalent(prospect.id,3,-10);
      check(!invalid&&club.budget===fullCash,'Invalid promotion leaves cash unchanged');
      const pro=promoteYouthTalent(prospect.id,3,prospect.salary);
      check(pro&&pro.id==='pro_'+prospect.id&&pro.academyHistory[0].minutes===prospect.minutes,'Promotion keeps identity and history');
      check(!promoteYouthTalent(prospect.id)&&club.budget===fullCash-prospect.fee,'Promotion debits once');
      check(auditFinanceLedger().diff===0,'Promotion reconciles with the ledger');
      check(new Set(GameState.players.map(p=>p.id)).size===GameState.players.length,'Unique player IDs');
      return {played:league.played, teamSize:academy.players.length, proId:pro.id, fee:prospect.fee,
        minutes:prospect.minutes, age:pro.age, legacyPlayers:previousYouth.length};
    },{previousYouth,chosen});
    assert.ok(await page.evaluate(async()=>saveGameNow()));
    await page.reload();
    await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:120000});
    assert.equal(await page.evaluate(()=>GameState.youthAcademy.league.played),youth.played);
    assert.equal(await page.evaluate(()=>GameState.youthAcademy.players.length),youth.teamSize);
    assert.ok(await page.evaluate(id=>GameState.players.find(p=>p.id===id)?.academyHistory.length,youth.proId));
    assert.deepEqual(errors,[]);
    const desktop=await browser.newPage({viewport:{width:1280,height:800},serviceWorkers:'block'});
    await desktop.goto('http://127.0.0.1:8766/start.html');
    await desktop.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:120000});
    assert.equal(await desktop.evaluate(()=>GAME_VERSION),'1.55.0');
    await desktop.close();
    await page.evaluate(()=>switchToView('statistics'));
    await page.getByRole('heading',{name:'STATISTIKZENTRUM'}).waitFor();
    assert.match(await page.locator('#main-viewport').innerText(),/keine Daten gespeichert/i);
    await page.getByRole('button',{name:'Spielervergleich'}).click();
    const [own, unknown]=await page.evaluate(()=>{
      const own=getClubPlayers()[0];
      const unknown=GameState.players.find(p=>!p.virtual&&p.clubId!=='free'&&getScoutLevel(p)===0);
      return [own.id,unknown];
    });
    await page.locator('[data-stat-field="p0"]').selectOption(own);
    await page.locator('[name="query"]').fill(unknown.name);
    await page.getByRole('button',{name:'Suchen',exact:true}).click();
    await page.locator('[data-stat-field="p1"]').selectOption(unknown.id);
    assert.equal(await page.locator('.statistics-players article').count(),2);
    assert.match(await page.locator('.statistics-players article').nth(1).innerText(),/Genaues Scouting erforderlich/);
    const scope=await page.evaluate(({own,unknown})=>{
      const a=getStatisticsComparison(GameState.players.find(p=>p.id===own));
      const b=getStatisticsComparison(GameState.players.find(p=>p.id===unknown.id));
      return {exact:Number.isFinite(a.rating),hidden:b.rating===null&&b.potential===null&&b.wage===null&&b.value===null&&!b.history.length,
        overflow:document.documentElement.scrollWidth>window.innerWidth+1,history:Object.keys(ensureStatistics().seasons).length};
    },{own,unknown});
    assert.deepEqual(scope,{exact:true,hidden:true,overflow:false,history:0});
    await page.getByRole('button',{name:'International',exact:true}).click();
    await page.getByRole('heading',{name:'Länder- und Ligareputation'}).waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
    const international=await page.evaluate(()=>{
      const system=ensureInternationalLeagues();
      const p=getClubPlayers()[0];
      const budget=GameState.clubs[GameState.activeClubId].budget;
      const clubGames=getCurrentStation().games;
      const t=GameState.intl;
      const context={effects:false,resultId:'test-fixture',date:'2026-07-02'};
      const fixture={hg:2,ag:1,scorers:[],appsH:[],appsA:[]};
      const recorded=()=>t.worldResults?.nations.DE?.g || 0;
      const initial=recorded();
      recordNationalTeamResult('DE','FR',context,fixture);
      recordNationalTeamResult('DE','FR',context,fixture);
      const roster=autoNatSquad('DE',23,0);
      return {leagues:Object.keys(system.leagues).length,countries:Object.keys(system.countries).length,
        historical:Object.values(system.leagues).filter(l=>l.history.length).length,increment:recorded()-initial,
        roster:roster.length,unique:new Set(roster).size,keepers:roster.filter(id=>natPlayerById(id).pos==='TW').length,
        reconciled:auditFinanceLedger().diff===0,budgetUnchanged:budget===GameState.clubs[GameState.activeClubId].budget,
        clubGamesUnchanged:clubGames===getCurrentStation().games};
    });
    assert.deepEqual(international,{leagues:37,countries:20,historical:0,increment:1,roster:23,unique:23,keepers:3,
        reconciled:true,budgetUnchanged:true,clubGamesUnchanged:true});
    assert.ok(await page.evaluate(()=>saveGameNow()));
    await page.reload();
    await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:120000});
    assert.ok(await page.evaluate(()=>GameState.intl.worldResults.nations.DE.g>0&&Object.keys(GameState.internationalWorld.leagues).length===37));
    const national=await page.evaluate(()=>{
      const coach=getCurrentStation(), initialRep=intlReputation();
      coach.games=140;coach.w=108;coach.d=22;coach.l=10;
      coach.seasons=[{rank:1,size:18},{rank:1,size:18},{rank:2,size:18},{rank:1,size:18},{rank:1,size:18}];
      GameState.career.titles.push({type:'cl'},{type:'cl'},{type:'wm'},{type:'el'});
      const t=GameState.intl;
      t.offers=[];
      t.vac=['FR'];
      const oldRandom=Math.random;
      try{
        Math.random=()=>.01;
        intlHandleVacancies(true);
        const accepted=intlAcceptOffer('FR');
        if(!accepted)return {accepted,initialRep,finalRep:intlReputation(),requirement:natReq('FR')};
        const clubGames=coach.games;
        const budget=GameState.clubs[GameState.activeClubId].budget;
        Math.random=seededRng(153751);
        const squads={FR:autoNatSquad('FR',23,0),DE:autoNatSquad('DE',23,0)};
        natPlayMatch('FR','DE',{squads,effects:'stats',resultId:'test-national-friendly',date:'2027-07-14'});
        t.tour={year:2028,comp:'EM',short:'EM 2028',name:'Europameisterschaft',hosts:[],teams:['FR','DE'],
          squads,stage:0,stages:['f'],ko:{f:[['FR','DE']]},res:{},elim:{},scorers:{}};
        natPlayTourStage(true);
        const entry=t.history.find(x=>x.year===2028&&x.comp==='EM');
        const entries=t.history.length;
        natFinalizeTournament(true);
        const station=GameState.career.national.at(-1);
        return {accepted,initialRep,finalRep:intlReputation(),games:station.g,correctTally:station.g===station.w+station.d+station.l,
          archive:Boolean(entry?.winner&&entry?.runnerUp),won:entry?.winner,stable:t.history.length===entries,
          news:ensureInternationalWorld().news.some(row=>row.key==='national-title:EM:2028'),
          clubPreserved:coach.games===clubGames&&GameState.clubs[GameState.activeClubId].budget===budget};
      }finally{Math.random=oldRandom;}
    });
    assert.ok(national.accepted&&national.finalRep>national.initialRep,JSON.stringify(national));
    assert.deepEqual([national.games,national.correctTally,national.archive,national.stable,national.news,national.clubPreserved],
        [2,true,true,true,true,true]);
    console.log(JSON.stringify({world,finance,youth,scope}));
    fs.mkdirSync('report',{recursive:true});
    fs.writeFileSync(process.env.FCM_UPGRADE_REPORT || 'report/upgrade.json',JSON.stringify({passed:true,previousVersion,packs,before,finance,world,youth,scope,international,national},null,2));
    console.log(`20 packs, 37 leagues: v${previousVersion} save migrated to v1.55.0 and reloaded successfully`);
  }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(err=>{console.error(err);process.exitCode=1;});
