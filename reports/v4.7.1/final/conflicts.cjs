const fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
const engine=process.argv[2],b=await require(process.env.PW||'playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:process.env.WK?{executablePath:process.env.WK}:{});
try{
const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844}}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
p.on('dialog',d=>d.accept());p.setDefaultTimeout(90000);
await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.7.1-final/kernel.js','utf8')+
'\nObject.assign(window,{g:()=>GameState,ensureScheduleDates,WINTER_BREAK_WEEKS,nationalDay,reset:v=>GameState=structuredClone(v),c:clubOps,core,y:getCurrentSeasonEndYear,players:getClubPlayers,team,m:matchOps,agendaConflict,reschedule,processAgenda,processTrainingDays,TRAINING_UNITS,ensureTrainingInitialized,conversation,educationClock,getCurrentGameDate,getRotationSuggestions,maybeShowWeekPlan,maybeShowMatchPrep,getNextUserEvent,startFromMatchPreparation,stopLiveTickerTimer,live:()=>liveMatchState,club:managedClub,n:()=>activeNegotiation,settle:settleSponsorsAtSeasonEnd,expire:processStaffContractsAtSeasonEnd,rem:refreshManagerReminders});'}));
await p.goto('http://127.0.0.1:8471/test-v4701f/');await p.waitForSelector('[data-action=career]');
await p.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input type=file id=pack>'));
await p.setInputFiles('#pack','fixtures/v2.3.0/neutral-database.zip');
await p.evaluate(async()=>{
 await core.install(document.querySelector('#pack').files[0],'database');document.querySelector('#pack').remove();
 let seed=4701;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const d=core.prepare(0);await d.create('Test',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 window.ok=(x,m)=>{if(!x)throw Error(m)};
});
console.log(await p.evaluate(()=>{
 const G=g(),date=G.meta.currentDate,d='2026-07-07',plan={am:'training',pm:'frei'};
 G.staff.co={id:'a',name:'A',role:'co',quality:2};
 m.openFriendlyCalendarOffers();
 const b=m.breakCalendar(),[dow,iso]=b.weeks[0].dates[0];
 ok(b.options.friendly.length,'offers');
 const booking={category:'friendly',week:b.weeks[0].week,template:'0',dow};
 ok(m.bookCalendarActivity(booking),'friendly');
 ok(!m.bookCalendarActivity(booking),'duplicate');
 ok(agendaConflict(iso,'pm','sponsor').blocked,'friendly clash');
 const [day,slot]=m.suggest('sponsor','pm');ok(m.addAgenda(day,'sponsor',null,slot),'event');
 const ev=G.agenda.at(-1),cash=club().budget;
 G.intl.user={nat:'DE'};G.intl.windows.push({d:[day,day],fx:[[['ES','DE']],[]]});
 ok(agendaConflict(day,slot,'sponsor',ev.id,plan).blocked,'national');
 processAgenda(date,day);ok(ev.done&&ev.result.includes('Abgesagt')&&club().budget===cash,'cancel');
 const out=[];
 for(const country of ['BR','US']){
  const id='test'+country;G.leagues[id]={country};const matchdays=Array.from({length:34},(_,i)=>({matchday:i+1}));
  G.schedule[id]={matchdays};ensureScheduleDates(id);out.push([country,matchdays[0].date,matchdays.at(-1).date]);
 }
 return [iso,ev.result,out];
}));
}finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
