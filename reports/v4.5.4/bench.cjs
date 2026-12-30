const fs=require('fs'),assert=require('node:assert/strict');
const version=process.argv[2],engine=process.argv[3]||'chromium',root='candidates/v'+version+'/',out=process.env.Q;
const helper=fs.readFileSync('reports/v4.3.2/live-presentation.cjs','utf8').split('const helper = `')[1].split('`;')[0];
(async()=>{
const browser=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
try{
const p=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844}}),errors=[];
p.on('pageerror',err=>errors.push(err.message));
for(const file of ['kernel','app','club']){
 const add=file==='kernel'?helper+'\nexport function probe(){liveMatchState.minute++;window.dispatchEvent(new CustomEvent("fcm-match",{detail:{}}))}':file==='app'?'\nwindow.openView=(r,t=0)=>{route=r;activeTabs[r]=t;render()};':'\nwindow.findQA=q=>state.query=q;';
 await p.route('**/'+file+'.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(root+file+'.js','utf8')+add}));
}
await p.addInitScript(()=>{let seed=4504;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296});
await p.goto(process.env.BASE.replace('v4504',version==='4.5.3'?'v4530':'v4504'));await p.waitForSelector('[data-action=career]');
await p.evaluate(async()=>{
 const {core,qa}=await import('./kernel.js');await core.preference('preTalk',false);await core.preference('sound',false);
 const d=core.prepare(0);await d.create('Neutral',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);qa.prepare(false);
 window.bench=fn=>{let a=[];for(let i=0;i<7;i++){const t=performance.now();fn(i);void document.body.offsetHeight;if(i>1)a.push(+(performance.now()-t).toFixed(2))}return a.sort((a,b)=>a-b)};
});
const cdp=engine==='chromium'?await p.context().newCDPSession(p):null;
async function heap(){if(cdp){await cdp.send('HeapProfiler.collectGarbage');return (await cdp.send('Runtime.getHeapUsage')).usedSize}}
const first=await heap();
const stats=await p.evaluate(async()=>{
 const {team}=await import('./kernel.js');
 return {squad:bench(()=>openView('squad')),market:bench(()=>openView('market')),filter:bench(i=>{findQA(i%2?'a':'');openView('market')}),navigation:bench(()=>{openView('home');openView('squad')}),team:bench(()=>openView('tactics')),move:bench(i=>{team.tactic('custom');team.tactic('coordinate',1,{x:20+i,y:66});openView('tactics')})};
});
stats.heap=[first,await heap()];
async function shots(key){
 for(const width of [320,375,390,430,1280]){
 await p.setViewportSize({width,height:844});
 const pitch=p.locator('.team-pitch').first();
 await pitch.screenshot({path:out+'/'+version+'-'+engine+'-'+key+'-'+width+'.png',style:'.dock,.chrome{visibility:hidden}'});
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 }
 await p.setViewportSize({width:390,height:844});
}
await shots('tactics');
await p.evaluate(async()=>(await import('./kernel.js')).qa.start());await p.waitForSelector('[data-action="match-section:conference"]');
Object.assign(stats,await p.evaluate(async()=>{
 const {probe,qa}=await import('./kernel.js'); openView('live',0);
 const ticker=bench(probe),conference=bench(i=>{qa.goal(i,0);probe()});
 openView('live',1);const live=bench(probe);
 return {ticker,conference,live}
}));
await shots('live');assert.deepEqual(errors,[]);console.log(JSON.stringify(stats));
}finally{await browser.close()}
})().catch(err=>{console.error(err.stack?.slice(0,600));process.exitCode=1});
