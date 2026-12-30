const assert=require('node:assert/strict'),fs=require('node:fs/promises');
const e=process.argv[2],base=process.env.QA_BASE||'http://127.0.0.1:4510/';
const fields='players clubs schedule finance tactics sponsors staff activeClubId pendingTransfers worldClubs rowSeason career intl fanFundingManager'.split(' ');
const read=raw=>JSON.parse(JSON.parse(raw).save);
async function run(){
 const browser=await require('playwright')[e].launch(e==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
 try{
 for(const route of process.argv.slice(3)){
 const ctx=await browser.newContext({acceptDownloads:true}),errors=[];
 let original=null,raw=null;
 for(const v of route.split(',')){
 const url=base+(v==='live'?'live':'test-v'+v)+'/';
 const open=async()=>{
 const p=await ctx.newPage();p.setDefaultTimeout(120000);
 p.on('pageerror',err=>errors.push(err.message));
 await p.goto(url);await p.waitForSelector('[data-action=career]');
 return p};
 const p=await open();
 const dump=async page=>{
 await page.evaluate(()=>window.showSaveFilePicker=undefined);
 const dl=page.waitForEvent('download');
 assert(await page.evaluate(async()=>{const {core}=await import('./kernel.js');return core.export(core.current,()=>true)}));
 return fs.readFile(await(await dl).path(),'utf8')};
 const id=await p.evaluate(async(raw)=>{
 const {core}=await import('./kernel.js');
 if(core.slots().length)throw Error('Storage collision');
 if(!raw){const d=core.prepare(0);await d.create('Migration',['DE'],'DE',d.leagues('DE')[0].clubs[0].id)}
 else{const id=await core.import(new File([raw],'QA.json'));if(!id)throw Error('Import');await core.open(id)}
 await core.save();return core.current},raw);
 raw=await dump(p);original??=read(raw);
 const check=data=>{const after=read(data);for(const k of fields)assert(JSON.stringify(original[k])===JSON.stringify(after[k]),k)};
 check(raw);
 if(v==='4501'||v==='4502'){
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 await p.close();await ctx.setOffline(true);
 const q=await open();await q.evaluate(async id=>{const {core}=await import('./kernel.js');await core.open(id);await core.save()},id);
 raw=await dump(q);check(raw);await ctx.setOffline(false);await q.close();
 }else await p.close();
 console.log(e,route,v,'OK')
 }
 assert.deepEqual(errors,[]);await ctx.close()
 }
 }finally{await browser.close()}
}
run().catch(err=>{console.error(err.message.slice(0,200));process.exitCode=1});
