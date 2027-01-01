const fs=require('node:fs'),build=process.argv[2],engine=process.argv[3]||'chromium';
(async()=>{
const b=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
try{
const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844}});
p.on('pageerror',console.error);
const code=fs.readFileSync('candidates/v4.9.'+build.at(-1)+'/kernel.js','utf8');
await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:code+'\nwindow.bench='+bench.toString()}));
await p.goto('http://127.0.0.1:4811/test-v'+build+'/');await p.waitForSelector('[data-action=career]');
const result=await p.evaluate(()=>bench());
const digest=require('node:crypto').createHash('sha256').update(JSON.stringify(result.scores)).digest('hex');
delete result.scores;
console.log(build,engine,digest,result);
if(engine==='chromium'){
 const cdp=await p.context().newCDPSession(p);
 await cdp.send('HeapProfiler.collectGarbage');
 console.log('heap',await cdp.send('Runtime.getHeapUsage'));
}
const failures=[];p.on('pageerror',e=>failures.push(e.message));
for(const route of ['squad','market','market/Verträge','finance','wealth','office/Nachrichten']){
 await p.evaluate(route=>location.hash=route,route);
 await p.waitForSelector('[data-route="'+route.split('/')[0]+'"] #content:not(:empty)');
 if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))failures.push(route);
}
if(failures.length)throw Error(failures.join(','));
console.log('routes OK');
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
async function bench(){
 const start=performance.now(),frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 let s=4901;Math.random=()=> (s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
 const d=core.prepare(0),teams=d.leagues('DE')[0].clubs;await d.create('Neutral',['DE'],'DE',teams[0].id);
 const size=new TextEncoder().encode(serializeGameState()).length;
 const nav=[];for(const route of ['home','settings','home','office/Nachrichten','home','settings','home']){
 const t=performance.now();location.hash=route;await frame();nav.push(Math.round(performance.now()-t))}
 const scores=[],batches=[];
 for(let round=0;round<10;round++){
  const t=performance.now();
  for(let i=0;i<50;i++){
   const m={homeId:teams[1].id,awayId:teams[2].id};
   simulateSingleMatch(m,false);
   if(!Number.isFinite(m.homeGoals+m.awayGoals))throw Error('Missing score');
   scores.push([m.homeGoals,m.awayGoals]);
  }
  batches.push(Math.round(1000*(performance.now()-t))/1000);
 }
 const cold=batches.shift();
 return {start,nav,size,cold,batches,median:batches.slice().sort((a,b)=>a-b)[4],seedEnd:s,scores};
}
