const assert=require('node:assert/strict'),fs=require('fs');
const engine=process.argv[2]||'chromium', stage=process.argv[3]||'A', before=process.argv[4]==='before';
const path=before?'test-v3600/':'test-v3601/';
const runner=`
startLiveTickerTimer=()=>stopLiveTickerTimer();
export const probe={
  async career(){
    let seed=3602;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    for(const [k,v] of [['sound',false],['preTalk',true],['matchPrep','co'],['weekPlan','co'],['interviews',false]])await core.preference(k,v);
    const d=core.prepare(0);
    await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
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
