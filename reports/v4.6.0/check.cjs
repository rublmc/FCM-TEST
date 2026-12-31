const fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
const engine=process.argv[2],b=await require(process.env.PW||'playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:process.env.WK?{executablePath:process.env.WK}:{});
try{
const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844}}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
p.on('dialog',d=>d.accept());p.setDefaultTimeout(9000);
await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.6.0/kernel.js','utf8')+
'\nObject.assign(window,{g:()=>GameState,c:clubOps,core,y:getCurrentSeasonEndYear,team:getClubPlayers,club:managedClub,n:()=>activeNegotiation,settle:settleSponsorsAtSeasonEnd,expire:processStaffContractsAtSeasonEnd,rem:refreshManagerReminders});'}));
await p.goto('http://127.0.0.1:8460/test-v4600/');await p.waitForSelector('[data-action=career]');
await p.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input type=file id=pack>'));
await p.setInputFiles('#pack','fixtures/v2.3.0/neutral-database.zip');
await p.evaluate(async()=>{
 await core.install(document.querySelector('#pack').files[0],'database');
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
await p.evaluate(()=>{
 for(const r of c.staff()){
 if(!r.employee){c.decide('staff',r.offers[0].id);offer()}
 ok(g().staff[r.id],r.id);g().staff[r.id].untilYear=y();
 }
 c.decide('cancel');location.hash='home'
});
const go=async hash=>{await p.evaluate(h=>location.hash=h,hash);await p.waitForTimeout(180)};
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
 const end=y(),p=team()[0];p.age=27;p.loanFrom=null;p.pendingMove=null;
 for(const left of [0,1,2]){
 p.contractUntil=end+left;c.decide('contract',p.id);const before=club().budget;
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
 c.decide('staff-fire','cook');ok(!g().staff.cook,'fire');return {dues}
}));
assert.deepEqual(errors,[]);
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
