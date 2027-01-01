const fs=require('node:fs'),{chromium}=require('playwright');
const [build,seed,country,level,count]=process.argv.slice(2);
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
 const page=await b.newPage({serviceWorkers:'block'});
 page.on('dialog',d=>d.accept());page.on('pageerror',e=>console.error(e));page.on('console',m=>{if(m.text().startsWith('QA '))console.log(m.text())});
 const root='candidates/'+(build==='4701g'?'v4.7.1-4701g':'v4.9.1');
 const code=fs.readFileSync(root+'/kernel.js','utf8');
 console.log(build,seed,country,level,count,require('node:crypto').createHash('sha256').update(code).digest('hex'));
 await page.route('**/kernel.js',r=>r.fulfill({contentType:'application/javascript',body:code+'\nwindow.qa='+run.toString()}));
 await page.goto('http://127.0.0.1:4811/test-v'+build+'/');await page.waitForSelector('[data-action=career]');
 await page.evaluate(args=>window.qa(...args),[+seed,country,+level,+count]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
async function run(seed,country,level,count){
 Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 for(const ev of ['fcm-match','fcm-inbox'])addEventListener(ev,e=>e.stopImmediatePropagation(),true);
 for(const [k,v] of Object.entries({interviews:false,sound:false,preTalk:false,matchPrep:'co',weekPlan:'co',coLineup:true}))await core.preference(k,v);
 const d=core.prepare(0),league=d.leagues(country)[level],club=league.clubs[0];
 await d.create('QA',[country],country,club.id);
 let season=GameState.meta.season,n=0,transfers=0,coaches=0;
 const record=recordTransferNews,coach=reviewAiCoachSeason;
 recordTransferNews=(...a)=>{transfers++;return record(...a)};
 reviewAiCoachSeason=(...a)=>{const w=ensureAiCoachWorld(),before={...w.jobs},result=coach(...a);coaches+=Object.keys(before).filter(k=>before[k]!==w.jobs[k]).length;return result};
 const start=performance.now();
 const lid=G=>G.clubs[club.id].leagueId;
 const initialLeague=lid(GameState);
 const original=console.error;
 console.error=(...args)=>{if(String(args[0]).includes('Saisonwechsel fehlgeschlagen'))throw Error(args.join(' '));original(...args)};
 function report(){
 const clubs=Object.values(GameState.clubs).filter(c=>c.id!==GameState.activeClubId&&getClubPlayers(c.id).length),ps=clubs.flatMap(c=>getClubPlayers(c.id));
 const mean=k=>+(ps.reduce((s,p)=>s+p[k],0)/ps.length).toFixed(3);
 const uncovered=clubs.filter(c=>Object.entries(GROUP_STARTERS).some(([g,num])=>getClubPlayers(c.id).filter(p=>POS_GROUP_OF[p.pos]===g).length<num));
 console.log('QA '+JSON.stringify({season:GameState.meta.season,n,clubs:clubs.length,uncovered:uncovered.length,age:mean('age'),rating:mean('rating'),young:ps.filter(p=>p.age<=21).length,players:ps.length,negative:clubs.filter(c=>c.budget<0).length,cash:clubs.reduce((s,c)=>s+c.budget,0),champion:GameState.prevStandings?.[initialLeague]?.[0],rank:GameState.prevStandings?.[initialLeague]?.indexOf(club.id)+1,msgs:GameState.inbox.length,stations:GameState.career.stations.length,stands:clubs.filter(c=>c.aiFinanceHistory?.[0]?.stand).length,transfers,coaches,bytes:new TextEncoder().encode(serializeGameState()).length,ms:Math.round(performance.now()-start)}));
 if(!clubs.length||new Set(ps.map(p=>p.id)).size!==ps.length||clubs.some(c=>!Number.isFinite(c.budget)||getClubPlayers(c.id).length<11))throw Error('Integrity');
 }
 report();
 let previous='',idle=0;
 for(let i=0;i<350*count;i++){
 const key=JSON.stringify([GameState.meta.currentDate,GameState.meta.tick,UI.currentView,GameState.meta.phase]);
 if(key===previous){if(++idle>8)throw Error('Stalled '+key+' interview='+!!interviewState)}else idle=0;
 previous=key;
 if(GameState.meta.season!==season){
 season=GameState.meta.season;n++;await core.save();await core.open(core.current);report();if(n===count)return;
 }
 if(UI.currentView==='trainer'){const a=matchOps.careerOffers().offers[0];if(!a)throw Error('job');await matchOps.acceptOffer(a.id)}
 if(GameState.pendingCelebrations?.length)matchOps.dismissCelebration();
 if(!getLineupStatus().ok)team.tactic('auto');
 lastAdvance=0; if(i%10===0)console.log('QA step '+[i,GameState.meta.currentDate,UI.currentView]);
 await matchOps.advance(UI.currentView==='matchprep'?'prep':'normal');
 if(liveMatchState){
 liveMatchState.autoPause=false;
 for(let j=0;j<30&&liveMatchState;j++){
 const st=liveMatchState;
 if(st.etBreak)matchOps.control('toggle');
 else if(st.phase==='HALFTIME'){matchOps.control('half','none');matchOps.control('toggle')}
 else if(st.phase==='FULLTIME'){matchOps.control('toggle');break}
 else matchOps.control('skip');
 }
 if(liveMatchState)throw Error('match');
 }
 }
 throw Error('no progress '+GameState.meta.currentDate+' '+UI.currentView);
}
