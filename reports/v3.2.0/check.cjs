const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),crypto=require('crypto');
const engine=process.argv[2]||'chromium',base=process.env.BASE||'http://127.0.0.1:3000/',dir=__dirname+'/screens/';
const result={engine,dimensions:[],screens:[],errors:[]};
fs.mkdirSync(dir,{recursive:true});
function seed(old){Date.now=()=>1783339200000;let x=3100;Math.random=()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296);if(old)Math.random()}
async function test(browser){
 const ctx=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
 const old=await ctx.newPage();
 old.on('dialog',d=>{console.log('old',d.message());d.accept()});
 old.on('pageerror',e=>console.log('old',e.message));
 await old.goto(base+'test-v2303/start.html');
 await old.waitForSelector('#btn-new-game');
 await old.evaluate(async()=>{
  if(FCM_TEST_BUILD!=='2303')throw Error('wrong namespace');
  useCareerDatabase(buildFictionalDatabase(),FICTIONAL_DB_ID);
  Object.assign(GameState.meta,{managerName:'Michi',selectedCountry:'DE',playableCountries:null});
  resetCareerFields('fiction-bl1-1');
  await saveSlotAtomic('seed',encodeSaveState(GameState),GameState,{activate:true});
 });
 await old.addInitScript(seed,true);
 await old.goto(base+'test-v2303/index.html');
 await old.waitForFunction(()=>window.FCM_APP_LOADED,null,{timeout:12000});
 const legacy=await old.evaluate(async()=>{await saveGameNow();return storeGet(slotKey('seed'))});
 assert(legacy.length>1000000);console.log('legacy',legacy.length);
 const p=await ctx.newPage();p.setDefaultTimeout(7500);
 p.on('pageerror',e=>{result.errors.push(e.message);console.log(e)});
 p.on('response',r=>{if(r.status()>=400)result.errors.push(r.url())});
 p.on('dialog',d=>{console.log(d.message());d.accept()});
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
 await p.addInitScript(seed,false);
 await p.goto(base+'test-v3200/');
 const act=a=>p.locator('[data-action="'+a+'"]').first().click();
 const go=async r=>{await p.evaluate(r=>location.hash=r,r);await p.waitForSelector('[data-route="'+r+'"] #content>*')};
 const shot=async n=>{await p.evaluate(()=>document.fonts.ready);if(engine==='chromium'){await p.screenshot({path:dir+n+'.png'});result.screens.push(n)}};
 const core=fn=>p.evaluate(async body=>{const {core}=await import('./kernel.js');return Function('core','return ('+body+')(core)')(core)},String(fn));
 await p.waitForSelector('[data-action=career]');
 await shot('initial-390');
 await act('career');await act('database:0');await p.fill('#manager','Michi');await shot('manager-390');await act('countries');await act('country:0');await shot('clubs-390');await act('create:0');
 await p.waitForSelector('.club-hero',{timeout:30000});
 const snap=await core(c=>c.snapshot());
 assert.equal(snap.name,'SV Darenhain DE');
 assert.equal(snap.stadium.capacity,40500);
 assert.equal(snap.table[0][1],snap.name);
 assert(snap.next.opp&&snap.next.date&&snap.unread>0);
 const save=async()=>{
  const data=await p.evaluate(async()=>{
   const db=await new Promise(r=>{let q=indexedDB.open('fcm27-test-3200');q.onsuccess=()=>r(q.result)});
   const {core}=await import('./kernel.js');
   const value=await new Promise(r=>{const q=db.transaction('kv').objectStore('kv').get('fcm_save_'+core.current);q.onsuccess=()=>r(q.result)});
   db.close();return value;
  });return JSON.parse(data);
 };
 const a=JSON.parse(legacy),b=await save();
 const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)??'undefined').digest('hex');
 const compare=(x,y)=>Object.fromEntries(['players','clubs','leagues','schedule','finance','tactics','cups','preseason','staff','sponsors','training','internationalWorld'].map(k=>[k,x[k]===undefined?'absent':hash(x[k])===hash(y[k])]));
 result.seed=compare(a,b);result.counts=[Object.keys(b.leagues).length,Object.keys(b.clubs).length,b.players.length];
 console.log(result.seed,result.counts);
 console.log('old vs new',a.inbox.length,b.inbox.length);result.changedKeys=Object.keys(a).filter(k=>hash(a[k])!==hash(b[k]));
 result.metaChanges=Object.keys(a.meta).filter(k=>hash(a.meta[k])!==hash(b.meta[k]));
 assert(Object.values(result.seed).every(x=>x===true));
 for(const [w,h] of [[320,568],[375,667],[390,844],[430,932],[480,960],[1280,720],[1440,900],[1920,1080]]){
   await p.setViewportSize({width:w,height:h});
   for(const r of ['start','home','office','squad','tactics','training','stadium','settings','live']){
    await go(r);
    const diff=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    if(diff>0)result.errors.push([w,r,diff]);
    if([390,1280].includes(w)||([320,1920].includes(w)&&r==='home'))await shot(r+'-'+w);
    if(r==='start'){
      for(const path of [['career','database:0'],['load']]){
       for(const entry of path)await act(entry);
       if(await p.evaluate(()=>document.querySelector('dialog').scrollWidth>document.querySelector('dialog').clientWidth+1))result.errors.push([w,path,'dialog']);
       if(w===390&&path[0]==='load')await shot('slots-390');
       await p.locator('#dialog header button').click();
      }
    }
   }
   const badge=await p.evaluate(async()=>{
    const {notification}=await import('./career.js');
    const a=document.querySelector('.notification'),original=a.outerHTML;
    const cases=[0,1,3,9,10,99,100].map(n=>{
      document.querySelector('.notification').outerHTML=notification(n);
      const el=document.querySelector('.notification'),s=el.querySelector('sup');
      return el.getAttribute('aria-label').startsWith(n+' ')&&el.offsetWidth>=44&&el.offsetHeight>=44&&(!n?!s:s.innerText===(n>99?'99+':String(n))&&s.scrollWidth<=s.clientWidth&&s.getBoundingClientRect().right<=innerWidth);
    });document.querySelector('.notification').outerHTML=original;return cases;
   });
   assert(badge.every(Boolean));result.dimensions.push([w,h]);
 }
 await p.setViewportSize({width:390,height:844});
 await p.click('.notification');await p.waitForSelector('[data-route=office]');
 await act('message:0');assert.equal(await p.textContent('.notification sup'),String(snap.unread-1));
 await p.locator('#dialog header button').click();await act('mark-read');assert.equal(await p.locator('.notification sup').count(),0);
 await go('start');await act('load');await act('save');
 await p.waitForSelector('text=Gespeichert.');
 const dl=p.waitForEvent('download');await p.locator('[data-action^="backup:"]').first().click();
 const file=JSON.parse(fs.readFileSync(await (await dl).path()));assert.equal(file.fcmBackup,2);assert(JSON.parse(file.save).inbox.every(m=>m.read));result.export=true;
 await p.reload();await act('continue');await p.waitForSelector('.club-hero');assert.equal((await core(k=>k.snapshot())).unread,0);
 result.reload=compare(b,await save());
 await go('start');await act('load');
 const upload=val=>p.locator('[data-import=save]').setInputFiles({name:'copy.json',mimeType:'application/json',buffer:Buffer.from(val)});
 await upload('{');await p.waitForSelector('text=Import abgebrochen.');assert.equal((await core(k=>k.slots())).length,1);
 await upload(JSON.stringify({fcmBackup:2,version:'2.3.3',save:legacy}));await p.waitForSelector('text=Kopie importiert.',{timeout:15000});
 const slots=await core(k=>k.slots());assert.equal(slots.length,2);
 const id=await core(k=>k.current);await act('open:'+slots.find(s=>s.id!==id).id);await p.waitForSelector('.club-hero');
 result.import=compare(a,await save());assert.equal((await core(k=>k.snapshot())).unread,a.inbox.filter(m=>!m.read).length);
 assert(Object.values(result.import).every(x=>x===true));assert(Object.values(result.reload).every(x=>x===true));
 assert.equal(await old.evaluate(()=>storeGet(slotKey('seed'))),legacy);
 result.stages=await core(async k=>{const d=k.prepare(0);const l=d.leagues('DE').at(-1);const s=await d.create('Michi',['DE'],'DE',l.clubs.at(-1).id);return s.stadium});
 assert(result.stages.capacity!==snap.stadium.capacity);
 await go('start');await act('continue');await p.waitForSelector('.club-hero');await shot('stadium-small');
 await go('settings');await act('import');
 for(const type of ['database','sound','graphics']){
   await p.locator('[data-import='+type+']').setInputFiles(__dirname+'/../../fixtures/v2.3.0/neutral-'+type+'.zip');
   await p.waitForFunction(t=>document.querySelectorAll('#dialog-body [data-action^="zip:"]').length===t,['database','sound','graphics'].indexOf(type)+1);
 }
 result.packages=await core(c=>c.packages());await p.locator('#dialog header button').click();
 await p.locator('[data-option=sound]').uncheck();await p.waitForTimeout(100);
 assert.equal(await core(k=>k.profile().sound),false);
 await go('home');await act('layout');await act('arrange:next,1');await p.locator('[data-setting=compact]').check();
 await p.locator('#dialog header button').click();
 await go('start');await act('career');await act('database:1');await p.fill('#manager','Michi');await act('countries');await act('country:0');await act('create:0');await p.waitForSelector('.club-hero');
 result.packageClub=await core(k=>k.snapshot().name);assert.equal(result.packageClub,'Neutralstadt 1');
 result.db=await p.evaluate(async()=>indexedDB.databases?(await indexedDB.databases()).map(x=>x.name):[]);
 assert(!result.db.includes('fcm27'));
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:10000});
 result.cached=await p.evaluate(async()=>{const cache=await caches.open((await caches.keys()).find(x=>x.startsWith('fcm-test-3200')));return (await cache.keys()).length});
 await go('start');await p.reload();await p.waitForSelector('[data-action=continue]');
 assert.equal(await core(k=>k.profile().dashboard.order[0]),'table');
 assert.equal(await core(k=>k.packages().length),3);
 if(engine==='chromium'){
   await ctx.setOffline(true);await p.reload();await act('continue');await p.waitForSelector('.club-hero');result.offline=true;
 }else result.offline='Separate server shutdown test: disconnect.cjs';
 console.log(result);
 assert(!result.errors.length);
}
(async()=>{const b=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});try{await test(b)}finally{fs.writeFileSync(__dirname+'/'+engine+'.json',JSON.stringify(result,null,2));await b.close()}})();
