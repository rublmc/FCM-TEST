p.setDefaultTimeout(9000);
const snap=async(name,sel)=>{
 if(engine==='chromium')await p.locator(sel).first().screenshot({path:__dirname+'/../reports/v4.9.2/screens/'+name+'.jpg',quality:90});
};
const check=async live=>{
 for(const width of [320,375,430,1280,390]){
  await p.setViewportSize({width,height:844});
  const result=await p.evaluate(live=>{
   const els=[...document.querySelectorAll('.team-pitch .shirt-player')],r=els.map(e=>e.getBoundingClientRect());
   ok(els.length===11&&document.querySelectorAll('.bench-table').length>0,'pitch');
   ok(document.documentElement.scrollWidth<=innerWidth,'width');
   const t=team.tactics();
   const values=els.map((el,i)=>{
    const a=r[i];
    ok(!r.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top),'overlap '+i+' '+innerWidth);
    const id=t.lineup[i],f=live?getLiveStamina(id):t.squad.find(x=>x.id===id).fitness;
    ok(el.querySelector('.condition').textContent==='Fit. '+Math.round(f)+' %','fitness '+i);
    for(const node of el.querySelectorAll('small'))ok(node.scrollWidth<=node.clientWidth+1,'overflow '+node.textContent+' '+innerWidth);
    return Math.round(f);
   });
   ok(document.querySelector('.bench-table').children.length===10,'bench');
   if(!live)ok(document.querySelectorAll('.bench-table')[1].children.length===t.stands.length,'stands');
   return values;
  },live);
  if(width===390)console.log(engine,live,result);
 }
};
await p.evaluate(()=>{
 const G=g();team.tactic('auto');const t=G.tactics;
 const xi=t.lineup.map(id=>players().find(p=>p.id===id));
 xi.forEach((v,i)=>v.fit=[90,89,75,74,50,49,100,95,84,93,97][i]);
 xi[3].name='Maximilian Musterhausen-Schwarz';xi[3].posL=['OM','LA'];
 const s=players().filter(p=>!t.lineup.includes(p.id)&&!t.bench.includes(p.id));
 if(s.length)s[0].injuredMatches=3;if(s.length>1)s[1].suspendedMatches=2;
 console.log('stands',s.length);
 location.hash='tactics/Aufstellung';
});
await p.waitForSelector('.team-pitch');await check(false);
await snap('startelf','.team-pitch');await snap('bank','.team-workspace .panel:has([data-action^="pick-slot:bench"])');await snap('tribuene','.team-workspace .panel:has([data-action^="pick-slot:stands"])');
await p.evaluate(()=>{
 const G=g();G.meta.phase='season';G.meta.currentDate=getCurrentGameDate();
 maybeShowWeekPlan();maybeShowMatchPrep(getNextUserEvent());startFromMatchPreparation();stopLiveTickerTimer();
 if(live().phase==='PREMATCH')startMatchFromPrematch();stopLiveTickerTimer();
 window.runTo=n=>{for(let i=0;i<60&&live().phase==='FIRST_HALF'&&live().minute<n;i++){live().isPaused=false;tickLiveMatchday(true)}};
 runTo(23);
});
await p.waitForTimeout(500);
const refresh=async()=>{await p.evaluate(()=>{location.hash='live/Aufstellungen';window.dispatchEvent(new CustomEvent('fcm-match',{detail:{}}))});await p.waitForTimeout(400)};
await refresh();await p.waitForSelector('.live-team .team-pitch');await check(true);await snap('live','.live-team .team-pitch');
await p.evaluate(()=>{
 const t=g().tactics,b=t.bench.findIndex(id=>id&&players().find(p=>p.id===id).pos!=='TW'),id=t.bench[b];
 live().isPaused=true;
 performPlayerSwap({zone:'pitch',index:6,playerId:t.lineup[6]},{zone:'bench',index:b,playerId:id});
 ok(t.lineup[6]===id&&new Set(t.lineup).size===11,'sub');
});
await refresh();await check(true);
await p.evaluate(()=>{runTo(50);ok(live().phase==='HALFTIME','half')});await refresh();await check(true);await snap('halbzeit','.live-team');assert.deepEqual(errors,[]);
