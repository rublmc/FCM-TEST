const fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
const engine=process.argv[2],b=await require(process.env.PW||'playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:process.env.WK?{executablePath:process.env.WK}:{});
try{
const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844}}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
p.on('dialog',d=>d.accept());p.setDefaultTimeout(90000);
await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.9.1/kernel.js','utf8')+
'\nObject.assign(window,{g:()=>GameState,ensureScheduleDates,WINTER_BREAK_WEEKS,nationalDay,reset:v=>GameState=structuredClone(v),c:clubOps,core,y:getCurrentSeasonEndYear,players:getClubPlayers,team,m:matchOps,agendaConflict,reschedule,processAgenda,processTrainingDays,TRAINING_UNITS,ensureTrainingInitialized,conversation,storeSet,SETTINGS_KEY,getSettings,educationClock,getCurrentGameDate,getRotationSuggestions,maybeShowWeekPlan,maybeShowMatchPrep,getNextUserEvent,startFromMatchPreparation,stopLiveTickerTimer,live:()=>liveMatchState,club:managedClub,n:()=>activeNegotiation,settle:settleSponsorsAtSeasonEnd,expire:processStaffContractsAtSeasonEnd,rem:refreshManagerReminders});'}));
await p.goto('http://127.0.0.1:4811/test-v4901/');await p.waitForSelector('[data-action=career]');
await p.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input type=file id=pack>'));
await p.setInputFiles('#pack','fixtures/v2.3.0/neutral-database.zip');
await p.evaluate(async()=>{
 await core.install(document.querySelector('#pack').files[0],'database');document.querySelector('#pack').remove();
 let seed=4701;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const d=core.prepare(0);await d.create('Test',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 window.ok=(x,m)=>{if(!x)throw Error(m)};
});
console.log(await p.evaluate(async()=>{
const G=g();G.meta.phase='season';G.meta.currentDate=getCurrentGameDate();team.tactic('auto');
for(const a of players())a.fit=G.tactics.lineup.includes(a.id)?30:100;
storeSet(SETTINGS_KEY,JSON.stringify({...getSettings(),coLineup:true,coRoles:true,weekPlan:'co'}));
ok(getSettings().coLineup,'co');
const t=G.tactics,orig=structuredClone(t),{rotations:R,rotationToken:T}=m.prep();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const reject=ids=>{let caught=false;try{m.rotation(T,ids)}catch{caught=true}ok(caught,'conflict')};
reject([]);reject([0,0]);ok(same(orig,t),'reject');
[t.lineup[1],t.lineup[2]]=[t.lineup[2],t.lineup[1]];const changed=structuredClone(t);
reject([0]);ok(same(t,changed),'manual');Object.assign(t,structuredClone(orig));
for(const count of [2,R.length]){
 Object.assign(t,structuredClone(orig));
 m.rotation(T,R.slice(0,count).map((_,i)=>i));
 const expected=orig.lineup.slice();for(const r of R.slice(0,count))expected[r.slot]=r.inId;
 ok(same(expected,t.lineup)&&t.bench.length===10&&same(orig.customCoords,t.customCoords),'selection');
}
const ids=t.lineup.slice();await core.save();await core.open(core.current);
maybeShowWeekPlan();maybeShowMatchPrep(getNextUserEvent());startFromMatchPreparation();stopLiveTickerTimer();
const denied=await core.saveBeforeAppUpdate().then(()=>false,e=>e.message.includes('Spiel'));ok(denied,'live update must be blocked');
ok(same(ids,live().initialLineup),'kickoff auto');return ['OK',R.length];
}));
}finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
