const assert=require('node:assert/strict'), fs=require('node:fs');
const engine=process.argv[2], base=process.env.BASE;
const source=fs.readFileSync('candidates/v4.5.3/kernel.js','utf8');
const helper=`
export const check={
 state(){const t=team.tactics();return {line:t.lineup,bench:t.bench,formation:t.formation,positions:t.positions,coords:t.coords,cap:GameState.captain.captainId,raw:JSON.stringify(GameState.tactics),coach:t.delegateLineup}},
 mood(){return JSON.stringify([GameState.board,GameState.fans,GameState.press,getClubPlayers().map(p=>p.motivation)])},
 events(){
   const g=GameState,c=g.clubs[g.activeClubId],other=Object.keys(g.clubs).find(k=>k!==c.id);
   ensureFans();ensureBoardPress();
   const ok=(test,msg)=>{if(!test)throw Error(msg)};
   for(const v of [0,100]){
     for(const change of [changeBoardMood,changePressMood,changeFanMood])change(v?200:-200,'Grenzprüfung');
     ok(managerMood().slice(0,3).every(m=>m.value===v),'Grenzen');
   }
   for(const [x,v] of [[g.fans,70],[g.board,70],[g.press,60]]){x.mood=v;x.log=[]}
   for(const [h,a] of [[2,0],[1,1],[0,2]])updateFansAfterMatch(null,{homeId:c.id,awayId:other,homeGoals:h,awayGoals:a},'league');
   ok(g.board.log.length>=2,'Resultate');
   const entry=ensureSeasonEvents(),ev=SEASON_FAN_EVENTS.find(e=>e.when==='next');
   entry.booked.push({evId:ev.id,status:'booked'});runSeasonFanEvents('md');
   ok(g.fans.log[0].reason===ev.title,'Fantermin');
   interviewState={questions:['test'],answers:[[['funny','Probe',2,3,2,2]]],idx:0,picked:null,counts:{funny:0},totals:{b:0,f:0,p:0,m:0}};
   chooseInterviewAnswer(0);interviewState=null;
   ok(g.press.log[0].reason==='Interview','Presse');
   const budget=c.budget;c.budget=getFinanceLimits(c).embargo-1;processFinanceHealth(g.meta.currentDate);c.budget=budget;
   ok(g.board.log[0].reason.includes('Transfersperre'),'Finanzen');
   evaluateBoardAfterSeason(1,18,false,false,['Meister'],true);
   ok(g.board.log[0].reason.startsWith('Saisonbilanz'),'Bilanz');
   const start=performance.now();for(let i=0;i<1000;i++)managerMood();
   return {ms:performance.now()-start,values:[g.board.mood,g.fans.mood,g.press.mood,Math.round(getClubPlayers().reduce((s,p)=>s+(p.motivation??78),0)/getClubPlayers().length)]};
 },
 results(){
   const g=GameState,id=g.clubs[g.activeClubId].leagueId;
   const matches=g.schedule[id].matchdays[0].matches;
   matches.forEach((m,i)=>Object.assign(m,{homeGoals:i?i%3:12,awayGoals:i?1:10}));
   const ids=[];
   for(const c of Object.values(g.cups.comps)){
    const m=c.rounds.find(r=>r.matches.length)?.matches[0];if(!m||ids.includes(c.type))continue;
    Object.assign(m,{homeGoals:2,awayGoals:2,played:true,et:true,pens:'5:4'});
    const proj=competitions('cup:'+c.id,false,'Ergebnisse').days.flatMap(d=>d.matches);
    if(!proj.some(x=>x.pens==='5:4'))throw Error('Pokal');ids.push(c.type)
   }
   return ids;
 },
 setup(custom){
   const g=GameState;g.meta.phase='season';
   // Keep the fixture on the same simulated day across reload. Otherwise
   // syncGameClock catches up preseason training and may injure a starter.
   g.meta.currentDate=getCurrentGameDate();
   team.tactic('auto');
   const t=g.tactics;
   if(custom){const coords=team.tactics().coords;coords[2]={x:36,y:65};coords[5]={x:40,y:48};formationEditor.save('Meine Elf',coords)}
   const players=getClubPlayers();for(const p of players)p.fit=t.lineup.includes(p.id)?30:100;
   g.captain.captainId=t.lineup[9];g.captain.viceId=t.lineup[1];
   const p=players.find(p=>p.id===t.lineup[2]);
   for(const key of ['injuredMatches','suspendedMatches']){
    const old=p[key];p[key]=1;if(checkLineupBeforeKickoff())throw Error(key);p[key]=old;t.lineup[2]=p.id;
   }
   return getRotationSuggestions().length
 },
 start(friendly){
   const g=GameState;
   if(friendly){startLiveSession({mode:'friendly',booking:{oppClubId:Object.keys(g.clubs).find(k=>k!==g.activeClubId)},date:g.meta.currentDate})}
   else{maybeShowWeekPlan();maybeShowMatchPrep(getNextUserEvent());startFromMatchPreparation()}
   stopLiveTickerTimer();
   if(!liveMatchState?.userMatch)throw Error('Anpfiff fehlt');
   liveMatchState.isPaused=true;
   return [liveMatchState.initialLineup.map(String),tacticalLineup().map(x=>String(x.player.id)),Object.keys(liveMatchState.minutesPlayedMap||{}),liveMatchState.mode]
 }
};
`;
(async()=>{
const browser=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
try{
for(const mode of (process.argv.slice(3).length?process.argv.slice(3):['manual','friendly','auto','results'])){
 const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
 const errors=[];
 await ctx.route('**/kernel.js',r=>r.fulfill({contentType:'application/javascript',body:source+helper}));
 const page=await ctx.newPage();page.setDefaultTimeout(45000);
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 page.on('dialog',d=>d.dismiss());
 await page.addInitScript(()=>{let seed=4530;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296});
 await page.goto(base);await page.waitForSelector('[data-action=career]');
 const run=(key,...args)=>page.evaluate(async([k,a])=>(await import('./kernel.js')).check[k](...a),[key,args]);
 const go=async(hash,sel)=>{await page.evaluate(h=>location.hash=h,hash);await page.waitForSelector(sel)};
 const shot=async(sel,name)=>{if(engine==='chromium'&&(mode==='manual'||mode==='results'))await page.locator(sel).first().screenshot({style:'.dock{visibility:hidden}',path:process.env.Q+'/'+name+'.png'})};
 const widths=[320,375,390,430,1280];
 async function layout(sel){
 for(const width of widths){
 await page.setViewportSize({width,height:844});
 const issue=await page.locator(sel).first().evaluate(root=>{
 if(document.documentElement.scrollWidth>innerWidth||root.scrollWidth>root.clientWidth+1)return 'width '+innerWidth;
 const rows=[...root.querySelectorAll('tbody tr')];let ref;
 for(const row of rows){
 const cells=[...row.cells];if(cells.length!==5)return 'cells';
 const x=[1,2,3].map(i=>{const b=cells[i].getBoundingClientRect();return b.x+b.width/2});
 if(ref&&x.some((v,i)=>Math.abs(v-ref[i])>1))return 'offset';
 if(Math.abs(x[1]-(x[0]+x[2])/2)>1||Math.abs(x[1]-row.getBoundingClientRect().left-row.offsetWidth/2)>1)return 'center';
 if(cells.some(c=>c.scrollWidth>c.clientWidth+1))return 'overflow '+innerWidth;
 ref=x;
 }
 });
 assert(!issue,issue||'');
 }
 await page.setViewportSize({width:390,height:844});
 }
 await page.evaluate(async auto=>{
 const {core}=await import('./kernel.js');for(const [k,v] of Object.entries({sound:false,preTalk:false,weekPlan:'co',coLineup:auto}))await core.preference(k,v);
 const d=core.prepare(0);await d.create('Test',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 },mode==='auto');
 if(mode==='manual'){
 const ev=await run('events');console.log(engine,ev);
 const before=await run('mood');
 for(const [route,n] of [['home','Zentrale'],['office/Berichte','Berichte']]){
 await go(route,'.mood-grid');await page.waitForFunction(t=>document.querySelector('.mood-grid')?.closest('section').textContent.includes(t),n==='Zentrale'?'Stimmung':'Managerbewertung');
 assert.deepEqual(await page.locator('.mood-item strong').allTextContents(),ev.values.map(x=>x.toLocaleString('de-DE')+' %'));
 await layout('.mood-grid');await shot(n==='Zentrale'?'main':'section:has(>.panel-body .mood-grid),section:has(.mood-grid)',n);
 assert.equal(await run('mood'),before)
 }
 }
 if(mode==='results'){
 console.log('cups',await run('results'));
 await go('league/Ergebnisse','.fixtures');
 await layout('.fixtures');await shot('section:has(.fixtures)','Ergebnisse');
 await page.locator('.fixtures td:nth-child(3) button').first().click();await page.waitForSelector('dialog[open]');
 await ctx.close();continue
 }
 const suggestions=await run('setup',mode!=='friendly');assert(suggestions>0);
 const pre=await run('state');assert.equal(pre.coach,mode==='auto');
 await page.evaluate(async()=>{const {core}=await import('./kernel.js');await core.save()});
 await page.goto(base+'start.html');await page.waitForSelector('[data-action=career]');
 await page.evaluate(async()=>{const {core}=await import('./kernel.js');await core.open(core.slots()[0].id)});
 const restored=await run('state');
 console.log('reload',mode,pre.line.filter(Boolean).length,restored.line.filter(Boolean).length);
 assert.deepEqual(restored,pre);
 await go('tactics/Aufstellung','.team-pitch');
 const pitch=()=>page.locator('.team-pitch .shirt-player').evaluateAll(nodes=>nodes.map(n=>[n.querySelector('.shirt-name').textContent,n.style.getPropertyValue('--x'),Math.round(parseFloat(n.style.getPropertyValue('--y'))/parseFloat(n.parentNode.style.height)*10000)]));
 const xy=await pitch();await shot('.team-pitch','Vorher');
 const [line,sim,minutes,kind]=await run('start',mode==='friendly');
 console.log(mode,kind,suggestions,minutes.length);
 const after=await run('state');
 if(mode==="auto")assert.notDeepEqual(after.line,pre.line);else assert.deepEqual(after,pre);
 assert.deepEqual(line,after.line);assert.deepEqual(sim,line);assert.deepEqual(minutes.sort(),[...line].sort());assert.equal(after.bench.length,10);
 await go('live/Aufstellungen','.live-pitch');assert.deepEqual(await pitch(),mode==='auto'?await pitch():xy);
 await shot('.live-pitch','Anpfiff');
 if(mode==='manual'){
 await layout('.fixtures');await shot('.live-section:has(.fixtures)','Konferenz');
 const choice=page.locator('[data-match-change="tactic:mentality"]');
 await choice.selectOption({index:0});
 }
 assert.deepEqual(errors,[]);await ctx.close()
}
}finally{await browser.close()}
})().catch(err=>{console.error(err.stack?.slice(0,900));process.exitCode=1});
