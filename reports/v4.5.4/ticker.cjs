const fs=require('fs'),assert=require('node:assert/strict');
const helper=fs.readFileSync('reports/v4.3.2/live-presentation.cjs','utf8').split('const helper = `')[1].split('`;')[0];
(async()=>{for(const engine of ['chromium','webkit']){
 const b=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const p=await b.newPage({serviceWorkers:'block',viewport:{width:375,height:660}});p.setDefaultTimeout(15000);
 await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.5.4/kernel.js','utf8')+helper+`
 export function highlights(){
 addLiveTickerEntry("20'","home","info","Fein gehalten","chance");
 addLiveTickerEntry("21'","neutral","info","Wetter");
 return [currentLive("Live-Ticker").events[0].text,currentLive("Spielverlauf").events[0].text]}
 export function goal(own){
 addLiveTickerEntry("21'",own?'home':'away',own?'goal':'opp-goal','Treffer 2:1');queueMatchUpdate()}
 export function legs(){
 const st=liveMatchState,um=st.userMatch;
 GameState.cups.comps.qa={rounds:[{matches:[{homeGoals:2,awayGoals:1}]},{stage:'leg2',matches:[{tie:0}]}]};
 st.cupCtx={compId:'qa',roundIdx:1};Object.assign(um,{ref:{idx:0},homeGoals:2,awayGoals:1,pens:'5:4',winnerId:um.homeId});
 return currentLive('score')}
 `}));
 await p.goto(process.env.BASE);await p.waitForSelector('[data-action=career]');
 await p.evaluate(async()=>{const {core,qa}=window.k=await import('./kernel.js');await core.preference('preTalk',false);await core.preference('sound',false);const d=core.prepare(0);await d.create('Neutral',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);qa.prepare(false);qa.start()});
 const conf=p.locator('[data-action="match-section:conference"]');await conf.waitFor();
 assert.deepEqual(await p.evaluate(()=>k.highlights()),['Fein gehalten','Wetter']);
 await p.evaluate(()=>document.querySelector('.live-section').scrollIntoView());
 const y=async()=>Math.round((await conf.boundingBox()).y),initial=await y();
 await p.evaluate(()=>k.goal(true));await p.waitForSelector('.ticker-goal--own');assert.equal(await p.getAttribute('#app','data-goal'),'TOOOOR!');
 assert(Math.abs(initial-await y())<3,[initial,await y()]);
 await p.evaluate(()=>k.goal(false));await p.waitForSelector('.ticker-goal--against');assert.equal(await p.getAttribute('#app','data-goal'),'GEGENTOR!');
 await p.waitForTimeout(3050);await p.evaluate(()=>k.qa.goal(3,3));await p.waitForTimeout(150);assert.equal(await p.getAttribute('#app','data-goal'),null);
 assert(!(await p.locator('[data-live-score]').innerText()).includes('Hinspiel'));
 const score=await p.evaluate(async()=> (await import('./match.js')).liveScore(k.legs()));
 for(const t of ['Hinspiel 1:2','Rückspiel 2:1','Gesamt 3:3','Weiter:','Elfmeterschießen 5:4'])assert(score.includes(t),t);
 console.log(engine,'ok');
 }finally{await b.close()}
}})().catch(err=>{console.error(err);process.exitCode=1});
