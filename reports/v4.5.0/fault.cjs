const assert=require('node:assert/strict');
(async()=>{
 const e=process.argv[2],b=await require('playwright')[e].launch(e==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const ctx=await b.newContext({serviceWorkers:'block'}),p=await ctx.newPage();
 await p.goto(process.env.BASE);await p.waitForSelector('[data-action=career]');
 const state=await p.evaluate(async()=>{
 const {core}=await import('./kernel.js'),d=core.prepare(0);
 await d.create('QA',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);await core.save();
 const id=core.current, before=JSON.stringify(core.slots());
 for(const content of ['{','{}','{"fcmBackup":2,"save":"{"}']){
 if(await core.import(new File([content],'bad.json'))||before!==JSON.stringify(core.slots()))throw Error('damaged file accepted')}
 const put=IDBObjectStore.prototype.put;let attempts=0,errors=0;
 for(const type of ['quota','abort']){
 IDBObjectStore.prototype.put=function(value,key){
 if(String(key).startsWith('fcm_save_')){attempts++;if(type==='quota')throw new DOMException('QA','QuotaExceededError');
 const req=put.call(this,value,key);this.transaction.abort();return req}
 return put.call(this,value,key)};
 try{await core.save()}catch{errors++}finally{IDBObjectStore.prototype.put=put}
 }
 return {id,before,attempts,errors}});
 assert.equal(state.errors,2);assert(state.attempts>=2);
 await p.close();const q=await ctx.newPage();await q.goto(process.env.BASE);await q.waitForSelector('[data-action=career]');
 assert(await q.evaluate(async ({id,before})=>{const {core}=await import('./kernel.js');if(before!==JSON.stringify(core.slots()))return false;await core.open(id);return core.current===id},state));
 console.log(e,'OK');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
