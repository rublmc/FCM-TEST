const assert=require('node:assert/strict'),fs=require('fs');
const engine=process.argv[2]||'chromium', stage=process.argv[3]||'A', before=process.argv[4]==='before';
const path=before?'test-v3602/':'test-v3603/';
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
 page.setDefaultTimeout(25000);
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
 if(stage==='B'){
   const data=await run(`(()=>{
     const id=GameState.clubs[GameState.activeClubId].leagueId;
     const days=GameState.schedule[id].matchdays;
     for(const day of days.slice(0,2))for(const m of day.matches)Object.assign(m,{homeGoals:1,awayGoals:0});
     const m=days[1].matches[0];
     GameState.matchReports.push({key:'L:'+id+':'+days[1].matchday+':0',match:{...m},highlights:[
       {min:23,type:'goal',text:'Tor Testspieler'},{min:42,type:'card-yellow',text:'Gelbe Karte Demo'},
       {min:60,type:'sub',text:'Wechsel Testspieler'}]});
     const other=Object.values(GameState.leagues).find(l=>l.id!==id);
     other.name=GameState.leagues[id].name;
     return {id,other:other.id};
   })()`);
   await go('league');
   await shot('P29', '#content');
   if(!before){
     assert.equal(await page.locator('#content table').count(),0);
     await action('tab:2');
     const round=page.locator('[data-match-change=day]');
     assert.equal(await round.inputValue(),'2');
     await round.selectOption('4');
     await action('tab:3');
     assert.equal(await round.inputValue(),'1');
     await shot('P40');
     await page.locator('[data-action^="match-result:"]').first().click();
     const report=page.locator('#dialog-body');
     for(const title of ['Tor Testspieler','Gelbe Karte Demo','Wechsel Testspieler'])await report.getByText(title,{exact:false}).waitFor();
     await page.locator('#dialog header button').click();
     await action('tab:2');
     assert.equal(await round.inputValue(),'4');
     await action('tab:1');
     const selector=page.locator('[data-match-change=competition]');
     const names=await selector.locator('option').evaluateAll((options,ids)=>options.filter(o=>ids.includes(o.value)).map(o=>o.textContent),[data.id,data.other]);
     assert.equal(new Set(names).size,2);
     await selector.selectOption(data.other);
     await selector.selectOption(data.id);
     await page.locator('[data-action^="match-club:"]').first().click();
     assert.ok(await report.locator('tr').count()>1);
   }else{
     await action('tab:3');await shot('P40');
   }
 }
 if(stage==='A'){
   await go('market',5);
   await go('home');
   await page.getByRole('button',{name:/Vertr.*Saisonende/}).first().click();
   await page.getByRole('heading',{name:'Spielerverträge'}).waitFor();
   await go('home');
   await page.getByRole('button',{name:/Kein Co-Trainer/}).first().click();
   assert.equal(await page.locator('.tabs [aria-pressed=true]').innerText(),'Personal');
   await go('academy');
   await page.getByRole('link',{name:'Personalverwaltung'}).click();
   assert.equal(await page.locator('.tabs [aria-pressed=true]').innerText(),'Personal');
   await action('tab:0');
   await action('club:page:1');
   await page.locator('tbody [data-action^="club:player:"]').first().click();
   await page.getByRole('button',{name:'Auf Merkliste setzen',exact:true}).click();
   await page.locator('#dialog header button').click();
   await action('tab:1');
   assert.equal(await page.locator('tbody tr').count(),1);
   const amounts=await run(`[0,1,40,41].map(n=>{
     const list=GameState.players.filter(p=>p.clubId!==GameState.activeClubId).slice(0,n).map(p=>p.id);
     ensureScouting().shortlists[GameState.activeClubId]=list;
     const m=clubOps.market({mode:'Beobachtung',watch:true,page:100});
     return [m.total,m.page,m.players.length];
   })`);
   assert.deepEqual(amounts,[[0,0,0],[1,0,1],[30,0,30],[30,0,30]]);
   const large=await run("clubOps.market({mode:'Spielersuche',scope:'all',page:9999})");
   assert.equal(large.page,Math.ceil(large.total/40)-1);
   assert.ok(large.players.length>0&&large.players.length<=40);
   await go('sponsor',1);
   await page.locator('[data-action^="club:sponsor:"]').first().click();
   await page.locator('[data-club-form=negotiation]').waitFor();
   const years=page.locator('[data-setting=club-nego-sp-years]');
   await years.selectOption({index:1});
   const expected=await years.inputValue();
   await go('finance');
   assert.equal(await page.locator('[data-club-form=negotiation]').count(),0);
   await go('sponsor',2);
   assert.equal(await years.inputValue(),expected);
   await action('club:cancel:');
   await run('for(let n=0;n<4;n++)advanceBreakWeek();coTrainerLineup();true');
   await run("core.preference('weekPlan','always')");
   await run("core.preference('matchPrep','always')");
   await go('prep');
   await action('match-go:normal');
   await page.getByText('Wochenplanung abschließen',{exact:true}).waitFor();
   await page.waitForTimeout(450);await action('match-go:normal');
   await page.getByText('Zur Begegnung',{exact:true}).waitFor();
   await page.waitForTimeout(450);await action('match-go:prep');
   await page.locator('[data-route=live]').waitFor();
   assert.equal(await run('liveMatchState.phase'),'PREMATCH');
 }
 assert.deepEqual(errors,[]);
 console.log(engine,stage,before?'before':'after','OK');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
