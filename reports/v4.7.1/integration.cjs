const fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
const engine=process.argv[2],b=await require(process.env.PW||'playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:process.env.WK?{executablePath:process.env.WK}:{});
try{
const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844}}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
p.on('dialog',d=>d.accept());p.setDefaultTimeout(90000);
await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.7.1/kernel.js','utf8')+
'\nObject.assign(window,{g:()=>GameState,ensureScheduleDates,WINTER_BREAK_WEEKS,nationalDay,reset:v=>GameState=structuredClone(v),c:clubOps,core,y:getCurrentSeasonEndYear,players:getClubPlayers,team,m:matchOps,agendaConflict,reschedule,processAgenda,processTrainingDays,TRAINING_UNITS,ensureTrainingInitialized,conversation,educationClock,getCurrentGameDate,getRotationSuggestions,maybeShowWeekPlan,maybeShowMatchPrep,getNextUserEvent,startFromMatchPreparation,stopLiveTickerTimer,live:()=>liveMatchState,club:managedClub,n:()=>activeNegotiation,settle:settleSponsorsAtSeasonEnd,expire:processStaffContractsAtSeasonEnd,rem:refreshManagerReminders});'}));
await p.goto('http://127.0.0.1:8471/test-v4701/');await p.waitForSelector('[data-action=career]');
await p.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input type=file id=pack>'));
await p.setInputFiles('#pack','fixtures/v2.3.0/neutral-database.zip');
await p.evaluate(async()=>{
 await core.install(document.querySelector('#pack').files[0],'database');document.querySelector('#pack').remove();
 let seed=4701;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const d=core.prepare(0);await d.create('Test',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 window.ok=(x,m)=>{if(!x)throw Error(m)};
});
console.log(await p.evaluate(async()=>{
window.original=structuredClone(g());const G=g(),day=G.meta.currentDate,d='2026-07-07',to='2026-07-13',q=G.career.wallet.personal;
G.staff.co={id:'a',name:'A',role:'co',quality:2};
G.staff.fitness={id:'b',name:'B',role:'fitness',quality:2};
G.staff.scout={id:'s',name:'S',role:'scout',quality:2};
const plan={am:'training',pm:'frei'};
const check=()=>agendaConflict(d,'am','sponsor',null,plan);
ok(check().sub,'co');G.staff.co.missed=[{iso:d,i:1}];
ok(check().sub,'fitness');const fit=G.staff.fitness;delete G.staff.fitness;ok(check().blocked,'uncovered');G.staff.fitness=fit;
ok(!agendaConflict(d,'am','scouting',null,plan).blocked,'scout');
ok(m.addAgenda(d,'sponsor',null,'am'),'book');ok(!m.addAgenda(d,'sponsor',null,'am'),'twice');
const a=G.agenda.at(-1);ok(check().blocked,'same person');
reschedule(a.id,'2026-07-08','pm');ok(a.slot==='pm','move');m.removeAgenda(a.id);ok(!G.agenda.includes(a),'cancel');
ok(m.addAgenda(d,'sponsor',null,'am'),'book2');
const ev=G.agenda.at(-1);
processTrainingDays(day,to);processAgenda(day,to);ok(ev.done&&ev.cover,'substitute');
const money=club().budget;processAgenda(day,to);ok(money===club().budget,'once');
const b=m.breakCalendar();
const camp={category:'camp',template:0,start:b.starts.at(-10),duration:b.durations[0],focus:Object.keys(b.focus)[0],intensity:'normal'};
const booked=m.bookCalendarActivity(camp);ok(booked,'camp');
G.meta.phase='season';const next=getNextUserEvent();ok(agendaConflict(next.date,'pm','sponsor').blocked,'match');
return [ev.result,ev.cover,next.date,booked,money];
}));
console.log(await p.evaluate(()=>{
 reset(original);const G=g(),day=G.meta.currentDate;G.staff.co={id:'a',name:'A',role:'co',quality:2};
 const training=ensureTrainingInitialized();training.mode='manual';
 const key=Object.keys(TRAINING_UNITS).find(k=>Object.keys(TRAINING_UNITS[k].team||{}).length);
 const k=Object.keys(TRAINING_UNITS[key].team)[0];
 for(let i=0;i<7;i++)training.plan[i]={am:key,pm:'frei'};
 const rows=[],base=structuredClone(G);
 for(const days of [1,14])for(const [lv,staff] of [[0,0],[1,0],[2,0],[3,0],[3,3]]){
  reset(base);const G=g(),training=G.training;let seed=471;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const q=G.career.wallet.personal;
  q.completed=lv?[0,1,2,3].map(track=>({op:'course',track,level:lv-1,due:day})):[];
  q.levels={2:lv};
  G.staff.co.education=Array(staff).fill({due:day});
  const old=structuredClone(training.team);
  training.team[k]=55;
  const from=days===1?'2026-07-06':'2026-07-06';
  G.meta.phase='preseason';processTrainingDays(from,days===1?'2026-07-07':'2026-07-20');
  rows.push([days,lv,staff,key,k,training.team[k],conversation({nat:'AR'},1)]);
  training.team=old;
 }
 for(let i=1;i<rows.length;i++)if(i!==5)ok(rows[i][5]>rows[i-1][5],'training delta');
 return rows;
}));
console.log(await p.evaluate(()=>{
 reset(original);const G=g(),out=[];
 for(const n of [0,1,2,3,4]){
  const country=Object.keys(WINTER_BREAK_WEEKS).find(k=>WINTER_BREAK_WEEKS[k]===n);
  if(!country)continue;
  const id='neutral'+n;G.leagues[id]={country};const matchdays=Array.from({length:34},(_,i)=>({matchday:i+1}));
  G.schedule[id]={matchdays};ensureScheduleDates(id);
  const gap=(Date.parse(matchdays[17].date)-Date.parse(matchdays[16].date))/86400000;
  ok(gap===7*(n+1),'winter');out.push([country,n,gap,matchdays[0].date,matchdays.at(-1).date]);
 }
 const d='2026-07-07';
 G.intl={user:{nat:'DE'},windows:[{d:[d,'2026-07-10'],fx:[[['ES','DE']],[['ES','FR']]]}]};
 ok(nationalDay(d)&&!nationalDay('2026-07-10'),'national');return out;
}));
}finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

