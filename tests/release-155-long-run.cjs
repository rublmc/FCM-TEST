const fs=require('node:fs'),{chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
  try {
    const source=process.env.FCM_SOURCE || 'source';
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('console',m=>{if(m.text().startsWith('Season '))console.log(m.text());});
    await page.route('http://fcm.test/**',async route=>{
      const name=new URL(route.request().url()).pathname.slice(1);
      if(!name)return route.fulfill({contentType:'text/html',body:'<!doctype html><html><body></body></html>'});
      if(!/^[a-z_0-9]+[.]js$/i.test(name))return route.abort();
      return route.fulfill({contentType:'application/javascript',body:fs.readFileSync(source+'/'+name,'utf8')});
    });
    await page.goto('http://fcm.test/');
    const files=[...fs.readFileSync(source+'/index.html','utf8').matchAll(/<script src="([^"?]+[.]js)/g)].map(m=>m[1]);
    for(const f of files)await page.addScriptTag({url:'http://fcm.test/'+f});
    if(errors.length)throw Error(errors.join('\n'));
    const seasons=Number(process.env.FCM_SEASONS || 30);
    const output=process.env.FCM_SIM_OUTPUT || 'reports/finance-'+process.env.FCM_SEED+'.json';
    if (process.env.FCM_SIM_PROGRESS) {
      fs.writeFileSync(process.env.FCM_SIM_PROGRESS, '');
      await page.exposeFunction('saveSimulationCheckpoint', row => fs.appendFileSync(process.env.FCM_SIM_PROGRESS, JSON.stringify(row)+'\n'));
    }
    const names=process.env.FCM_WORLD === 'all' ? JSON.parse(fs.readFileSync(source+'/Data/packs.json','utf8')).packs.map(p=>p.file) : ['update_de_bl1_bl2_bl3.json'];
    if(process.env.FCM_MULTI_COUNTRY)names.push('update_fr_fr1_fr2.json','update_nl_nl1_nl2.json');
    const packs=names.map(name=>JSON.parse(fs.readFileSync(source+'/Data/'+name,'utf8')));
    
    const result=await page.evaluate(async ({packs,seed,seasons})=>{
      const check=(v,m)=>{if(!v)throw Error(m)};
      const db={clubs:{},leagues:{},players:[]};
      packs.forEach(pkg=>mergePackIntoDb(db,pkg));
      Math.random=seededRng(seed);
      Date.now=()=>1783296000000;
      Object.assign(GameState,{clubs:db.clubs,leagues:db.leagues,players:db.players,activeClubId:'__none__',schedule:{},prevStandings:{}});
      Object.assign(GameState.meta,{season:'2026/27',phase:'season',currentDate:'2026-07-01',tick:1});
      // Headless league simulation only: suppress inbox and transfer-news presentation.
      addInbox=()=>{};
      // The AI maintenance routine also contains a human-club section. Exclude one real
      // control club from AI youth intake only, rather than inventing a phantom club.
      const control=Object.keys(GameState.clubs)[0];
      ensureSalaryCalibration();computeRevenueCalibration();
      check(aiTransferLiquidity(1000000,4000000,3,-800000).reserve===600000,'Tier 3 reserve');
      check(aiTransferLiquidity(1000000,4000000,3,-800000).available===400000,'Available balance');
      check(aiTransferLiquidity(-500000,4000000,3,0).available===0,'Debt cannot fund fees');
      check(aiTransferLiquidity(1000000,4000000,1,100000).reserve===300000,'Tier 1 reserve');
      check(aiTransferLiquidity(1000000,4000000,3,0).available<aiTransferLiquidity(1000000,4000000,1,0).available,'Tier-aware reserve');
      const years=[],all={matches:0,goals:0,home:0,draw:0,away:0,transfers:0,fees:0},titles={};
      const clubs=()=>Object.values(GameState.clubs);
      const count=()=>Object.fromEntries(Object.keys(GameState.leagues).map(l=>[l,clubs().filter(c=>c.leagueId===l).length]));
      const sizes=count();
      const initial={budget:clubs().reduce((s,c)=>s+c.budget,0),players:GameState.players.length,rating:GameState.players.reduce((s,p)=>s+p.rating,0)/GameState.players.length};
      for(let y=0;y<seasons;y++){
        const start=2026+y,end=start+1;
        GameState.meta.season=start+'/'+String(end).slice(-2);
        GameState.meta.phase='preseason';GameState.meta.matchday=1;
        GameState.schedule={};
        const row={year:y+1,foreignTransfers:0,transfers:0,fees:0,goals:0,matches:0,promoted:0,relegated:0,anomalies:[]};
        const transfer=(month,window,year,weeks)=>{
          for(let w=0;w<weeks;w++){
            GameState.meta.currentDate=year+'-'+month+'-'+String(2+w*7).padStart(2,'0');
            GameState.meta.tick++;
            const before=clubs().reduce((s,c)=>s+c.budget,0);
            const moves=runAiTransferRound(window,0.08);
            const after=clubs().reduce((s,c)=>s+c.budget,0);
            check(Math.abs(after-before)<1,'Transfer fees not conserved');
            check(moves.every(m=>Number.isFinite(m.fee)&&m.fee>=0),'Invalid transfer fee');
            check(moves.every(m=>m.fee===0||Number.isFinite(m.liquidityCap)&&m.fee<=m.liquidityCap&&m.cashAfter>=m.reserve),'Paid transfer violated liquidity reserve');
            check(new Set(moves.map(m=>m.p.id)).size===moves.length,'Duplicate transfer in round');
            row.foreignTransfers+=moves.filter(m=>m.fromId!=='free'&&getInternationalClubCountry(m.fromId)!==getInternationalClubCountry(m.toId)).length;
            row.transfers+=moves.length;row.fees+=moves.reduce((s,m)=>s+m.fee,0);
          }
        };
        transfer('07','summer',start,4);transfer('08','summer',start,4);
        GameState.meta.phase='season';
        ensureAllSchedulesInitialized(true);
        const rounds=Math.max(...Object.values(GameState.schedule).map(s=>s.matchdays.length));
        for(let i=0;i<rounds;i++){
          GameState.meta.matchday=i+1;
          if(i===17)transfer('01','winter',end,4);
          const mds=Object.values(GameState.schedule).map(s=>s.matchdays[i]).filter(Boolean);
          GameState.meta.tick++;
          // Weekly recovery; calendar grouping is simplified, not a full daily agenda.
          recoverAiFitness('2026-08-01','2026-08-08');
          GameState.meta.currentDate=mds[0].date;
          withClubIndex(() => { for(const md of mds){
            const seen=new Set();
            for(const m of md.matches){
              check(!seen.has(m.homeId)&&!seen.has(m.awayId),'Duplicate club on matchday');seen.add(m.homeId);seen.add(m.awayId);
              simulateSingleMatch(m);
              const h=m.homeGoals,a=m.awayGoals;check(Number.isInteger(h)&&Number.isInteger(a)&&h>=0&&a>=0,'Invalid score');
              row.matches++;row.goals+=h+a;all[h>a?'home':h===a?'draw':'away']++;
            }
            md.played=true;
          } });
        }
        GameState.prevStandings={};
        for(const lid of Object.keys(GameState.leagues)){
          const t=computeLeagueStandings(lid);
          check(t.every(r=>r.played===2*(sizes[lid]-1)),'Incomplete league');
          check(t.reduce((s,r)=>s+r.gf-r.ga,0)===0,'Inconsistent table');
          GameState.prevStandings[lid]=t.map(r=>r.clubId);titles[lid]??={};
          titles[lid][t[0].name]=(titles[lid][t[0].name]||0)+1;
        }
        const beforeFinance=clubs().reduce((s,c)=>s+c.budget,0);
        row.finance=settleAiSeasonFinances();
        const afterFinance=clubs().reduce((s,c)=>s+c.budget,0);
        check(afterFinance-beforeFinance===row.finance.net+row.finance.bailoutAmount-row.finance.capReduction,'AI finance reconciliation failed');
        check(row.finance.investment>=0&&row.finance.solidarity>=0,'Invalid investment or support');
        check(clubs().every(c=>Array.isArray(c.aiFinanceHistory)&&c.aiFinanceHistory.length<=6&&c.aiFinanceHistory[0].season===GameState.meta.season&&c.aiFinanceHistory.every(h=>h.opening+h.net+h.adjustment===h.closing)),'AI finance history missing or not reconciled');
        check(clubs().every(c=>c.aiFinanceHistory[0].closing===c.budget),'AI finance closing balance mismatch');
        const plan=planPromotionRelegation();
        check(new Set(plan.moves.map(m=>m.cid)).size===plan.moves.length,'Conflicting promotion moves');
        check(plan.promoted.length===plan.relegated.length,'Unbalanced promotions');
        const countries=new Set(Object.values(GameState.leagues).map(l=>getLeagueCountry(l.id)));
        if(countries.size>1) {
          GameState.activeClubId=control;
          setupSeasonCompetitions();
          for(const comp of Object.values(GameState.cups.comps).filter(c=>c.type==='euro')){
            comp.rounds.forEach((round,index)=>{
              if(!round.drawn)return;
              round.matches.forEach(match=>simulateCupMatchSilently(comp,index,match));
              completeCupRoundIfDone(comp,index);
            });
          }
          GameState.activeClubId='__none__';
          check(reviewInternationalReputation(),'Missing international review');
          check(!reviewInternationalReputation(),'Repeated international review applied twice');
        }
        const events=reviewAiCoachSeason(plan,end+'/'+String(end+1).slice(-2));
        row.foreignCoaches=events.filter(e=>e.fromId&&getInternationalClubCountry(e.fromId)!==getInternationalClubCountry(e.clubId)).length;
        if(countries.size>1){
          const state=ensureInternationalLeagues();
          const histories=Object.values(state.leagues).flatMap(l=>l.history);
          check(histories.some(h=>h[0]===GameState.meta.season),'European matches failed to update reputation');
          check(histories.every(h=>Math.abs(h[2])<=3),'League reputation outside yearly bound');
          row.international={countries:countries.size,histories:histories.length,headlines:state.news.length};
        }
        const world=GameState.aiWorld,eligible=aiCareerClubList();
        check(world.lastReview===GameState.meta.season&&world.lastRepReview===GameState.meta.season,'World review missing');
        check(Object.keys(world.jobs).length===eligible.length&&new Set(Object.values(world.jobs)).size===eligible.length,'AI coach assignment mismatch');
        check(eligible.every(c=>getAiCareerCoach(c.id)&&getAiCoachStyle(c.id)===getAiCareerCoach(c.id).style),'AI coaching styles missing');
        check(eligible.every(c=>getClubReputation(c.id)>=15&&getClubReputation(c.id)<=95),'Reputation out of range');
        check(Object.values(world.coaches).every(p=>p.rep>=20&&p.rep<=95&&p.history.length<=8),'Invalid coach career');
        check(eligible.every(c=>world.reputation[c.id].history.length<=10),'Reputation history bound');
        row.world={dismissals:events.filter(e=>e.type==='dismissal').length,moves:events.filter(e=>e.type==='move').length,hires:events.filter(e=>e.type==='hire').length,coaches:Object.keys(world.coaches).length,active:Object.keys(world.jobs).length,rufMin:Math.min(...eligible.map(c=>getClubReputation(c.id))),rufMax:Math.max(...eligible.map(c=>getClubReputation(c.id)))};
        archiveSeasonStatistics(plan);
        const archived=ensureStatistics().seasons[GameState.meta.season];
        const saved=JSON.stringify(archived);
        archiveSeasonStatistics(plan);
        check(JSON.stringify(ensureStatistics().seasons[GameState.meta.season])===saved,'Double statistics archive');
        check(Object.entries(archived.leagues).every(([lid,l])=>l.rows.map(r=>r[0]).join()===GameState.prevStandings[lid].join()),'Historic league attribution');
        check(Object.values(archived.leagues).every(l=>l.rows.reduce((a,r)=>a+r[4]-r[5],0)===0),'Historic goals balance');
        row.archiveBytes=JSON.stringify(ensureStatistics()).length;
        commitPromotionRelegation(plan);row.promoted=plan.promoted.length;row.relegated=plan.relegated.length;
        check(JSON.stringify(count())===JSON.stringify(sizes),'League size changed');
        processBirthdays(start+'-07-01',end+'-07-01');
        for(const p of GameState.players){
          if(p.clubId!=='free'){
            const d=evaluatePlayerSeasonDevelopment(p,0,false);
            check(Number.isFinite(d.newRating)&&d.newRating>=1&&d.newRating<=10,'Invalid rating');
            p.rating=d.newRating;p.base=undefined;p.form=0;
            if((p.contractUntil||end+1)<=end){
              if(Math.random()<(p.age<=31?.7:.4)){p.contractUntil=end+1+Math.floor(Math.random()*3);p.salary=calculateAiRenewalSalary(p);}
              else movePlayerToClub(p,'free');
            }
          }
          Object.assign(p,{seasonApps:0,seasonMinutes:0,seasonGoals:0,seasonCleanSheets:0,winterDelta:0,gradeCount:0,gradeSum:0,fit:100,campDevBonus:0});
        }
        aiDevelopPlayers(1);
        GameState.activeClubId=control;
        maintainAiSquadsAtSeasonEnd(end);
        GameState.activeClubId='__none__';
        ensureSquadsPlayable();
        GameState.activeClubId=control;
        GameState.meta.currentDate=start+'-07-01';
        ensureYouthPool();
        if(y>0)nlzSeasonIntake();
        const academy=GameState.youthAcademy;
        const youthLeague=ensureYouthLeague();
        const beforeYouthCash=GameState.clubs[control].budget;
        advanceYouthLeague(end+'-06-30',start+'-07-01');
        check(youthLeague.played===14&&getYouthStandings(youthLeague).every(x=>x.played===14),'Youth league completed');
        check(academy.players.length>=16&&academy.players.length<=20,'Invalid youth roster size');
        check(academy.players.every(x=>x.age>=16&&x.age<=19&&Number.isFinite(x.rating)&&x.rating<=x.pot&&x.history.length<=3),'Invalid prospect');
        check(new Set(academy.players.map(x=>x.id)).size===academy.players.length,'Duplicate academy ID');
        check(academy.players.some(x=>x.minutes>0&&x.rating>x.startRating),'No prospect development');
        check(beforeYouthCash===GameState.clubs[control].budget,'Youth results changed club cash');
        row.youth={teams:youthLeague.teams.length,rounds:youthLeague.played,players:academy.players.length,
          minutes:academy.players.reduce((sum,p)=>sum+p.minutes,0),retained:academy.players.filter(p=>p.history.length).length};
        GameState.activeClubId='__none__';
        const ps=GameState.players;
        check(new Set(ps.map(p=>p.id)).size===ps.length,'Duplicate player ID');
        check(ps.every(p=>p.clubId==='free'||GameState.clubs[p.clubId]),'Orphaned player');
        check(ps.every(p=>Number.isFinite(p.salary)&&p.salary>=0&&Number.isFinite(p.rating)),'Invalid player data');
        row.players=ps.length;row.avgAge=ps.reduce((s,p)=>s+p.age,0)/ps.length;row.rating=ps.reduce((s,p)=>s+p.rating,0)/ps.length;
        row.clubRating=ps.filter(p=>p.clubId!=='free').reduce((s,p)=>s+p.rating,0)/ps.filter(p=>p.clubId!=='free').length;
        row.salary=ps.filter(p=>p.clubId!=='free').reduce((s,p)=>s+p.salary,0);
        row.finance.total=clubs().reduce((s,c)=>s+c.budget,0);
        row.finance.inDebt=clubs().filter(c=>c.budget<0).length;
        row.finance.atCap=clubs().filter(c=>c.budget>=400000000).length;
        row.finance.severeDebt=clubs().filter(c=>c.budget<({1:-8000000,2:-2000000,3:-600000}[GameState.leagues[c.leagueId].tier]||-600000)).length;
        row.finance.minBudget=Math.min(...clubs().map(c=>c.budget));
        row.finance.maxBudget=Math.max(...clubs().map(c=>c.budget));
        row.finance.byTier=Object.fromEntries([1,2,3].map(t=>{const cs=clubs().filter(c=>GameState.leagues[c.leagueId].tier===t);return [t,{clubs:cs.length,debt:cs.filter(c=>c.budget<0).length,budget:cs.reduce((s,c)=>s+c.budget,0),min:Math.min(...cs.map(c=>c.budget))}];}));
        check(clubs().every(c=>Number.isFinite(c.budget)),'Invalid budget');
        for(const c of clubs()){
          const sq=ps.filter(p=>p.clubId===c.id);
          if(sq.length<16||sq.length>30||!sq.some(p=>p.pos==='TW'))row.anomalies.push({club:c.name,size:sq.length,keepers:sq.filter(p=>p.pos==='TW').length});
        }
        row.free=ps.filter(p=>p.clubId==='free').length;
        row.avgSquad=(ps.length-row.free)/clubs().length;
        check(Object.keys(ensureStatistics().seasons).length===y+1,'Missing historical seasons');
        if ([10,20,30].includes(y+1)) {
          for (const lid of Object.keys(GameState.leagues)) {
            const totals=getAllTimeLeagueTable(lid);
            const expected=Object.values(ensureStatistics().seasons).flatMap(s=>s.leagues[lid]?.rows || []);
            check(totals.reduce((sum,r)=>sum+r.points,0)===expected.reduce((sum,r)=>sum+r[6],0),'All-time archive points mismatch');
          }
        }
        row.avgTransferFee=row.transfers?row.fees/row.transfers:0;
        row.avgSalary=row.salary/Math.max(1,ps.length-row.free);
        row.budgetRatio=row.finance.total/Math.max(1,initial.budget);
        console.log('Season '+row.year+' complete');
        all.matches+=row.matches;all.goals+=row.goals;all.transfers+=row.transfers;all.fees+=row.fees;
        years.push(row);
        if (typeof saveSimulationCheckpoint === 'function') await saveSimulationCheckpoint(row);
      }
      return {version:GAME_VERSION,scope:'Actual engine fixtures with scheduled league and (multi-country) European cup matches, weekly transfer and fitness, birthdays and squad maintenance with simplified contract/reset orchestration, one control club excluded from AI youth maintenance, no live ticker, domestic cups or persistence',packs:packs.length,leagues:Object.keys(GameState.leagues).length,clubs:clubs().length,seed,control,initial,all,titles,years};
    },{packs,seed:Number(process.env.FCM_SEED),seasons});
    fs.writeFileSync(output,JSON.stringify(result,null,2));
    console.log(JSON.stringify({version:result.version,seed:result.seed,leagues:result.leagues,all:result.all}));
    if(errors.length)throw Error(errors.join('\n'));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
