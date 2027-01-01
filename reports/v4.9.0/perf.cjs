const fs=require('node:fs'),assert=require('node:assert/strict');
const engine=process.argv[2]||'chromium';
(async()=>{
const browser=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
try{
 for(const build of (process.env.REVERSE?['4900','4800']:['4800','4900'])){
 const p=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844}});
 await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.'+build[1]+'.0/kernel.js','utf8')+'\nwindow.bench='+bench.toString()}));
 await p.goto('http://127.0.0.1:4811/test-v'+build+'/');await p.waitForSelector('[data-action=career]');
 const result=await p.evaluate(()=>bench());
 assert(result.count===10);
 console.log(engine,build,JSON.stringify(result));await p.close();
 }
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
async function bench(){
 let seed=4900;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const d=core.prepare(0);await d.create('Neutral',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 location.hash='home';await frame();
 const costs=Object.values(GameState.clubs).filter(x=>x.budget>0&&GameState.leagues[x.leagueId]?.tier>=3).map(x=>x.budget).sort((a,b)=>a-b);
 const cash=costs[Math.floor(costs.length/2)];
 const bytes=()=>new TextEncoder().encode(serializeGameState()).length;
 const offers=[],messages=[];
 const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];
 let updates=0;addEventListener('fcm-inbox',()=>updates++);
 const initial=bytes();
 for(let i=0;i<6;i++){
 let t=performance.now();
 const list=getCareerContractOffers();
 if(i)offers.push(performance.now()-t);
 updates=0;t=performance.now();
 for(let j=0;j<10;j++)addInbox('!','Probe '+i+'-'+j,'Neutral','training');
 await Promise.resolve();document.body.getBoundingClientRect();
 if(i)messages.push(performance.now()-t);await frame();
 }
 return {offers:median(offers),burst:median(messages),updates,count:GameState.inbox.filter(m=>m.title.startsWith('Probe 5-')).length,initial,after:bytes(),cash,fees:dev.fees};
}
