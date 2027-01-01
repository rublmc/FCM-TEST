const fs=require('node:fs'),assert=require('node:assert/strict');
const [engine,source='4701g']=process.argv.slice(2);
(async()=>{
 const b=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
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
 await go(source);
 await p.evaluate(async()=>{const {core}=api,d=core.prepare(0);await d.create('Neutral',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);await core.save()});
 const active=await dump();
 await p.route('**/kernel.js',async route=>{
 const r=await route.fetch();await route.fulfill({response:r,body:await r.text()+'\nwindow.qaWalletSeq=()=>GameState.career.wallet.seq;'});
 });
 await p.reload();await p.locator('[data-action=continue]').first().click();await p.waitForSelector('.club-hero');
 await p.evaluate(async()=>{window.api=await import('./kernel.js');window.showSaveFilePicker=undefined;await api.clubOps.retire(api.core.current,qaWalletSeq())});
 const retired=await dump();
 await p.unroute('**/kernel.js');
 let copies=[active,retired];
 for(const step of ["4800","4900"]){await go(step);const output=[];
 for(const raw of copies){
 const before=JSON.parse(raw);
 const result=await p.evaluate(async raw=>{const {core}=api,t=performance.now();const id=await core.import(new File([raw],'Neutral.json'));if(!id)throw Error('import');await core.open(id);return {id,ms:Math.round(performance.now()-t),retired:!!core.retired}},raw);
 assert.equal(result.retired,raw===copies[1]);
 const next=JSON.parse(await dump());output.push(JSON.stringify(next));
 const unwrap=v=>JSON.parse(v.save);
 const x=unwrap(before),y=unwrap(next);
 assert(x&&y,Object.keys(before).join(','));
 for(const key of ['players','clubs','schedule','finance','tactics','activeClubId','staff','career','sponsors']){
 if(!require('node:util').isDeepStrictEqual(x[key],y[key]))throw Error('migration difference '+key);
 }
 console.log(engine,source,step,raw.length,result.ms,result.retired);
 }
 copies=output;}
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
