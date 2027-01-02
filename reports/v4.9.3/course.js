p.setDefaultTimeout(45000);
await p.evaluate(()=>{g().career.wallet.cash=100000;location.hash='manager/Sprachkurse'});
for(const [tab,k] of [['Sprachkurse','language'],['Trainerlehrgänge','course']]){
 await p.evaluate(tab=>location.hash='manager/'+tab,tab);
 const start=p.locator('[data-action^="personal:'+k+':"]').first();
 await start.waitFor({state:'attached'});
 await start.evaluate(n=>{for(let a=n;a;a=a.parentElement)if(a.tagName==='DETAILS')a.open=true});
 await start.click();
 await p.selectOption('[data-setting=personal-half]','2');
 await p.click('[data-action="personal:review:'+k+'"]');
 assert.match(await p.locator('dialog[open]').innerText(),/Abends/);
 await p.click('[data-action="personal:confirm"]');
}
console.log(await p.evaluate(async()=>{
 const w=g().career.wallet,cs=w.personal.courses;
 ok(cs.length===2&&cs.every(a=>a.visit.slot==='ev')&&cs[0].visit.iso!==cs[1].visit.iso,'parallel courses');
 const first=cs[0].visit.iso,cash=w.cash;
 g().intl.user={nat:'DE'};g().intl.windows.push({d:[first,first],fx:[[['ES','DE']],[]]});
 ok(agendaConflict(first,'ev','press').blocked,'national');
 attend(first);ok(cs[0].visit.iso>first&&w.cash===cash,'moved free');
 const dates=cs.map(a=>a.visit.iso);
 await core.save();await core.open(core.current);ok(g().career.wallet.personal.courses.every((a,i)=>a.visit.iso===dates[i]),'reload');
 return dates;
}));
assert.deepEqual(errors,[]);
