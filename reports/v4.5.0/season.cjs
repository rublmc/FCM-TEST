const {chromium,webkit}=require('playwright');
// Run the existing full season simulation with authorized local data.
const engine=process.argv[3]||'chromium';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const base=process.env.BASE||'http://127.0.0.1:4181/';
const root=path.resolve(process.env.FCM_CANDIDATE||'candidates/v4.2.3');
const seasons=Number(process.env.FCM_SEASONS||3);
const seed=Number(process.env.FCM_SEED||4300);
const strategy=process.env.FCM_STRATEGY||'passive';
const restartEachSeason=process.env.FCM_MATRIX_RESTART_EACH_SEASON==='1';
const seedInitialNational=process.env.FCM_MATRIX_SEED_INITIAL_NATIONAL==='1';
const sportsAudit=process.env.FCM_SPORTS_AUDIT==='1';
if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff||!Number.isSafeInteger(seasons)||seasons<1||
   !['passive','sustainable','balanced','ambitious'].includes(strategy))throw Error('Ungültige Testparameter');
const profiles=[['DE','bl1','fcb'],['EN','en1','rich'],['DE','bl1','middle'],['DE','bl1','small'],
  ['DE','bl2','middle'],['DE','de3','middle'],['NO','no1','middle'],['BR','br1','middle']];
const profile=profiles[Number(process.argv[2]||1)-1];
if(!profile||!process.env.FCM_DATABASE)throw Error('Profil 1–8 und FCM_DATABASE erforderlich.');
const packageBytes=fs.readFileSync(process.env.FCM_DATABASE);
const kernel=fs.readFileSync(root+'/kernel.js','utf8');
const hash=value=>createHash('sha256').update(value).digest('hex');
const sportsStart=process.env.FCM_SPORTS_START_CHECKPOINT?
  JSON.parse(fs.readFileSync(process.env.FCM_SPORTS_START_CHECKPOINT,'utf8')):null;
if(sportsStart){
  assert(sportsAudit && restartEachSeason);
  assert.deepEqual(sportsStart.identity.profile,profile);
  assert.equal(sportsStart.identity.database,hash(packageBytes));
  assert.equal(sportsStart.identity.seed,seed);
  assert.equal(sportsStart.resume.completed,3);
  assert.equal(typeof sportsStart.resume.save,'string');
}
const identity={engine,profile,seed,strategy,kernel:hash(kernel),database:hash(packageBytes),
  ...(seedInitialNational?{initialNationalSeed:seed}:{}),...(sportsAudit?{sportsAudit:2}:{}),
  ...(sportsStart?{sportsStart:hash(sportsStart.resume.save)}:{})};
const randomNationalStart='t.offerSeed ?? crypto.getRandomValues(new Uint32Array(1))[0]';
if(seedInitialNational)assert(kernel.includes(randomNationalStart),'Start der Nationaltrainerfolge nicht gefunden');
const testKernel=seedInitialNational?kernel.replace(randomNationalStart,'t.offerSeed ?? '+seed):kernel;
function saveLocalResult(file,data){
  if(!file)return;
  const temp=file+'.tmp';
  fs.writeFileSync(temp,JSON.stringify(data),{mode:0o600});
  fs.renameSync(temp,file);
}
function assertComplete(saved){
  assert.deepEqual(saved.identity,identity);
  assert.equal(Array.isArray(saved.restartBoundaries),restartEachSeason);
  assert(saved.end);
  assert.equal(saved.seasons.length,seasons);
  assert.equal(saved.finance.length,seasons);
  assert.deepEqual(saved.exceptions,[]);
}
if (process.argv.includes('--reuse')) {
  try {
    assertComplete(JSON.parse(fs.readFileSync(process.env.FCM_SEASON_RESULT,'utf8')));
    process.exit(0);
  } catch (_) {
    process.exit(1);
  }
}
const checkpointFile=process.env.FCM_MATRIX_CHECKPOINT;
if(restartEachSeason)assert(checkpointFile,'Saisonneustart erfordert einen lokalen Prüfstand');
const checkpoint=checkpointFile&&fs.existsSync(checkpointFile)?JSON.parse(fs.readFileSync(checkpointFile,'utf8')):null;
if(checkpoint){
  assert.deepEqual(checkpoint.identity,identity,'Prüfstand gehört zu einem anderen Paar');
  assert.equal(checkpoint.result.seasons.length,checkpoint.resume.completed);
  assert(checkpoint.resume.completed<=seasons,'Prüfstand liegt jenseits des Testziels');
  assert.equal(checkpoint.result.exceptions.length,0);
  if(checkpoint.resume.completed===seasons){
    assertComplete(checkpoint.result);
    saveLocalResult(process.env.FCM_SEASON_RESULT,checkpoint.result);
    process.exit(0);
  }
  assert(restartEachSeason,'Teilprüfstand eines durchgehenden Laufs: Für einen vergleichbaren Lauf ohne Browserneustart den unvollständigen Prüfstand separat aufbewahren und die Variante frisch starten.');
}
const result=checkpoint?.result??{engine,profile,seed,strategy,identity,checkpoints:[],matches:[],clubActions:[],seasons:[],exceptions:[],finance:[]};
if(restartEachSeason)result.restartBoundaries??=[];
else assert(!result.restartBoundaries,'Prüfstand erfordert dieselben Browserneustarts wie der bisherige Test');
let resume=checkpoint?{...checkpoint.resume,opening:checkpoint.resume.opening??checkpoint.result.reload}:
  sportsStart?{save:sportsStart.resume.save,rng:sportsStart.resume.rng,completed:0}:null;
// An earlier terminal snapshot is obsolete when extending that run.
delete result.end;
const runner=`
let qaFinance=[];
let qa_deals=0, qa_loans=0, qa_renewals=0, qa_injuries=0, missingAge=0, qaSport, qaSportError;
function qaSportSnapshot(finalTables,plan) {
    const table = Object.fromEntries(Object.entries(finalTables).map(([leagueId,rows])=>[leagueId,
      rows.map(row=>[row.clubId,row.points,row.gf,row.ga])]));
    let home=0,nil=0,big=0,matches=0, goals=0, draws=0, rankedDecisions=0, outsiderWins=0;
    const expected=GameState.aiWorld?.expect||{};
    for (const [leagueId,schedule] of Object.entries(GameState.schedule)) {
      const gap=Math.ceil((table[leagueId]?.length||0)/3);
      for (const day of schedule.matchdays||[]) for (const match of day.matches||[]) {
        const {homeId,awayId,homeGoals,awayGoals}=match;
        if (!Number.isFinite(homeGoals)||!Number.isFinite(awayGoals)) continue;
        home+=+(homeGoals>awayGoals);nil+=+(homeGoals+awayGoals===0);big+=+(Math.abs(homeGoals-awayGoals)>=4);matches++; goals+=homeGoals+awayGoals;
        if (homeGoals===awayGoals) {draws++;continue;}
        const homeRank=expected[homeId]?.rank, awayRank=expected[awayId]?.rank;
        if (!Number.isInteger(homeRank)||!Number.isInteger(awayRank)||Math.abs(homeRank-awayRank)<gap) continue;
        rankedDecisions++;
        if (homeGoals>awayGoals ? homeRank>awayRank : awayRank>homeRank) outsiderWins++;
      }
    }
    const clubs=new Set([...Object.keys(GameState.clubs),...Object.keys(GameState.worldClubs||{})]);
    const squads=new Map([...clubs].map(id=>[id,0]));
    const ages={}, ratings={}, potentialByAge={};
    let generatedYouth=0;
    for (const p of GameState.players) {
      if (!clubs.has(p.clubId)) continue;
      squads.set(p.clubId,squads.get(p.clubId)+1);
      const age=p.age==null?NaN:Math.floor(p.age),rating=Math.round(p.rating*10);
      if(!Number.isFinite(age))missingAge++;
      if (!Number.isFinite(rating)) throw Error('Ungültiger Spieler im Saisonaudit');
      if(Number.isFinite(age))ages[age]=(ages[age]||0)+1;ratings[rating]=(ratings[rating]||0)+1;
      if (p.isRegen&&age<=21) generatedYouth++;
      if (age<=21&&Number.isFinite(p.pot)){
        const key=Math.round(p.pot*10);potentialByAge[key]=(potentialByAge[key]||0)+1;
      }
    }
    const ps=GameState.players.filter(p=>clubs.has(p.clubId));
    const keepers=new Set(ps.filter(p=>p.pos==='TW').map(p=>p.clubId));
    return {home,nil,big,qa_deals,noGK:clubs.size-keepers.size,
      fitness:ps.reduce((s,p)=>s+getFitness(p),0)/ps.length,
      low:ps.filter(p=>getFitness(p)<60).length,injured:ps.filter(p=>p.injuredMatches>0).length,
      qa_loans,qa_renewals,qa_injuries,missingAge,activeLoans:ps.filter(p=>p.loanFrom).length,negative:[...Object.values(GameState.clubs),...Object.values(GameState.worldClubs||{})].filter(c=>c.budget<0).length,
      table,matches,goals,draws,rankedDecisions,outsiderWins,ages,ratings,potentialByAge,generatedYouth,
      promoted:plan.promoted.length,relegated:plan.relegated.length,
      squadSizes:[...squads],reputation:Object.fromEntries([...clubs].map(id=>[id,getClubReputation(id)])),
      cups:Object.values(GameState.cups?.comps||{}).map(c=>[c.id,c.winner??null]),
      academy:(GameState.youthAcademy?.players||[]).map(p=>[p.age,p.rating,p.pot]),
      recentTransfers:(GameState.transferNews||[]).filter(t=>t.season===GameState.meta.season).map(t=>[t.fromId,t.toId,t.age,t.pos,t.fee])};
}
export async function playSeason(resume){
    const strategy=${JSON.stringify(strategy)};
    let rng=${seed};
    Math.random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
    Date.now=()=>1783339200000;
    await core.install(await (await fetch('/qa-database.zip')).blob(),'database');
    const [country,league,pick]=${JSON.stringify(profile)};
    await core.preference('interviews',false);
    await core.preference('sound',false);
    await core.preference('preTalk',false);
    await core.preference('matchPrep','co');
    await core.preference('weekPlan','co');
    if(resume){
      const id=await core.import(new File([resume.save],'Fortsetzbarer Prüfstand.json'));
      await core.open(id);
      rng=resume.rng;
    }else{
      const d=core.prepare(1), db=PackageStore.all().find(p=>p.manifest.packageType==='database').data;
      const clubs=Object.values(db.clubs).filter(c=>c.leagueId===league&&assertPlayableClub(c,db.leagues))
        .sort((a,b)=>a.budget-b.budget||a.id.localeCompare(b.id));
      const club=pick==='small'?clubs[0]:pick==='rich'?clubs.at(-1):pick==='middle'?clubs[Math.floor(clubs.length/2)]:clubs.find(c=>c.id===pick);
      if(!club)throw Error('Kein Verein für Profil');
      await d.create('Finanzreferenz',[country],country,club.id);
      GameState.intl.offerSeed=${seed};
    }
    await core.preference('coLineup',true);
    let currentSeason=GameState.meta.season;
    let completed=resume?.completed||0;
    let opening=resume?.opening??null;
    let managementSeason;
    function manage() {
      if(strategy==='passive')return;
      if(managementSeason!==GameState.meta.season){
        managementSeason=GameState.meta.season;
        clubOps.action('ticket',strategy==='ambitious'?'43':strategy==='balanced'?'29':'23');
        for(const entry of clubOps.sponsors().slots){
          if(entry.deal||!entry.offers.length)continue;
          const offer=entry.offers.slice().sort((a,b)=>b.perMatch-a.perMatch)[0];
          clubOps.decide('sponsor',entry.id,offer.id);
          const deal=clubOps.negotiation();
          if(deal?.status==='open'){
            const values=Object.fromEntries(deal.form.map(f=>[f.key,String(f.initial)]));
            clubOps.submit(values);
          }
        }
      }
      const club=GameState.clubs[GameState.activeClubId];
      const offer=club.fanFunding?.offer;
      if(strategy==='sustainable'&&offer?.status==='offered'){
        clubOps.action('fan-funding-accept',offer.id);
      }
      const facility=clubOps.academy().facility;
      if(!facility.build&&facility.next&&!facility.blocked){
        const share=strategy==='ambitious'?.45:strategy==='balanced'?.22:.12;
        if(facility.contribution||facility.next.cost<club.budget*share)
          clubOps.action('nlz','');
      }
    }
    const snapshot=(measureSize=false)=>{
      const club=GameState.clubs[GameState.activeClubId];
      const lid=club.leagueId;
      const standings=computeLeagueStandings(lid);
      const matches=GameState.schedule[lid].matchdays.flatMap(d=>d.matches);
      const results=matches.filter(m=>Number.isFinite(m.homeGoals)&&Number.isFinite(m.awayGoals));
      const ids=new Set(GameState.players.map(p=>String(p.id)));
      if(ids.size!==GameState.players.length){
        const counted=new Set(), duplicates=[];
        for(const p of GameState.players){
          const id=String(p.id);
          if(counted.has(id))duplicates.push(id);
          counted.add(id);
        }
        throw Error('Doppelte Spieler-ID: '+JSON.stringify(duplicates));
      }
      if(standings.reduce((n,r)=>n+r.played,0)!==results.length*2)throw Error('Tabellenspielzahl stimmt nicht');
      if(standings.reduce((n,r)=>n+r.gf-r.ga,0)!==0)throw Error('Tordifferenz nicht ausgeglichen');
      if(!Number.isFinite(club.budget))throw Error('Ungültiger Kontostand');
      const peers=Object.values(GameState.clubs).filter(c=>c.id!==club.id);
      if(peers.some(c=>!Number.isFinite(c.budget)))throw Error('Ungültiger KI-Kontostand');
      const row={count:peers.length,negative:peers.filter(c=>c.budget<0).length,
        min:Math.min(...peers.map(c=>c.budget)),max:Math.max(...peers.map(c=>c.budget))};
      const reminders=GameState.inbox.filter(m=>m.reminder);
      const tasks=refreshManagerReminders();
      const keys=reminders.map(m=>m.id);
      if(new Set(keys).size!==keys.length||new Set(tasks.map(t=>t.ref)).size!==tasks.length||tasks.length>7)
        throw Error('Doppelte Erinnerungen oder zu viele aktive Aufgaben');
      if(!reminderPreferences(GameState.managerReminders).enabled)throw Error('Erinnerungen sind deaktiviert');
      const report=GameState.matchReports||[];
      if(new Set(report.map(r=>r.key)).size!==report.length)throw Error('Doppelte Archivbuchung');
      const funding=measureSize?{
        offer:club.fanFunding?.offer?.status||null,
        managerPaid:GameState.fanFundingManager?.paid||0,
        nativePaid:peers.reduce((sum,c)=>sum+(c.fanFunding?.paid||0),0),
        rowPaid:participatingRowClubs().reduce((sum,c)=>sum+(c.fanFunding?.paid||0),0)
      }:undefined;
      return {season:GameState.meta.season,date:GameState.meta.currentDate,matchday:GameState.meta.matchday,row,funding,
        fixtures:matches.length,processed:results.length,clubCount:Object.keys(GameState.clubs).length,players:ids.size,budget:club.budget, reputation:intlReputation(), activeOffers:GameState.intl.offers.map(o=>o.nat), offered:GameState.intl.offerHistory?.offered||[],
        reminders:keys.length,openReminders:tasks.length,placement:standings.findIndex(r=>r.clubId===club.id)+1, news:GameState.inbox.length,heap:performance.memory?.usedJSHeapSize,bytes:measureSize?new TextEncoder().encode(serializeGameState()).length:undefined,
        competitions:Object.values(GameState.cups.comps).map(c=>[c.name,c.rounds.filter(r=>r.played).length])};
    };
    let previousState;
    for(let n=0;n<Math.max(3000,350*${seasons});n++){
      if(interviewState||GameState.natCtx)throw Error('Pflichtentscheidung offen: '+UI.currentView);
      if(GameState.meta.season!==currentSeason){
        const end=snapshot(true);
        await core.save();
        await core.open(core.current);
        const reloaded=snapshot(true);
        await window.seasonLog('reload',reloaded);
        if(['season','date','matchday','fixtures','processed','clubCount','players','budget','placement'].some(k=>end[k]!==reloaded[k]))throw Error('Spielrelevante Abweichung nach Wiederaufnahme');
        await window.seasonLog('finance',qaFinance.splice(0));
        await window.seasonLog('season',{finished:currentSeason,opening,closing:previousState,next:reloaded});
        completed++;
        currentSeason=GameState.meta.season;
        opening=reloaded;
        if(completed===${seasons})await window.seasonLog('end',end);
        if(${Boolean(checkpointFile)})await window.seasonLog('checkpointState',{save:serializeGameState(),rng,completed,opening});
        if(completed===${seasons}||${restartEachSeason})return;
      }
      if(UI.currentView==='trainer'){
        const offers=matchOps.careerOffers();
        if(offers.block||!offers.offers.length)throw Error('Pflichtentscheidung Trainervertrag: '+(offers.block||'Kein Angebot'));
        const offer=offers.offers[0];
        await matchOps.acceptOffer(offer.id);
        await window.seasonLog('club',{action:'Vorhandenes Trainerangebot angenommen',club:offer.name});
      }
      if(GameState.pendingCelebrations?.length)matchOps.dismissCelebration();
      manage();
      const elapsed=GameState.meta.tick||0;
      if(!getLineupStatus().ok)team.tactic('auto');
      previousState=snapshot();
      opening ||= previousState;
      lastAdvance=0;
      await matchOps.advance(UI.currentView==='matchprep'?'prep':'normal');
      if(qaSportError)throw Error('Sportmessung fehlgeschlagen: '+qaSportError);
      if(liveMatchState){
        const mode=liveMatchState.mode;
        liveMatchState.autoPause=false;
        const phases=[];
        for(let i=0;i<30&&liveMatchState;i++){
          const st=liveMatchState;
          phases.push(st.etBreak||st.phase);
          if(st.etBreak)matchOps.control('toggle');
          else if(st.phase==='HALFTIME'){matchOps.control('half','none');matchOps.control('toggle')}
          else if(st.phase==='FULLTIME'){matchOps.control('toggle');break}
          else matchOps.control('skip');
        }
        if(liveMatchState)throw Error('Spiel wurde nicht beendet');
        await window.seasonLog('match',{mode,phases,date:GameState.meta.currentDate,tick:GameState.meta.tick,
          score:GameState.lastMatchReport?.match?[GameState.lastMatchReport.match.homeGoals,GameState.lastMatchReport.match.awayGoals]:null});
      }
      if((GameState.meta.tick||0)!==elapsed&&GameState.meta.tick%5===0){await core.save();await window.seasonLog('checkpoint',snapshot(true))}
    }
    throw Error('Saisonabschluss innerhalb des Prüflimits nicht erreicht');
}`;
(async()=>{
  const browser=await (engine==='webkit'?webkit.launch():chromium.launch({executablePath:'/usr/bin/chromium'}));
  async function measure(){
    const context=await browser.newContext({serviceWorkers:'block'});
    try{
      if(restartEachSeason&&resume?.completed){
        const boundaries=result.restartBoundaries;
        if(boundaries.at(-1)!==resume.completed)boundaries.push(resume.completed);
      }
      await context.exposeBinding('seasonLog',(_,kind,data)=>{
        if(kind==='checkpointState'){
          saveLocalResult(checkpointFile,{identity,result,resume:data});
          resume=data;
          return;
        }
        console.log(kind,JSON.stringify(data));
        if(kind==='match')result.matches.push(data);
        else if(kind==='club')result.clubActions.push(data);
        else if(kind==='season')result.seasons.push(data);
        else if(kind==='end')result.end=data;
        else if(kind==='finance')result.finance.push(...data);
        else if(kind==='reload')result.reload=data;
        else result.checkpoints.push(data);
      });
      await context.route('**/qa-database.zip',route=>route.fulfill({contentType:'application/zip',body:packageBytes}));
      const hook=`function postSeasonFinanceReport() {
          const f=ensureFinanceLedger(), qaClub=GameState.clubs[GameState.activeClubId], squad=getClubPlayers();
          const fees=(GameState.transferNews||[]).filter(t=>t.season===GameState.meta.season&&Number.isFinite(t.fee)&&t.fee>0).map(t=>t.fee);
          qaFinance.push({season:f.season,club:qaClub.id,league:qaClub.leagueId,opening:f.openingBalance,closing:qaClub.budget,
            debt:GameState.credit?.active?.remaining||0,grant:qaClub.fanFunding?.paid||0,
            incomes:{...f.incomeItems},expenses:{...f.expenseItems},summary:buildSeasonFinanceSummary(),
            squadValue:squad.reduce((sum,p)=>sum+calculateMarketValue(p),0),
            meanSalary:squad.reduce((sum,p)=>sum+(p.salary||0),0)/Math.max(1,squad.length),
            meanRecordedFee:fees.length?fees.reduce((sum,f)=>sum+f,0)/fees.length:null,recordedFeeCount:fees.length,
            ${sportsAudit?'sports:qaSport':''}});
      `;
      assert(kernel.includes('function postSeasonFinanceReport() {'));
      let instrumented=testKernel
        .replace('function setLoanOwner(player, owner) {','function setLoanOwner(player, owner) {if(owner)qa_loans++;')
        .replace('p.salary = calculateAiRenewalSalary(p);','qa_renewals++;p.salary = calculateAiRenewalSalary(p);')
        .replace(/^( +)((?:p|pl)\.injuredMatches\s*=\s*(?:reason\.min|ev\.injury|1;|n;|Math\.max\(p(?:l)?\.injuredMatches \|\||inj\.matches))/gm,'$1qa_injuries++;$2')
        .replace('GameState.transferNews.unshift(entry);','qa_deals++;GameState.transferNews.unshift(entry);').replace('function postSeasonFinanceReport() {',hook);
      if(sportsAudit){
        const seasonReport='    postSeasonFinanceReport();';
        assert(instrumented.includes(seasonReport));
        instrumented=instrumented.replace(seasonReport,
          '    try { qaSport=qaSportSnapshot(finalTables,plan); } catch(error) { qaSportError=String(error); }\n'+seasonReport);
      }
      await context.route('**/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:instrumented+runner}));
      const page=await context.newPage();
      page.on('pageerror',err=>{result.exceptions.push(err.message);console.log(err)});
      if(sportsAudit)page.on('console',msg=>{
        if(msg.type()==='error'&&msg.text().startsWith('Saisonwechsel fehlgeschlagen')){
          result.exceptions.push(msg.text());
          console.error(msg.text());
          page.close().catch(()=>{});
        }
      });
      page.on('dialog',d=>{console.log('decision',d.message());d.type()==='confirm'?d.accept():d.dismiss()});
      await page.goto(base);await page.waitForSelector('[data-action=career]');
      // During the long loop the adapter still dispatches events; only the UI projection is disabled.
      await page.evaluate(async resume=>{
        window.addEventListener('fcm-match',e=>e.stopImmediatePropagation(),true);
        window.addEventListener('fcm-inbox',e=>e.stopImmediatePropagation(),true);
        const {playSeason}=await import('./kernel.js');await playSeason(resume);
      },resume);
    } finally {await context.close();}
  }
  try{
    do {await measure();} while(restartEachSeason&&result.seasons.length<seasons);
    assertComplete(result);
  } finally{
    saveLocalResult(process.env.FCM_SEASON_RESULT,result);
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1});
