const assert=require('node:assert/strict'),fs=require('fs');
const engine=process.argv[2]||'chromium', stage=process.argv[3]||'A', before=process.argv[4]==='before';
const path=before?'test-v3601/':'test-v3602/';
const runner=`
startLiveTickerTimer=()=>stopLiveTickerTimer();
export const probe={
  async career(){
    let seed=3602;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    for(const [k,v] of [['sound',false],['preTalk',true],['matchPrep','co'],['weekPlan','co'],['interviews',false]])await core.preference(k,v);
    const d=core.prepare(0);
    await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
  },
  prepareTournament(comp) {
    GameState.meta.phase = 'preseason';
    const year = comp === 'EM' ? 2028 : 2030;
    GameState.meta.currentDate = year + '-07-01';
    const t = GameState.intl;
    t.quali = drawQualification(comp, year);
    for (const group of t.quali.groups) {
      for (const match of group.m) {
        match[2] = t.elo[match[0]] > t.elo[match[1]] ? 2 : 0;
        match[3] = 2 - match[2];
      }
    }
    natCheckQualiComplete(false);
    return { groups:t.tour.groups.map(group=>group.t), teams:t.tour.teams };
  },
  start(){for(let n=0;n<4;n++)advanceBreakWeek();coTrainerLineup();startFromMatchPreparation();liveMatchState.autoPause=false;},
  snapshot(){const s=liveMatchState;return [s.phase,s.preTalk?.id,s.teamTalkId,s.teamTalkStrengthBonus,s.teamTalkCardMult,s.subsUsed,getClubPlayers().map(p=>p.motivation)]},
  rates(){return GameState.tactics.lineup.map((id,i)=>calculateSlotEffectiveRating(getClubPlayers().find(p=>p.id===id),getFormationSlots()[i]))},
  run:fn=>eval(fn)
};`;
(async()=>{
 const browser=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
 await ctx.route('**/kernel.js',async route=>route.fulfill({contentType:'application/javascript',body:(await (await route.fetch()).text())+runner}));
 const page=await ctx.newPage(),errors=[];
 page.setDefaultTimeout(7000);
 page.on('pageerror',err=>{errors.push(err.message);console.log(err.message)});
 page.on('dialog',d=>d.accept());
 await page.goto(process.env.BASE+path);await page.waitForSelector('[data-action=career]');
 const run=fn=>page.evaluate(async fn=>(await import('./kernel.js')).probe.run(fn),fn);
 const action=id=>page.locator('[data-action="'+id+'"]').first().click();
 const go=async(route,tab=0)=>{await page.evaluate(route=>location.hash=route,route);await page.waitForSelector('[data-route="'+route+'"] #content>*');if(tab)await action('tab:'+tab);await page.waitForTimeout(120)};
 const shot=async(name,selector='#content')=>{if(engine==='chromium')await page.locator(selector).first().screenshot({path:__dirname+'/screens/'+name+(before?'-vor':'-nach')+'.jpg',quality:86,style:'.dock{visibility:hidden}'})};
 const check=async()=>{
   if(before)return;
   const rates=await run('probe.rates()');
   const shown=await page.locator('.slot-strength').allTextContents();
   assert.deepEqual(shown.map(x=>+x.replace(',','.')),rates.map(x=>+x.toFixed(2)));
   assert.ok(await page.locator('.shirt-player').evaluateAll(nodes=>nodes.every(a=>nodes.every(b=>{
     const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
     return a===b||x.right<=y.left||y.right<=x.left||x.bottom<=y.top||y.bottom<=x.top
   }))));
 };
 await run('probe.career()');
 if(stage==='E'){
   for(const goal of ['none','mid','upper','top']){
     const result=await run(`(()=>{
       const coach=ensureCoachInitialized(),end=getCurrentSeasonEndYear();
       coach.untilYear=end;ensureBoardPress();GameState.board.mood=85;
       activeNegotiation=null;startCoachNegotiation();
       clubOps.submit({'nego-coach-salary':'0.8','nego-coach-years':'2','nego-coach-goal':'${goal}'});
       return [coach.goal,coach.untilYear-end,evaluateCoachGoal(1,18).delta,evaluateCoachGoal(18,18).delta]
     })()`);
     console.log(goal,result);
     assert.equal(result[0],goal);assert.equal(result[1],2);
     assert.equal(result[2],goal==='none'?0:3);
     assert.ok(goal==='none'?result[3]===0:result[3]<0);
   }
   for(const [mood,expected] of [[80,1000000],[35,850000],[15,700000],[10,700000]]){
     const result=await run(`(()=>{
       const coach=ensureCoachInitialized(),end=getCurrentSeasonEndYear();
       Object.assign(coach,{untilYear:end,salary:1000000});
       GameState.board.mood=${mood};processCoachContractAtSeasonEnd(end);
       return [coach.untilYear-end,coach.salary,coach.goal,!!GameState.career.dismissal]
     })()`);
     console.log('renew',mood,result);
     assert.equal(result[0],1);if(mood<50)assert.equal(result[1],expected);
     if(mood<25)assert.equal(result[2],'upper');assert.equal(result[3],mood<12);
   }
 }
 if(stage==='rare'){
   await run('probe.start()');await go('live');await action('match-control:toggle');
   const result=await run(`(()=>{
     const st=liveMatchState,t=GameState.tactics,old=t.lineup[0];
     st.sentOffIds.push(old);t.lineup[0]=null;
     const change=handleEmergencyGoalkeeperRedCard(0);
     st.subsUsed=st.maxSubs;
     return [change?.keeperIn.pos,t.lineup.filter(Boolean).length,st.lockedRedSlots.length,handleEmergencyGoalkeeperRedCard(0),
       Array.from({length:100},()=>simulatePenalties(7,7)).every(r=>r.a!==r.h)]
   })()`);
   assert.deepEqual(result,['TW',10,1,null,true]);console.log('Keeper dismissal, exhausted substitutions, 100 penalty decisions',result);
 }
 if(stage==='D'){
   for(const cap of [3200,9000,24000,40500,75000,105000]){
     await run('Object.assign(GameState.clubs[GameState.activeClubId].stadium,{capacity:'+cap+',standing:'+cap*.2+',seated:'+cap*.8+',roof:'+(cap>=75000)+'});true');
     await go('home');await go('stadium');
     await shot('P16-'+cap+'-plan','.stadium-art');
     await action('club:stadium-view:');
     await shot('P16-'+cap,'.stadium-viewer canvas');await page.locator('#dialog header button').click();
   }
 }
 if(stage==='C'){
   await go('home');await shot('P03-04','.frame');
   if(!before){
     assert.equal(await page.locator('.standings tbody tr').count(),7);
     assert.equal(await page.locator('.game-date').innerText(),await run('formatGameDate(GameState.meta.currentDate,true)'));
   }
   await go('tactics');await shot('P01-02','.team-pitch');await check();
   if(!before){
     const old=await run('team.tactics().lineup[1]');
     const oldRating=await run('probe.rates()[1]');
     await action('pick-slot:pitch:1');await action('pick-slot:pitch:10');await check();
     assert.equal(await run('team.tactics().lineup[10]'),old);
     assert.notEqual(await run('probe.rates()[10]'),oldRating);
     const formations=await run('team.tactics().formations');
     for(const f of formations){
       await page.locator('[data-team="tactic:formation"]').first().selectOption(f);
       await check();
     }
     console.log('P01-04',formations.length,oldRating,await run('probe.rates()[10]'));
   }
   await run('team.train("mode","manual")');
   await go('training');await shot('P06');
   if(!before)assert.equal(await page.locator('[data-team^="unit:"]').count(),0);
   await action('tab:1');await shot('P05');
   if(!before){
     const day=page.locator('.training-day[aria-current=date] b');
     const prev=await day.innerText();
     const unit=page.locator('[data-team="unit:1-am"]');
     await unit.selectOption('frei');assert.equal(await run('team.training().plan[1].am'),'frei');
     await run('GameState.meta.currentDate=toISODate(addDaysDate(fromISODate(GameState.meta.currentDate),1))');
     await action('tab:1');assert.notEqual(await day.innerText(),prev);
   }
   await go('market');await page.locator('summary').first().click();
   const nat=page.locator('[data-setting=club-filter-nation]');
   if(!before)assert.ok(await nat.evaluate(el=>[...el.options].every(o=>o.value!==o.text)));
   await nat.selectOption('DE');assert.equal(await nat.inputValue(),'DE');await shot('P07','[data-market-filter]');
   console.log('P05-07 OK');
   const cup=await run(`ensureCompetitionsInitialized();getClubPlayers()[0].seasonGoals=3;
     const testCup=Object.values(GameState.cups.comps).find(c=>c.teams.includes(GameState.activeClubId)&&c.rounds[0]?.matches.length);
     Object.assign(testCup.rounds[0].matches[0],{played:true,homeGoals:1,awayGoals:0,events:[{type:'goal',side:'home',playerName:'Pokaltester'}]});'cup:'+testCup.id`);
   await go('league');await shot('P10');const comp=page.locator('[data-match-change=competition]');
   const count=await comp.locator('option').count();
   if(!before)assert.deepEqual(await comp.locator('option').evaluateAll(nodes=>nodes.map(n=>n.value)),await run('[GameState.clubs[GameState.activeClubId].leagueId,...Object.values(GameState.cups.comps).filter(c=>c.teams.includes(GameState.activeClubId)).map(c=>"cup:"+c.id)]'));
   await action('tab:1');if(!before)assert.ok(await comp.locator('option').count()>count);
   await comp.selectOption(cup);await shot('P11');
   if(!before)assert.match(await page.locator('#content').innerText(),/Spielplan[\s\S]+Torschützen[\s\S]+Pokaltester/);
   await run(`GameState.inbox=[{title:"Gelesen",cat:"press",read:true},{title:"Ungelesen",cat:"training",read:false},{title:"Aktion",read:false,action:{type:"agendaGo",kind:"coach"}}].map((m,i)=>({...m,id:i,text:'Test',date:GameState.meta.currentDate}))`);
   await go('office');await shot('P15');
   if(!before){
     assert.match(await page.locator('.message-row').first().innerText(),/Aktion/);
     await action('mail-filter:players');assert.equal(await page.locator('.message-row').count(),1);
     await action('mail-filter:all');await action('clear-read');
     assert.deepEqual(await run('GameState.inbox.map(m=>m.title)'),['Ungelesen','Aktion']);
     await action('message:1');assert.ok(await run('GameState.inbox[1].read'));
   }
 }
 if(stage==='B'){
   await run("GameState.intl.quali=drawQualification('EM',2028);GameState.intl.lastCalled={[intlFollowNat()]:natCandidates(intlFollowNat()).slice(0,20).map(p=>p.id)};ensureStatistics().transfers=[['Maximilian Musterhausen',85500000,...Object.keys(GameState.clubs).slice(0,2),'2026/27']]");
   for(const [name,route,tab,sel] of [['P08','league',4,'.panel:has(h2:text("Nationalkader"))'],['P08-Quali','league',4,'.grid>.panel'],['P09','league',1,'.standings'],['P12','academy',1,'.table-youth'],['P13','statistics',2,'#content'],['P14','statistics',4,'#content'],['P08-Turnier','league',4,'.grid']]){
     if(name==='P08-Quali')assert.ok(await page.locator('.grid').getByText(/Qualifikation/).count());if(name==='P08-Turnier')await run('probe.prepareTournament("EM")');
     await go(route,tab);
     const bad=await page.evaluate(()=>[...document.querySelectorAll('td,.cell-value,th')].filter(el=>el.closest('thead')?.offsetWidth!==1&&el.offsetWidth>2&&el.scrollWidth>el.clientWidth+2).map(el=>el.innerText).slice(0,5));
     console.log(engine,name,bad,await page.locator('tbody tr').count());
     if(!before){assert.deepEqual(bad,[]);if(name==='P13')assert.match(await page.locator('#content').innerText(),/85,5 Mio. €/)}
     await shot(name,await page.locator(sel).count()?sel:'#content');
   }
 }
 if(stage==='live-image'){
   await run('probe.start()');await go('live');
   await action('match-control:pre:motivate');
   await action('match-control:toggle');await action('match-control:skip');await action('tab:1');
   await page.waitForSelector('.live-reserves');await shot('P18-19',before?'#content>.grid':'.live-team');
 }
 if(stage==='A'){
   await run('probe.start()');await go('live');
   await action('match-control:pre:motivate');
   const pre=await run('probe.snapshot()');assert.equal(pre[1],'motivate');
   await run('applyPreMatchTalk(PRE_TALK_OPTIONS.find(o=>o.id!=="motivate").id)');assert.deepEqual(await run('probe.snapshot()'),pre);
   await action('match-control:toggle');await action('match-control:skip');await action('tab:1');
   await page.waitForSelector('.live-reserves');await shot('P18-19');
   await check();
   assert.equal(await page.locator('.live-reserves button').count(),10);
   console.log(engine,await page.locator('.shirt-player').first().innerText());
   if(!before)assert.match(await page.locator('.shirt-player').first().innerText(),/\d.* · \d+%/);
   await action('match-pick:pitch:1');await action('match-pick:bench:0');await action('match-sub');
   assert.equal((await run('probe.snapshot()'))[5],1);await check();
   await action('tab:0');await action('match-control:half:praise');await shot('P20');
   const half=await run('probe.snapshot()');assert.equal(half[2],'praise');
   if(!before){await run('applyHalfTimeTeamTalk("calm")');assert.deepEqual(await run('probe.snapshot()'),half)}
 }
 assert.deepEqual(errors,[]);console.log(engine,path,stage,'OK');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
