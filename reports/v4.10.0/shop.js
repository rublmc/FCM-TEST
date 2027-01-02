p.setDefaultTimeout(18000);
async function view(hash,sel,name){
 await p.evaluate(hash=>location.hash=hash,hash);
 await p.waitForSelector(sel,{state:"attached"});
 for(const width of [320,375,430,1280,390]){
  await p.setViewportSize({width,height:844});
  const bad=await p.evaluate(()=>[...document.querySelectorAll('.kit-grid, .kit-grid button, .kit-fields, .kit-stat,#studio,html')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+1).map(el=>el.className+' '+el.scrollWidth+'/'+el.clientWidth));
  assert.deepEqual(bad,[],hash+' '+width+' '+bad.join());
 }
 if(engine==='chromium')await p.screenshot({path:'reports/v4.10.0/screens/'+name+'.jpg',quality:90});
}
console.log(await p.evaluate(()=>{
 const G=g(),id=G.activeClubId,d=G.meta.currentDate;
 G.sponsors.main={name:'Neutral Sport',untilYear:y(),renewal:{name:'Später'}};
 const w=kitLedger();
 ok(w.sales.versions.at(-1).brand==='Neutral Sport','active');
 G.sponsors.main={name:'Morgen',startISO:'2090-10-10',untilYear:y()+1};
 ok(outfit().brand==='','future');kitLedger();
 G.sponsors.main={name:'Club Test',untilYear:y()};kitLedger();
 ok(w.sales.versions[0].brand==='Neutral Sport','history');
 w.sales.earned=160000;kitClock(new Date(+new Date(d)+7*86400000).toISOString().slice(0,10),d);
 const saved=JSON.parse(JSON.stringify(w));
 ok(saved.sales.weeks.length===1,'week');team.tactic('auto');
 return [d,id,saved.sales.units];
}));
await view('sponsor/Trikots','#studio','atelier');
await p.locator('#studio summary').first().click();
await p.locator('[name=pattern]').first().selectOption('2');
await p.locator('[data-action="club:kits:apply"]').first().click();
await p.waitForFunction(()=>c.uniforms().sets[0].pattern===2);
await view('finance/Merchandising','.kit-stat','umsatz');
await p.evaluate(()=>{const G=g();G.meta.phase='season';G.meta.currentDate=getCurrentGameDate();maybeShowWeekPlan();maybeShowMatchPrep(getNextUserEvent())});
await view('prep','[data-action="match-kit:2"]','wahl');
await p.locator('[data-action="match-kit:2"]').first().click();
console.log(await p.evaluate(()=>{
 const q=m.kitPreview();
 ok((q.ownHome?q.i:q.j)===2,'manual');
 startFromMatchPreparation();stopLiveTickerTimer();
 const l=live().uniforms;ok(l&&l.key===q.key&&l.i===q.i&&l.j===q.j,'live '+JSON.stringify([q.key,l?.key,l?.i,l?.j]));
 ok(team.tactics().kits[0].primary===c.uniforms().sets[2].primary,'shirt');
 return l.key;
}));
assert.deepEqual(errors,[]);
