const fs=require('node:fs'),assert=require('node:assert/strict');
const [engine,target='4800',source='4701g']=process.argv.slice(2);
(async()=>{
 const b=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WK});
 try {
 const p=await b.newPage({serviceWorkers:'block'}),errors=[];
 p.setDefaultTimeout(90000);
 p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 async function go(build){
 await p.goto('http://127.0.0.1:4811/test-v'+build+'/');await p.waitForSelector('[data-action=career]');
 await p.evaluate(async()=>{window.api=await import('./kernel.js');window.showSaveFilePicker=undefined});
 }
 async function dump(){
 const dl=p.waitForEvent('download');
 await p.evaluate(async()=>{const {core}=api;if(!await core.export(core.current,()=>true))throw Error('export')});
 const data=fs.readFileSync(await(await dl).path(),'utf8');
 return data;
 }
 await p.route('**/kernel.js',async route=>{
 const r=await route.fetch();await route.fulfill({response:r,body:await r.text()+'\nwindow.cover493=()=>{GameState.staff.co={id:"co",role:"co",name:"QA",quality:3,untilYear:2030};GameState.staff.fitness={id:"fit",role:"fitness",name:"Fit",quality:2,untilYear:2030}}'});
 });
 await go(source);
 await p.evaluate(async()=>{const {core,matchOps}=api,d=core.prepare(0);await d.create('Neutral',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);cover493();for(const [date,type,slot] of [['2026-07-07','press','am'],['2026-07-08','sponsor','pm']])if(!matchOps.addAgenda(date,type,null,slot))throw Error('fixture');await core.save()});
 const active=await dump();assert.deepEqual(JSON.parse(JSON.parse(active).save).agenda.map(a=>a.slot),['am','pm']);
 await p.unroute('**/kernel.js');await p.route('**/kernel.js',async route=>{
 const r=await route.fetch();await route.fulfill({response:r,body:await r.text()+'\nwindow.qaWalletSeq=()=>GameState.career.wallet.seq;'});
 });
 await p.reload();await p.locator('[data-action=continue]').first().click();await p.waitForSelector('.club-hero');
 await p.evaluate(async()=>{window.api=await import('./kernel.js');window.showSaveFilePicker=undefined;await api.clubOps.retire(api.core.current,qaWalletSeq())});
 const retired=await dump();
 await p.unroute('**/kernel.js');
 await go(target);
 for(const raw of [active,retired]){
 const before=JSON.parse(raw);
 const result=await p.evaluate(async raw=>{const {core}=api,t=performance.now();const id=await core.import(new File([raw],'Neutral.json'));if(!id)throw Error('import');await core.open(id);return {id,ms:Math.round(performance.now()-t),retired:!!core.retired}},raw);
 assert.equal(result.retired,raw===retired);
 const next=JSON.parse(await dump());
 const unwrap=v=>JSON.parse(v.save);
 const x=unwrap(before),y=unwrap(next);
 assert(x&&y,Object.keys(before).join(','));
 for(const key of ['agenda','players','clubs','schedule','finance','tactics','activeClubId','staff','career','sponsors']){
 if(!require('node:util').isDeepStrictEqual(x[key],y[key]))throw Error('migration difference '+key);
 }
 console.log(engine,source,target,raw.length,result.ms,result.retired);
 }
 for(const width of [320,375,390,430,1280]){
 await p.setViewportSize({width,height:844});
 for(const route of ['start','settings']){
 await p.evaluate(route=>location.hash=route,route);
 await p.waitForTimeout(300);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'layout '+width+route);
 }
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
