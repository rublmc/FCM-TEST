const fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
const engine=process.argv[2],b=await require(process.env.PW||'playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:process.env.WK?{executablePath:process.env.WK}:{});
try{
const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844}}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
p.on('dialog',d=>d.accept());p.setDefaultTimeout(90000);
await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.7.0/kernel.js','utf8')+
'\nObject.assign(window,{g:()=>GameState,c:clubOps,core,y:getCurrentSeasonEndYear,team:getClubPlayers,club:managedClub,n:()=>activeNegotiation,settle:settleSponsorsAtSeasonEnd,expire:processStaffContractsAtSeasonEnd,rem:refreshManagerReminders});'}));
await p.goto('http://127.0.0.1:8470/test-v4700/');await p.waitForSelector('[data-action=career]');
await p.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input type=file id=pack>'));
await p.setInputFiles('#pack','fixtures/v2.3.0/neutral-database.zip');
await p.evaluate(async()=>{
 await core.install(document.querySelector('#pack').files[0],'database');document.querySelector('#pack').remove();
 let seed=4700;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const d=core.prepare(0);await d.create('Test',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 window.ok=(x,m)=>{if(!x)throw Error(m)};
 window.offer=(fields={},res=.01)=>{
 n().reservation=res;
 const v=Object.fromEntries(c.negotiation().form.map(f=>[f.key,String(fields[f.key]??f.initial)]));
 c.submit(v);c.submit(v);
 };
 location.hash='market/Personal';
});
const action=a=>p.locator('[data-action="'+a+'"]').first().click({timeout:45000});
const wait=()=>p.waitForTimeout(250);
const shot=async label=>{await wait();console.log(label);if(engine==='chromium'&&process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+label+'.jpg',quality:82,fullPage:true})};
const go=async h=>{await p.evaluate(h=>location.hash=h,h);await wait()};
const wealth=t=>go('wealth/'+t),me=t=>go('manager/'+t);
const confirm=async()=>{await action('personal:confirm');await wait()};
await p.evaluate(async()=>{
 const w=g().career.wallet;w.cash=3200000;
 const {accrue}=await import('./wealth.js');
 accrue(g(),'2026-09-10');g().meta.currentDate=w.cursor;
});
await wealth('Festgeld');await shot('02-Angebote');
await action('personal:deposit:2');await p.fill('#personal-count','1000000');await action('personal:review:deposit');await confirm();
assert.equal(await p.evaluate(()=>c.personal().p.deposits[0].interest),30000);
await shot('03-Anlage');
await wealth('Aktienmarkt');await shot('04-Markt');
await p.selectOption('[data-setting=personal-sector]','Energie');await wait();assert.equal(await p.locator('[data-action^="personal:stock:"]').count(),2);
await action('personal:stock:2');await p.selectOption('[data-setting=personal-period]','4');
assert(await p.locator('#series svg').count());await shot('05-Verlauf');
await p.fill('#personal-count','100');await action('personal:review:purchase');await shot('06-Kauf');await confirm();
await wealth('Mein Depot');await p.locator('#content summary').first().click();await shot('07-Depot');
await wealth('Persönliche Sponsoren');await shot('08-Sponsoren');await action('personal:partner:0');await shot('09-Verhandlung');
await action('personal:review:partner');await confirm();
await wealth('Spenden');await shot('10-Spenden');await action('personal:donate:3');await p.fill('#personal-count','350');await action('personal:review:donate');await confirm();
for(const [tab,id,file] of [['Trainerlehrgänge','course','11-Lehrgang'],['Sprachkurse','language','12-Sprache']]){
 await me(tab);await p.locator('#content summary').first().click();await shot(file);await action('personal:'+id+':0');await confirm();
}
await me('Karriereerfolge');await shot('13-Erfolge');await me('Trainerprofil');await shot('14-Profil');
await wealth('Übersicht');await shot('01-Vermögen');
await action('shortcuts');await p.locator('[data-shortcut]').first().selectOption('wealth/Mein Depot');await shot('15-Schnellaktionen');await action('save-shortcuts');await p.waitForSelector('#dialog',{state:'hidden'});
await p.locator('.shortcuts a').first().click();await wait();assert((await p.innerText('#content')).includes('Anschaffung'));
const issues=[];
for(const width of [320,375,390,430,1280]){
 await p.setViewportSize({width,height:844});
 for(const tab of ['wealth/Übersicht','wealth/Aktienmarkt','wealth/Festgeld','wealth/Mein Depot','wealth/Persönliche Sponsoren','wealth/Spenden','manager/Trainerprofil','manager/Karriereerfolge','manager/Sprachkurse','manager/Trainerlehrgänge']){
 await go(tab);
 const bad=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('#content button,#content dd,.shortcuts a')].filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2).map(n=>n.tagName+' '+n.innerText.slice(0,22)));
 if(bad.length)issues.push([width,tab,bad.slice(0,3)]);
 }
}
console.log('overflow',JSON.stringify(issues));
await p.setViewportSize({width:390,height:844});await me('Trainerprofil');
const before=await p.evaluate(async()=>{
 const a=c.personal();ok(a.p.sponsors.length===1&&a.p.courses.length===2&&a.p.donations===350&&a.p.stocks[2].qty===100,'holdings');
 await core.save();const w=JSON.stringify(g().career.wallet);await core.open(core.current);ok(w===JSON.stringify(g().career.wallet),'reload');ok(core.profile().shortcuts[0]==='wealth/Mein Depot','order');return w
});
await action('personal:retire');await p.keyboard.press('Escape');await wait();assert(!await p.evaluate(()=>core.retired));
await action('personal:retire');await action('personal:last');await action('personal:final');
await p.waitForSelector('#dialog',{state:'hidden',timeout:90000});await shot('16-Abschluss');await p.setViewportSize({width:1280,height:844});assert(await p.locator('#main').evaluate(el=>el.clientWidth>900));
await go('home');assert((await p.innerText('#app')).includes('Abschlussbilanz'));
const download=p.waitForEvent('download',{timeout:90000});
await p.evaluate(async()=>{window.showSaveFilePicker=undefined;await core.export(core.current,()=>true)});
const raw=fs.readFileSync(await(await download).path(),'utf8');
await p.evaluate(async({raw,before})=>{
 const id=await core.import(new File([raw],'Neutral.json'));ok(id&&id!==core.current,'copy');await core.open(id);
 ok(core.retired,'retired');const a=JSON.parse(before);a.personal.retired=a.personal.retiredAt=a.cursor;
 ok(JSON.stringify(a)===JSON.stringify(g().career.wallet),'json');
 const d=core.prepare(0);await d.create('Neu',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 ok(!core.retired&&!c.personal().p.deposits.length&&!c.wealth().cash,'fresh');
},{raw,before});
assert.deepEqual(errors,[]);assert.deepEqual(issues,[]);console.log('OK');
}finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
