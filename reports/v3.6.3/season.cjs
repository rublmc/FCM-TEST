const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const base=process.env.BASE||'http://127.0.0.1:3000/';
const root=path.join(__dirname,'../../candidates/v3.6.3');
const variant=Number(process.argv[2]||1);
const result={seed:3301+variant, checkpoints:[], matches:[], clubActions:[], seasons:[], exceptions:[]};
const runner=`
export async function playSeason(){
    Math.random=(()=>{let x=${result.seed};return ()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)})();
    Date.now=()=>1783339200000;
    const d=core.prepare(0);
    await core.preference('interviews',false);
    await core.preference('sound',false);
    await core.preference('preTalk',false);
    await core.preference('matchPrep','co');
    await core.preference('weekPlan','co');
    await d.create('Langzeittest',${JSON.stringify(variant===1?['DE']:['DE','AT'])},'DE',d.leagues('DE')[0].clubs[${variant-1}].id);
    let currentSeason=GameState.meta.season;
    let completed=0;
    let opening=null;
    const capacity=managedClub().stadium.capacity;
    const upgrade=STADIUM_UPGRADES.find(u=>u.id==='upg_standing');
    const offer=getUpgradeOffer(managedClub(),upgrade);
    clubOps.action('stadium-build',upgrade.id);
    const nlzStart=ensureNlz().level;
    clubOps.action('nlz','');
    if(!ensureNlz().build)throw Error('NLZ-Ausbau fehlt');
    if(!GameState.stadiumProject)throw Error('Stadionausbau konnte nicht begonnen werden');
    const sponsor=clubOps.sponsors().slots.find(s=>s.id==='main')?.offers[0];
    if(!sponsor)throw Error('Kein Hauptsponsor-Angebot');
    clubOps.decide('sponsor','main',sponsor.id);
    clubOps.submit({'nego-sp-demand':'1','nego-sp-years':'1'});
    if(!GameState.sponsors.main)throw Error('Sponsorenangebot wurde nicht verarbeitet');
    clubOps.decide('cancel');
    clubOps.action('search','',{pos:'ALL',age:'21',fee:'0',region:'ALL'});
    if(!ensureScouting().jobs.length)throw Error('Scoutingauftrag konnte nicht begonnen werden');
    const player=getClubPlayers().find(p=>p.age<33&&!contractExtensionBlockReason(p));
    if(player){
      const old=player.contractUntil;
      clubOps.decide('contract',player.id);
      clubOps.submit({'nego-years':'4','nego-salary':'1.4','nego-bonus':'0'});
      await window.seasonLog('club',{action:'Vertragsangebot',player:player.name,old,after:player.contractUntil,status:activeNegotiation?.status});
      clubOps.decide('cancel');
    }
    await window.seasonLog('club',{action:'Stadionauftrag, Sponsorenabschluss und Scoutingauftrag',capacity,sponsor:sponsor.name});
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
      const report=GameState.matchReports||[];
      if(new Set(report.map(r=>r.key)).size!==report.length)throw Error('Doppelte Archivbuchung');
      return {season:GameState.meta.season,date:GameState.meta.currentDate,matchday:GameState.meta.matchday,
        fixtures:matches.length,processed:results.length,clubCount:Object.keys(GameState.clubs).length,players:ids.size,budget:club.budget,
        placement:standings.findIndex(r=>r.clubId===club.id)+1, news:GameState.inbox.length,bytes:measureSize?serializeGameState().length:undefined,
        competitions:Object.values(GameState.cups.comps).map(c=>[c.name,c.rounds.filter(r=>r.played).length])};
    };
    let previousState;
    for(let n=0;n<650;n++){
      if(interviewState||GameState.natCtx)throw Error('Pflichtentscheidung offen: '+UI.currentView);
      if(GameState.meta.season!==currentSeason){
        const end=snapshot(true);
        if(completed===0){
          if(ensureNlz().level!==nlzStart+1||ensureNlz().build)throw Error('NLZ-Ausbau im Saisonlauf fehlt');
          if(managedClub().stadium.capacity!==capacity+offer.amount||GameState.stadiumProject)
            throw Error('Stadionausbau wurde im Saisonlauf nicht korrekt abgeschlossen');
          if(!ensureScouting().results.length||ensureScouting().jobs.length)throw Error('Suchauftrag fehlt nach Kalenderfortschritt');
          await window.seasonLog('club',{action:'Stadion und Scouting nach Saisonlauf',capacity:managedClub().stadium.capacity,
            scoutingResults:ensureScouting().results.length});
        }
        await core.save();
        await core.open(core.current);
        const reloaded=snapshot(true);
        await window.seasonLog('reload',reloaded);
        if(['season','date','matchday','fixtures','processed','clubCount','players','budget','placement'].some(k=>end[k]!==reloaded[k]))throw Error('Spielrelevante Abweichung nach Wiederaufnahme');
        await window.seasonLog('season',{finished:currentSeason,opening,closing:previousState,next:reloaded});
        completed++;
        if(completed===5){await window.seasonLog('end',end);return;}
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
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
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
    await context.route('**/test-v3603/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(root+'/kernel.js','utf8')+runner}));
    const page=await context.newPage();
    page.on('pageerror',err=>{result.exceptions.push(err.message);console.log(err)});
    page.on('dialog',d=>{console.log('decision',d.message());d.type()==='confirm'?d.accept():d.dismiss()});
    await page.goto(base+'test-v3603/');await page.waitForSelector('[data-action=career]');
    // During the long loop the adapter still dispatches events; only the UI projection is disabled.
    await page.evaluate(async()=>{
      window.addEventListener('fcm-match',e=>e.stopImmediatePropagation(),true);
      window.addEventListener('fcm-inbox',e=>e.stopImmediatePropagation(),true);
      const {playSeason}=await import('./kernel.js');await playSeason();
    });
    assert(result.end);
    assert.equal(result.seasons.length,5);
    assert.deepEqual(result.exceptions,[]);
  } finally{
    fs.writeFileSync(__dirname+'/tests/season-'+variant+'.json',JSON.stringify(result,null,2));
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1});
