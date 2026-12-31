const assert=require('node:assert/strict');
(async()=>{
 const b=await require(process.env.PW||'playwright').chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
 for(const build of ['4600','4700']){
 const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 await p.goto(process.env.QA_BASE+'test-v'+build+'/');await p.waitForSelector('[data-action=career]');
 console.log(build,await p.evaluate(async build=>{
 let seed=4600;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const {core}=await import('./kernel.js');
 const d=core.prepare(0);await d.create('Neutral',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 await core.save();
 const times=[];
 for(let i=0;i<3;i++){const start=performance.now();await core.open(core.current);times.push(Math.round(performance.now()-start))}
 const nav={},heap=[];
 const change=async f=>{
  const t=performance.now();await new Promise(resolve=>{
   addEventListener('hashchange',()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)),{once:true});f();
  });return Math.round(performance.now()-t);
 };
 for(let i=0;i<4;i++){
  for(const dest of ['finance/Übersicht','squad/Kader','wealth/Übersicht','wealth/Immobilien',...(build==='4700'?['wealth/Aktienmarkt','wealth/Mein Depot']:[])]){
    const time=await change(()=>location.hash=dest);
    if(i)(nav[dest]??=[]).push(time);
  }
  const time=await change(()=>document.querySelector('.shortcuts a').click());
  if(i)(nav.shortcut??=[]).push(time);
  heap.push(Math.round(performance.memory.usedJSHeapSize/1048576));
 }
 return JSON.stringify({times,nav,heap});
 },build));await p.close();
 }
 }finally{await b.close()}
})().catch(err=>{console.error(err.message);process.exitCode=1});
