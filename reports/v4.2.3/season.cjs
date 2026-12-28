const {chromium,webkit}=require('playwright');
// Use neutral ROW data and the existing full season runner.
const engine=process.argv[3]||'chromium';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const base=process.env.BASE||'http://127.0.0.1:4181/';
const root=path.join(__dirname,'../../candidates/v4.2.3');
const variant=Number(process.argv[2]||1);
const seasons=Number(process.env.FCM_SEASONS||3);
const small=process.env.FCM_SEASON_NATIVE==='small';
const fixture=process.env.FCM_SEASON_NATIVE==='fixture'
    ? fs.readFileSync(path.join(__dirname,'../../fixtures/v2.3.0/neutral-database.zip')).toString('base64') : '';
const retry=process.argv[4]||'';
const runKey=engine+'-'+(variant===1?'schwach':'erfolgreich')+(retry?'-'+retry:'');
const result={engine,variant,seed:retry?4017:4002+variant, checkpoints:[], matches:[], clubActions:[], seasons:[], exceptions:[]};
const runner=require('../v4.1.0/neutral-row.cjs')+`
export async function playSeason(){
    Math.random=(()=>{let x=${result.seed};return ()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)})();
    Date.now=()=>1783339200000;
    const original=${JSON.stringify(fixture)};
    const legacy=original && PackageZip.readBytes(Uint8Array.from(atob(original),c=>c.charCodeAt(0)));
    const native=legacy ? JSON.parse(PackageZip.decoder.decode(legacy.extract('database.json'))) : buildFictionalDatabase();
    if(${small}){
        const keep=Object.keys(native.leagues).filter(id=>native.leagues[id].country==='DE');
        native.leagues=Object.fromEntries(keep.map(id=>[id,native.leagues[id]]));
        native.clubs=Object.fromEntries(Object.entries(native.clubs).filter(([,c])=>keep.includes(c.leagueId)));
        native.players=native.players.filter(p=>p.clubId==='free'||Object.hasOwn(native.clubs,p.clubId));
    }
    const db=neutralRowDatabase(native);
    const archive=PackageZip.createStored({
        'manifest.json':JSON.stringify({schemaVersion:1,packageType:'database',packageId:'qa-neutral-season',
            name:'TEST ROW Saison',version:'1.0.0',entryPoint:'database.json',compatibleGameVersions:'4.2.3'}),
        'database.json':JSON.stringify(db)
    });
    await core.install(archive,'database');
    const d=core.prepare(1);
    await core.preference('interviews',false);
    await core.preference('sound',false);
    await core.preference('preTalk',false);
    await core.preference('matchPrep','co');
    await core.preference('weekPlan','co');
    const leagues=d.leagues('DE');
    const selection=(${Boolean(retry)}?leagues[leagues.length-1].clubs:leagues.flatMap(l=>l.clubs)).slice().sort((a,b)=>parseFloat(a.rating)-parseFloat(b.rating));
    await d.create('Saisontest',['DE'],'DE',selection[${variant===1?'0':'selection.length-1'}].id);
    GameState.intl.offerSeed=${result.seed};
    await core.preference('coLineup',true);
    let currentSeason=GameState.meta.season;
    let completed=0;
    let opening=null;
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
      const world=participatingRowClubs();
      if(world.length!==211)throw Error('ROW-Vereinsregister unvollständig');
      const sizes=new Map(world.map(c=>[c.id,0]));
      let generated=0,loans=0,invalid=0;
      for(const p of GameState.players){
        if(p.rowOrigin&&p.generated)generated++;
        if(p.loanFrom&&(sizes.has(p.loanFrom)||sizes.has(p.clubId)))loans++;
        if(!sizes.has(p.clubId))continue;
        sizes.set(p.clubId,sizes.get(p.clubId)+1);
        if(!Number.isFinite(p.contractUntil)||!Number.isFinite(p.salary)||p.salary<0)invalid++;
      }
      const min=Math.min(...sizes.values()),max=Math.max(...sizes.values());
      if(invalid||min<11||max>31||world.some(c=>!Number.isFinite(c.budget)))throw Error('Ungültiger ROW-Zustand '+JSON.stringify({invalid,min,max}));
      const euro=Object.values(GameState.cups.comps).filter(c=>c.type==='euro').flatMap(c=>c.teams);
      if(new Set(euro).size!==euro.length||euro.some(id=>GameState.worldClubs[id]&&GameState.worldClubs[id].confederation!=='UEFA'))throw Error('Ungültige Europapokalteilnehmer');
      const row={min,max,generated,loans,active:Object.keys(GameState.rowSeason?.table||{}).length,
        weeks:GameState.rowSeason?.weeks||0,qualifiers:euro.filter(isWorldClubId).length,
        minBudget:Math.min(...world.map(c=>c.budget)), maxBudget:Math.max(...world.map(c=>c.budget))};
      const reminders=GameState.inbox.filter(m=>m.reminder);
      const tasks=refreshManagerReminders();
      const keys=reminders.map(m=>m.id);
      if(new Set(keys).size!==keys.length||new Set(tasks.map(t=>t.ref)).size!==tasks.length||tasks.length>7)
        throw Error('Doppelte Erinnerungen oder zu viele aktive Aufgaben');
      if(!reminderPreferences(GameState.managerReminders).enabled)throw Error('Erinnerungen sind deaktiviert');
      const report=GameState.matchReports||[];
      if(new Set(report.map(r=>r.key)).size!==report.length)throw Error('Doppelte Archivbuchung');
      return {season:GameState.meta.season,date:GameState.meta.currentDate,matchday:GameState.meta.matchday,row,
        fixtures:matches.length,processed:results.length,clubCount:Object.keys(GameState.clubs).length,players:ids.size,budget:club.budget, reputation:intlReputation(), activeOffers:GameState.intl.offers.map(o=>o.nat), offered:GameState.intl.offerHistory?.offered||[],
        reminders:keys.length,openReminders:tasks.length,placement:standings.findIndex(r=>r.clubId===club.id)+1, news:GameState.inbox.length,bytes:measureSize?serializeGameState().length:undefined,
        competitions:Object.values(GameState.cups.comps).map(c=>[c.name,c.rounds.filter(r=>r.played).length])};
    };
    let previousState;
    for(let n=0;n<650;n++){
      if(interviewState||GameState.natCtx)throw Error('Pflichtentscheidung offen: '+UI.currentView);
      if(GameState.meta.season!==currentSeason){
        const end=snapshot(true);
        await core.save();
        await core.open(core.current);
        const reloaded=snapshot(true);
        await window.seasonLog('reload',reloaded);
        if(['season','date','matchday','fixtures','processed','clubCount','players','budget','placement'].some(k=>end[k]!==reloaded[k]))throw Error('Spielrelevante Abweichung nach Wiederaufnahme');
        if(reloaded.row.weeks>2)throw Error('ROW-Saison beginnt mit bereits verbuchten Wochen: '+reloaded.row.weeks);
        await window.seasonLog('season',{finished:currentSeason,opening,closing:previousState,next:reloaded});
        completed++;
        if(completed===${seasons}){await window.seasonLog('end',end);return;}
        currentSeason=GameState.meta.season;
        opening=reloaded;
      }
      if(UI.currentView==='trainer'){
        const offers=matchOps.careerOffers();
        if(offers.block||!offers.offers.length)throw Error('Pflichtentscheidung Trainervertrag: '+(offers.block||'Kein Angebot'));
        const offer=offers.offers[0];
        await matchOps.acceptOffer(offer.id);
        await window.seasonLog('club',{action:'Vorhandenes Trainerangebot angenommen',club:offer.name});
      }
      if(GameState.pendingCelebrations?.length)matchOps.dismissCelebration();
      const elapsed=GameState.meta.tick||0;
      if(!getLineupStatus().ok)team.tactic('auto');
      previousState=snapshot();
      opening ||= previousState;
      lastAdvance=0;
      await matchOps.advance(UI.currentView==='matchprep'?'prep':'normal');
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
    throw Error('Saisonabschluss nach maximal 650 Fortschrittsaktionen nicht erreicht');
}`;
(async()=>{
  const browser=await (engine==='webkit'?webkit.launch():chromium.launch({executablePath:'/usr/bin/chromium'}));
  try{
    const context=await browser.newContext({serviceWorkers:'block'});
    await context.exposeBinding('seasonLog',(_,kind,data)=>{
      console.log(kind,JSON.stringify(data));
      if(kind==='match')result.matches.push(data);
      else if(kind==='club')result.clubActions.push(data);
      else if(kind==='season')result.seasons.push(data);
      else if(kind==='end')result.end=data;
      else if(kind==='reload')result.reload=data;
      else result.checkpoints.push(data);
    });
    await context.route('**/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(root+'/kernel.js','utf8')+runner}));
    const page=await context.newPage();
    page.on('pageerror',err=>{result.exceptions.push(err.message);console.log(err)});
    page.on('dialog',d=>{console.log('decision',d.message());d.type()==='confirm'?d.accept():d.dismiss()});
    await page.goto(base);await page.waitForSelector('[data-action=career]');
    // During the long loop the adapter still dispatches events; only the UI projection is disabled.
    await page.evaluate(async()=>{
      window.addEventListener('fcm-match',e=>e.stopImmediatePropagation(),true);
      window.addEventListener('fcm-inbox',e=>e.stopImmediatePropagation(),true);
      const {playSeason}=await import('./kernel.js');await playSeason();
    });
    assert(result.end);
    assert.equal(result.seasons.length,seasons);
    assert.deepEqual(result.exceptions,[]);
  } finally{
    if(process.env.FCM_SEASON_RESULT)fs.writeFileSync(process.env.FCM_SEASON_RESULT,JSON.stringify(result,null,2));
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1});
