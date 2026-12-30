const assert=require('node:assert/strict');
(async()=>{
 const b=await require('playwright').chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
 const pages=[];
 for(const build of ['4530','4504']){
 const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844}});
 await p.goto(process.env.BASE.replace('v4504','v'+build));await p.waitForSelector('[data-action=career]');
 await p.evaluate(async()=>{
 let seed=4504;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const {core}=await import('./kernel.js');const d=core.prepare(0);await d.create('Neutral',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);location.hash='market'});
 await p.waitForSelector('[data-club-query]');pages.push(p);
 }
 const series=[[],[]];
 for(let i=0;i<10;i++){
 const values=[];
 for(const j of i%2?[1,0]:[0,1]){
 const p=pages[j];await p.bringToFront();
 const [ms,n]=await p.evaluate(q=>new Promise(resolve=>{
 const input=document.querySelector('[data-club-query]');input.focus();input.value=q;
 const watcher=new MutationObserver(()=>{
 if(input.isConnected)return;watcher.disconnect();void document.body.offsetHeight;
 resolve([Math.round(performance.now()-start),document.querySelectorAll('.player-name').length]);
 });
 watcher.observe(document.querySelector('#content'),{childList:true});
 const start=performance.now();input.dispatchEvent(new Event('input',{bubbles:true}));
 }),i%2?'':'a');
 if(i>=2)series[j].push(ms);values.push(n);
 }
 assert.equal(values[0],values[1]);
 }
 console.log(JSON.stringify(series));
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
