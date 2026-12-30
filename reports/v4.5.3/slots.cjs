const assert=require('node:assert/strict'),engine=process.argv[2];
(async()=>{
 const b=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const p=await b.newPage({serviceWorkers:'block',viewport:{width:375,height:812}});
 const errors=[];p.on('pageerror',err=>errors.push(err.message));
 await p.goto(process.env.BASE);await p.waitForSelector('[data-action=career]');
 const result=await p.evaluate(async()=>{
 const {core,managerMood}=await import('./kernel.js');
 const draft=core.prepare(0);
 await draft.create('QA A',['DE'],'DE',draft.leagues('DE')[0].clubs[0].id);
 await core.save();const id=core.current, before=JSON.stringify(managerMood());
 const draft2=core.prepare(0);
 await draft2.create('QA B',['DE'],'DE',draft2.leagues('DE')[0].clubs[1].id);
 await core.save();const other=core.current;
 await core.open(id);
 const same=before===JSON.stringify(managerMood());
 await core.open(other);
 return same&&id!==other&&core.current===other&&core.slots().length===2
 });
 assert(result);assert.deepEqual(errors,[]);console.log(engine,'slots OK');
 }finally{await b.close()}
})().catch(err=>{console.error(err.message);process.exitCode=1});
