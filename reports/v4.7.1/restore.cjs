const fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
const engine=process.argv[2],b=await require(process.env.PW||'playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:process.env.WK?{executablePath:process.env.WK}:{});
try{
const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844}}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
p.on('dialog',d=>d.accept());p.setDefaultTimeout(90000);
await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.7.1/kernel.js','utf8')+
'\nObject.assign(window,{g:()=>GameState,c:clubOps,core,y:getCurrentSeasonEndYear,players:getClubPlayers,team,m:matchOps,staffCourse,absenceOn,educationClock,getCurrentGameDate,getRotationSuggestions,maybeShowWeekPlan,maybeShowMatchPrep,getNextUserEvent,startFromMatchPreparation,stopLiveTickerTimer,live:()=>liveMatchState,club:managedClub,n:()=>activeNegotiation,settle:settleSponsorsAtSeasonEnd,expire:processStaffContractsAtSeasonEnd,rem:refreshManagerReminders});'}));
await p.goto('http://127.0.0.1:8471/test-v4701/');await p.waitForSelector('[data-action=career]');
await p.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input type=file id=pack>'));
await p.setInputFiles('#pack','fixtures/v2.3.0/neutral-database.zip');
await p.evaluate(async()=>{
 await core.install(document.querySelector('#pack').files[0],'database');document.querySelector('#pack').remove();
 let seed=4701;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const d=core.prepare(0);await d.create('Test',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 window.ok=(x,m)=>{if(!x)throw Error(m)};
});
p.on('console',m=>{if(m.text().startsWith('absence'))console.log(m.text())});
const before=await p.evaluate(async()=>{
const G=g(),cash=G.career.wallet.cash;
for(const role of ['co','fitness','scout'])G.staff[role]={role,id:'neutral-'+role,name:'Test',quality:2,untilYear:2030,salary:5000};
const fee=club().budget;
for(const role of ['co','fitness','scout']){
 const token=staffCourse(role).token;
 for(let i=0;i<2;i++){
 let success=true;try{c.staffEnroll(role,token)}catch{success=false}
 ok(success===(role!=='scout'&&!i),'limit');
 }
}
ok(G.career.wallet.cash===cash&&club().budget===fee-5000,'fee');
const date=G.meta.currentDate;
const next=m.suggest('sponsor','pm');ok(next&&m.addAgenda(next[0],'sponsor',null,next[1]),'date');
const stat=()=>[g().staff.co.workshop,g().staff.fitness.workshop,g().agenda.map(a=>[a.id,a.iso,a.slot]),g().career.wallet.cash,club().budget];
window.stat=stat;
const rows=[];
for(let y=2027;y<2057;y++){
 let count=0;for(let i=0;i<300;i++){
 const iso=new Date(Date.UTC(y,0,i+1)).toISOString().slice(0,10);
 if(absenceOn(iso))count++;
 }
 rows.push(count);
}
console.log('absence',rows.join(','));await core.save();return stat();
});
const download=p.waitForEvent('download',{timeout:90000});
await p.evaluate(async()=>{window.showSaveFilePicker=undefined;await core.export(core.current,()=>true)});
const raw=fs.readFileSync(await(await download).path(),'utf8');
assert(!raw.includes('data:image/webp'));
const after=await p.evaluate(async raw=>{
 const id=await core.import(new File([raw],'Neutral.json'));ok(id&&id!==core.current,'copy');await core.open(id);
 return stat();
},raw);
assert.deepEqual(before,after);
console.log('JSON OK',engine);
await p.evaluate(()=>location.hash='settings');await p.click('[data-action=settings-open]');
await p.waitForTimeout(500);await p.reload();await p.waitForSelector('[data-action=career],.prefs,[data-route=home]');
await p.evaluate(()=>location.hash='settings');await p.waitForSelector('.prefs');
assert.equal(await p.locator('.prefs:not([open])').count(),0);
console.log('Settings OK');assert.deepEqual(errors,[]);
}finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

