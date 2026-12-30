const fs=require('fs'),assert=require('node:assert/strict');
(async()=>{for(const engine of ['chromium','webkit']){
 const b=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844}});
 p.on('dialog',d=>d.accept());p.on('pageerror',e=>console.error(e.message));
 await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.5.4/kernel.js','utf8')+`
 export function roll(){GameState.meta.phase='season';finishSeasonAndAdvance()}`}));
 await p.goto(process.env.BASE);await p.waitForSelector('[data-action=career]');
 const [first,after,loaded]=await p.evaluate(async()=>{
 let seed=4504;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const {core,roll}=await import('./kernel.js');await core.preference('sound',false);
 const d=core.prepare(0);await d.create('Neutral',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 const first=core.header().season;roll();const after=core.header().season;
 await core.save();await core.open(core.current);return [first,after,core.header().season]});
 assert.notEqual(first,after);assert.equal(after,loaded);console.log(engine,first,after,loaded);
 }finally{await b.close()}
}})().catch(err=>{console.error(err);process.exitCode=1});
