p.setDefaultTimeout(45000);
const d=await p.evaluate(()=>{
 const G=g();G.staff.co={id:'co1',name:'QA Co',quality:3,untilYear:2030};G.staff.scout={id:'sc1',name:'QA Scout',quality:3,untilYear:2030};
 const iso=new Date(Date.parse(G.meta.currentDate)+86400000).toISOString().slice(0,10);
 ok(m.addAgenda(iso,'press',null,'am')&&m.addAgenda(iso,'sponsor',null,'pm'),'daytime');
 ok(m.suggest('coachtalk','pm').join()===[iso,'ev'].join(),'suggest');
 location.hash='calendar/Woche';return iso;
});
const ev=p.locator('[data-action="match-day:'+d+':ev"]');
await ev.waitFor();
const widths=[320,375,430,1280,390];
async function geometry(){
 for(const width of widths){
  await p.setViewportSize({width,height:844});
  const bad=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.halves button,dialog[open],dialog[open] button')].filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.tagName+' '+n.textContent.slice(0,30)));
  assert.deepEqual(bad,[],String(width)+' '+bad);
 }
}
await geometry();
const snap=async(name,l)=>{if(engine==='chromium')await l.screenshot({path:'reports/v4.10.0/screens/'+name+'.png'})};
await ev.click();const picker=p.locator('[data-match-change=agendaType]');
await picker.selectOption('coachtalk');
await p.locator('[data-action^="match-agenda-add"]').waitFor();await geometry();
await p.locator('[data-action^="match-agenda-add"]').scrollIntoViewIfNeeded();await snap('abend',p.locator('dialog[open]'));
await p.locator('[data-action^="match-agenda-add"]').click();
const actions=a=>p.locator('[data-action^="match-'+a+':"]');
await actions('move').nth(2).waitFor();
await p.evaluate(()=>document.querySelector('dialog[open]').close());
await p.evaluate(()=>document.querySelector('.panel:has(.week-row)').scrollIntoView());if(engine==='chromium')await p.screenshot({path:'reports/v4.10.0/screens/woche.png'});
await ev.click();await actions('move').last().click();
const tomorrow=new Date(Date.parse(d)+86400000).toISOString().slice(0,10);
await p.fill('#new-day',tomorrow);await actions('moved').click();
assert(await p.evaluate(iso=>g().agenda.some(a=>a.slot==='ev'&&a.iso===iso),tomorrow));
await actions('agenda-remove').first().click();
await p.evaluate(()=>document.querySelector('dialog[open]').close());
console.log(await p.evaluate(async iso=>{
 const G=g();ok(G.agenda.length===2,'cancel');
 ok(m.addAgenda(iso,'coachtalk',null,'ev'),'rebuilt');
 ok(!m.addAgenda(iso,'sponsortalk',null,'ev'),'conflict');
 ok(m.addAgenda(iso,'scouting',null,'ev'),'parallel');
 ok(G.agenda.length===4,'4 events');
 ok(getUpcomingOverview(5,20).some(a=>a.text.includes('Abends')),'overview');
 const today=G.meta.currentDate;processAgenda(today,today);
 ok(G.agenda.every(a=>a.reminded),'reminders');
 const raw=JSON.stringify(G.agenda);await core.save();await core.open(core.current);ok(JSON.stringify(g().agenda)===raw,'reload');
 return 'book, move, cancel, parallel, reminder, reload';
},d));
for(const tab of ['Monat','Termine']){
 await p.evaluate(t=>location.hash='calendar/'+t,tab);await p.waitForTimeout(300);
 await geometry();
}
const download=p.waitForEvent('download');await p.evaluate(async()=>{window.showSaveFilePicker=undefined;await core.export(core.current,()=>true)});
const raw=fs.readFileSync(await(await download).path(),'utf8');
console.log(await p.evaluate(async raw=>{
 const entries=JSON.parse(JSON.parse(raw).save).agenda;
 const id=await core.import(new File([raw],'Copy.json'));ok(id,'import');await core.open(id);
 ok(JSON.stringify(entries)===JSON.stringify(g().agenda)&&entries.some(a=>a.slot==='ev'),'export');
 return entries.map(x=>x.slot);
},raw));
assert.deepEqual(errors,[]);
