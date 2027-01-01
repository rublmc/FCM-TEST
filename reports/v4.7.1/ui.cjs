const fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
const engine=process.argv[2],b=await require(process.env.PW||'playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:process.env.WK?{executablePath:process.env.WK}:{});
try{
const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844}}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
p.on('dialog',d=>d.accept());p.setDefaultTimeout(90000);
await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.7.1/kernel.js','utf8')+
'\nObject.assign(window,{g:()=>GameState,c:clubOps,core,y:getCurrentSeasonEndYear,players:getClubPlayers,team,m:matchOps,educationClock,getCurrentGameDate,getRotationSuggestions,maybeShowWeekPlan,maybeShowMatchPrep,getNextUserEvent,startFromMatchPreparation,stopLiveTickerTimer,live:()=>liveMatchState,club:managedClub,n:()=>activeNegotiation,settle:settleSponsorsAtSeasonEnd,expire:processStaffContractsAtSeasonEnd,rem:refreshManagerReminders});'}));
await p.goto('http://127.0.0.1:8471/test-v4701/');await p.waitForSelector('[data-action=career]');
await p.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input type=file id=pack>'));
await p.setInputFiles('#pack','fixtures/v2.3.0/neutral-database.zip');
await p.evaluate(async()=>{
 await core.install(document.querySelector('#pack').files[0],'database');document.querySelector('#pack').remove();
 let seed=4701;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const d=core.prepare(0);await d.create('Test',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 window.ok=(x,m)=>{if(!x)throw Error(m)};
});
const dest='reports/v4.7.1/shots/';
fs.mkdirSync(dest,{recursive:true});
const shot=async label=>{if(engine==='chromium')await p.screenshot({path:dest+label+'.jpg',quality:81,fullPage:true})};
const go=async h=>{await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(300)};
await p.evaluate(()=>{let G=g();G.staff.co??={id:'co-testing',name:'Test',role:'co',quality:70,salary:5000,untilYear:2030};});
for(const [i,h] of ['calendar/Monat','calendar/Woche','calendar/Termine','manager/Trainerlehrgänge','manager/Sprachkurse','market/Personal','wealth/Immobilien','wealth/Luxusgegenstände','settings'].entries()){
 await go(h);
 if(i===5)await p.evaluate(()=>document.querySelector('[data-action="club:educate:co"]').closest('details').open=true);
 if(i===8){
  assert(await p.locator('.prefs').count());assert.equal(await p.locator('.prefs[open]').count(),0);
  await p.click('[data-action=settings-open]');assert.equal(await p.locator('.prefs:not([open])').count(),0);
 }
 await shot('view'+i);
 for(const width of [320,375,430,1280,390]){
  await p.setViewportSize({width,height:844});
  const excess=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  if(excess>1)console.log('OVERFLOW',h,width,excess);
 }
 console.log(h,await p.locator('#content').innerText().then(s=>s.slice(0,40).replaceAll('\n',' ')));
 if(i===0){
 await p.click('[data-action^="match-day:"]');
 await p.waitForTimeout(200);
 const l=p.locator('[data-match-change=agendaType]');
 if(await l.count()){await l.selectOption({index:1});await shot('booking')}
 await p.evaluate(()=>document.querySelector('dialog[open]')?.close());
 }
}
await go('home');await go('settings');assert(await p.locator('.prefs[open]').count());await p.click('[data-action=settings-close]');
await go('market/Personal');
await p.evaluate(()=>document.querySelector('[data-action="club:educate:co"]').closest('details').open=true);
await p.click('[data-action="club:educate:co"]');await p.click('[data-action="club:enroll:co"]');
console.log(await p.evaluate(()=>{
 const G=g(),a=G.staff.co;ok(a.workshop,'enrolled');const end=a.workshop.due;
 educationClock(end);educationClock(end);ok(a.education.length===1,'completion');
 G.meta.phase='season';G.meta.currentDate=getCurrentGameDate();team.tactic('auto');
 const t=G.tactics;for(const player of players())player.fit=t.lineup.includes(player.id)?30:100;
 G.captain.captainId=t.lineup[9];G.captain.viceId=t.lineup[1];
 return [a.education,end,getRotationSuggestions().length];
}));
await go('prep');await shot('rotation');
await p.setViewportSize({width:320,height:780});
const boxes=p.locator('input[data-rotation]');
assert((await boxes.count())>0);assert.equal(await p.locator('input[data-rotation]:checked').count(),0);
await p.click('[data-action=match-all]');assert.equal(await p.locator('input[data-rotation]:checked').count(),await boxes.count());
await p.click('[data-action=match-none]');await boxes.first().check();
const before=await p.evaluate(()=>m.prep().rotations[0]);await p.click('[data-action=match-rotation]');
console.log(await p.evaluate(async r=>{
 const G=g(),t=G.tactics;ok(t.lineup[r.slot]===r.inId,'selected');const ids=t.lineup.slice();
 await core.save();await core.open(core.current);ok(JSON.stringify(g().tactics.lineup)===JSON.stringify(ids),'reload');
 maybeShowWeekPlan();maybeShowMatchPrep(getNextUserEvent());startFromMatchPreparation();stopLiveTickerTimer();
 if(!live())return ['no live',!!getNextUserEvent()];
 live().isPaused=true;
 ok(JSON.stringify(live().initialLineup)===JSON.stringify(ids),'kickoff');
 return ['kickoff',ids.length,t.bench.length];
},before));
assert.deepEqual(errors,[]);
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

