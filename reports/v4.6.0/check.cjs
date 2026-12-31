const fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
const engine=process.argv[2],b=await require(process.env.PW||'playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:process.env.WK?{executablePath:process.env.WK}:{});
try{
const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844}}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
p.on('dialog',d=>d.accept());p.setDefaultTimeout(30000);
await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.6.0/kernel.js','utf8')+
'\nObject.assign(window,{g:()=>GameState,c:clubOps,core,y:getCurrentSeasonEndYear,team:getClubPlayers,club:managedClub,n:()=>activeNegotiation,settle:settleSponsorsAtSeasonEnd,expire:processStaffContractsAtSeasonEnd,rem:refreshManagerReminders});'}));
await p.goto('http://127.0.0.1:8460/test-v4600/');await p.waitForSelector('[data-action=career]');
await p.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input type=file id=pack>'));
await p.setInputFiles('#pack','fixtures/v2.3.0/neutral-database.zip');
await p.evaluate(async()=>{
 await core.install(document.querySelector('#pack').files[0],'database');document.querySelector('#pack').remove();
 let seed=4600;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const d=core.prepare(0);await d.create('Test',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 window.ok=(x,m)=>{if(!x)throw Error(m)};
 window.offer=(fields={},res=.01)=>{
 n().reservation=res;
 const v=Object.fromEntries(c.negotiation().form.map(f=>[f.key,String(fields[f.key]??f.initial)]));
 c.submit(v);c.submit(v);
 };
 location.hash='market/Personal';
});
const shot=async label=>{await p.waitForTimeout(170);if(engine==='chromium')await p.screenshot({path:'/tmp/qa460-'+label+'.png',fullPage:true})};
if(process.argv[3]==='wallet')await p.evaluate(()=>window.walletTest=true);
await p.evaluate(()=>{
 if(window.walletTest)return;
 for(const r of c.staff()){
 if(!r.employee){c.decide('staff',r.offers[0].id);offer()}
 ok(g().staff[r.id],r.id);g().staff[r.id].untilYear=y();
 }
 c.decide('cancel');location.hash='home'
});
const go=async hash=>{await p.evaluate(h=>location.hash=h,hash);await p.waitForTimeout(180)};
if(process.argv[3]==='wallet'){
 const click=async key=>p.locator('[data-action^="club:'+key+':"]').first().click();
 const visit=async tab=>go('wealth/'+tab);
 console.log(await p.evaluate(async()=>{
 const w=g().career.wallet;
 ok(w.cash===0,'new');const k=await import('./wealth.js');
 const before=club().budget;g().coach.salary=120000;
 const step=d=>{k.accrue(g(),d);g().meta.currentDate=d};
 step('2026-08-01');step('2026-08-01');const partial=w.cash;
 step('2026-08-16');g().coach.salary=240000;step('2026-09-01');
 ok(w.cash-partial===15161&&before===club().budget,'split '+[w.cash,partial]);
 w.cash=3850000;club().budget=12400000;
 return {partial,size:JSON.stringify(w).length}
 }));
 await visit('Übersicht');await shot('05');
 for(const [i,t] of ['Immobilien','Fahrzeuge','Luxusgegenstände'].entries()){
 await visit(t);await shot('0'+(i+6));await click('asset');
 if(!i){await shot('09');await p.selectOption('[data-setting=club-private-bid]','90');await click('buy');await p.waitForSelector('#bid-result:not(:empty)');await p.selectOption('[data-setting=club-private-bid]','100')}
 await click('buy');await p.waitForTimeout(250);
 if(!i){await click('asset');await p.selectOption('[data-setting=club-private-use]','Vermietet');await click('use');await p.waitForTimeout(200);await shot('10')}
 }
 await visit('Kontoauszüge');await shot('11');
 await p.selectOption('[data-setting=club-private-type]','Fahrzeuge');
 assert.equal(await p.locator('#content .panel-body .list-row').count(),1);
 await p.evaluate(()=>{g().career.wallet.cash=3850000});
 await visit('Verein unterstützen');await p.fill('#aid-amount','500000');await shot('12');
 await click('aid');await click('support');await p.waitForTimeout(250);
 console.log(await p.evaluate(async()=>{
 const w=g().career.wallet;ok(w.cash===3350000&&club().budget===12900000&&g().finance.incomeItems.managerAid===500000,'support');
 ok(w.assets.length===3&&w.assets[0].use==='Vermietet','assets');
 const before=JSON.stringify(w);await core.save();const start=performance.now();await core.open(core.current);
 ok(before===JSON.stringify(g().career.wallet),'reload');return {load:performance.now()-start,size:before.length}
 }));
 await shot('13');
 for(const width of [320,375,390,430,1280]){
 await p.setViewportSize({width,height:850});
 for(const t of ['Übersicht','Immobilien','Fahrzeuge','Luxusgegenstände','Kontoauszüge','Verein unterstützen','staff','sponsor']){
 await go(t==='staff'?'market/Personal':t==='sponsor'?'sponsor/Verträge':'wealth/'+t);
 const bad=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('#content button,#content .amount')].filter(el=>el.scrollWidth>el.clientWidth+2&&el.clientWidth).map(el=>el.textContent.slice(0,20))]);
 assert.deepEqual(bad,[0],width+' '+t+' '+bad);
 }}
 console.log('widths OK');
 await visit('Fahrzeuge');await click('asset');await click('sell');await p.locator('#dialog button').first().click();await p.waitForTimeout(300);
 assert.equal(await p.evaluate(()=>g().career.wallet.assets.length),3);
 await click('asset');await click('sell');await click('sell');await p.waitForTimeout(250);
 assert.equal(await p.evaluate(()=>g().career.wallet.assets.length),2);
 assert.deepEqual(errors,[]);return
}
await go('market/Personal');await shot('01');
await p.locator('[data-action="club:staff-renew:co"]').click();await shot('02');
console.log(await p.evaluate(()=>{
 const end=y();g().meta.currentDate=end+'-06-01';rem();
 for(const r of c.staff()){
 const s=g().staff[r.id],old=JSON.stringify(s);
 c.decide('staff-renew',r.id);c.decide('cancel');ok(old===JSON.stringify(s),'cancel');
 c.decide('staff-renew',r.id);offer({'nego-staff-years':2,'nego-staff-salary':1.1});
 ok(g().staff[r.id]===s&&s.untilYear===end+2&&s.salary===Math.round(JSON.parse(old).salary*1.1/10000)*10000,r.id+' '+n().status);
 }
 expire(end);rem();ok(c.staff().every(r=>r.employee),'expired');
 return [c.staff().length,g().managerReminders.clubs[g().activeClubId].items.staff.status]
}));
await go('home');await go('market/Personal');await shot('03');
console.log(await p.evaluate(()=>{
 const emp=g().staff.cook,old=JSON.stringify(emp);c.decide('staff-renew','cook');
 for(let i=0;i<3&&n().status==='open';i++)offer({},1000);
 ok(n().status==='aborted'&&JSON.stringify(emp)===old,'staff rejection');c.decide('cancel');
 const end=y(),p=team()[0];p.age=27;p.loanFrom=null;p.pendingMove=null;
 for(const key of ['pendingMove','loanFrom']){
 p[key]='other';let refused=false;try{c.decide('contract',p.id)}catch{refused=true}
 ok(refused,key);p[key]=null}
 for(const left of [0,1,2]){
 p.contractUntil=end+left;c.decide('contract',p.id);const before=club().budget;
 ok(c.negotiation().form[0].options[1][1].includes(String(end+left+2)),'preview');
 offer({'nego-years':2,'nego-bonus':250000});
 ok(p.contractUntil===end+left+2&&before-club().budget===250000,'player '+n().status)}
 p.age=35;c.decide('contract',p.id);ok(c.negotiation().form[0].options.length===2,'age');
 c.decide('cancel');c.decide('coach');const base=Math.max(end,g().coach.untilYear);offer({'nego-coach-years':1});ok(g().coach.untilYear===base+1,'coach');
 for(const r of c.sponsors().slots){
 if(!r.deal){c.decide('sponsor',r.id,r.offers[0].id);offer()}
 const d=g().sponsors[r.id];d.untilYear=end+1;const fee=d.perMatch;
 c.decide('sponsor-renew',r.id);offer({'nego-sp-years':2});ok(d.renewal?.untilYear===end+3&&d.perMatch===fee,'sponsor '+r.id);
 }
 c.decide('cancel');return [p.contractUntil,base+1]
}));
await go('sponsor/Verträge');await shot('04');
console.log(await p.evaluate(async()=>{
 const end=y(),amount=()=>club().budget,old=amount(),dues=c.sponsors().slots.reduce((a,r)=>a+r.deal.renewal.signOnBonus,0);
 await core.save();await core.open(core.current);
 settle(end,false);ok(amount()===old,'early');settle(end+1,false);settle(end+1,false);
 ok(amount()===old+dues&&c.sponsors().slots.every(r=>!r.deal.renewal&&r.deal.untilYear===end+3),'payment '+[amount(),old,dues]);
 const pay=g().coach.salary,until=g().coach.untilYear;c.decide('coach');
 if(n()?.status==='open'){offer({},1000);ok(g().coach.salary===pay&&g().coach.untilYear===until,'coach failure')}
 c.decide('staff-fire','cook');ok(!g().staff.cook,'fire');return {dues}
}));
await p.evaluate(()=>{window.showSaveFilePicker=undefined});
const download=p.waitForEvent('download');
const before=await p.evaluate(async()=>{await core.save();const w=JSON.stringify(g().career.wallet);ok(await core.export(core.current,()=>true),'export');return w});
const raw=fs.readFileSync(await(await download).path(),'utf8');
assert.equal(await p.evaluate(async raw=>{const id=await core.import(new File([raw],'Neutral.json'));ok(id&&id!==core.current,'copy');await core.open(id);return JSON.stringify(g().career.wallet)},raw),before);
console.log('JSON OK');assert.deepEqual(errors,[]);
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
