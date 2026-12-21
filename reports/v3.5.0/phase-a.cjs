const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const engine=process.argv[2]||'chromium';
const base=process.env.BASE||'http://127.0.0.1:3000/';
const root=path.join(__dirname,'../../candidates/v3.5.0');
const result={engine,checks:[],errors:[],screens:[]};
const runner=`
export const probe={
  async career(){
    for(const [k,v] of [['sound',false],['preTalk',false],['matchPrep','co'],['weekPlan','co'],['interviews',false]])await core.preference(k,v);
    const d=core.prepare(0);
    await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
    while(GameState.meta.phase==='preseason')advanceBreakWeek();
    await core.save();
  },
  longValues(){
    const p=getClubPlayers()[0];
    p.name='Maximilian Alexander '+('Waldschmidt'.repeat(10));
    addInbox('🗞️','Nachricht '+('Betreff'.repeat(80)),'Text '+('Nachrichtentext'.repeat(100)),'squad');
    return p.name;
  },
  start(){startLiveMatchday();liveMatchState.autoPause=false;},
  get state(){return {phase:liveMatchState.phase,minute:liveMatchState.minute,paused:liveMatchState.isPaused,subs:liveMatchState.subsUsed};},
  get date(){return GameState.meta.currentDate;},
  privateAudio(){
    const ctx=PackageAudio.context('home');
    const choices=[['ambience','stadium.loop'],['teamTalk','praiseStrong'],['negotiation','rejected'],['negotiation','positive']];
    return choices.map(([c,e])=>PackageAudio.select(c,[e],ctx)?.sound.id);
  },
  privatePlay(){return PackageAudio.play('teamTalk',['praiseStrong'],PackageAudio.context(null));},
  route242(){return packageSoundRoute({id:'s242',file:'audio/stadion/242.mp3',category:'events',event:'corner',stadiumSize:'large'});}
};
`;
(async()=>{
  fs.mkdirSync(__dirname+'/screens',{recursive:true});
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},hasTouch:true});
    await ctx.route('**/test-v3500/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(root+'/kernel.js','utf8')+runner}));
    const page=await ctx.newPage();
    page.on('pageerror',err=>result.errors.push(err.message));
    page.on('dialog',d=>d.accept());
    const call=(fn,args)=>page.evaluate(async({body,args})=>{
      const mod=await import('./kernel.js');
      return Function('mod','args','return ('+body+')(mod,args)')(mod,args);
    },{body:String(fn),args});
    const action=id=>page.locator('[data-action="'+id+'"]').first().click({timeout:8000});
    const go=async route=>{await page.evaluate(r=>location.hash=r,route);await page.waitForSelector('[data-route="'+route+'"] #content>*');};
    const shot=async label=>{await page.screenshot({path:__dirname+'/screens/'+engine+'-'+label+'.png'});result.screens.push(label);};
    const noOverflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),await page.evaluate(()=>innerWidth));
    await page.goto(base+'test-v3500/');
    await page.waitForSelector('[data-action=career]');
    await call(({probe})=>probe.career());
    if(process.env.FCM_PRIVATE_TEST_PACKAGE){
      await go('settings');await action('import');
      await page.locator('[data-import=sound]').setInputFiles(process.env.FCM_PRIVATE_TEST_PACKAGE);
      await page.waitForFunction(async()=>Boolean((await import('./kernel.js')).core.packages().find(p=>p.key==='sound')));
      await page.locator('#dialog header button').click();
      await call(({core})=>core.preference('sound',true));
      const ids=await call(({probe})=>probe.privateAudio());
      assert.equal(ids[1],'s001');assert.equal(ids[2],'s247');assert.equal(ids[3],undefined);assert.ok(ids[0]==null);
      assert.equal((await call(({probe})=>probe.route242())).event,'stadium.loop');
      await page.evaluate(()=>{
        const AudioElement=window.Audio;
        window.ended=false;
        window.Audio=function(...args){
          const audio=new AudioElement(...args);
          audio.addEventListener('ended',()=>window.ended=true,{once:true});
          return audio;
        };
      });
      assert.equal(await call(({probe})=>probe.privatePlay()),true);
      await page.waitForFunction(()=>window.ended,{timeout:15000});
      await call(({core})=>core.preference('sound',false));
      result.checks.push({privateIds:ids,physicalSpeechEnded:true,missing242:true});
    }
    await call(({probe})=>probe.longValues());
    await go('squad');
    for(const width of [320,375,390,430,480,1280,1440,1920]){
      await page.setViewportSize({width,height:width<600?844:900});
      for(const tab of [0,1,2]){
        await action('tab:'+tab);
        await noOverflow();
        const tables=await page.locator('.data-table, .data-table table, .data-table td').evaluateAll(nodes=>
          nodes.map(n=>[n.scrollWidth,n.clientWidth]).filter(([content,width])=>content-width>1));
        assert.deepEqual(tables,[]);
        assert.ok(await page.locator('.data-table .nat-flag,.data-table .nat-placeholder').count());
        if(width===320||width===1440)await shot('squad-'+tab+'-'+width);
      }
    }
    result.checks.push('Roster, status and contracts show nationalities without document or table overflow at eight widths');
    await page.setViewportSize({width:390,height:844});
    await go('calendar');
    const date=await call(({probe})=>probe.date);
    const dateLabel=date.split('-').reverse().join('.');
    await action('match-day:'+date);
    assert.ok((await page.locator('#dialog-title').textContent()).includes(dateLabel));
    assert.equal(await call(({probe})=>probe.date),date);
    await page.locator('#dialog header button').click();
    await action('tab:2');await noOverflow();await shot('calendar-week');
    await go('league');await action('tab:4');
    assert.ok(await page.getByText('Weltrangliste',{exact:true}).isVisible());
    await noOverflow();await shot('national');
    await go('office');await noOverflow();await shot('news');
    await go('prep');await call(({probe})=>probe.start());
    await page.waitForSelector('[data-route=live]');
    assert.equal(await page.locator('.team-pitch').count(),0);
    await action('tab:1');
    const paused=await call(({probe})=>probe.state);
    assert.ok(paused.paused);
    assert.equal(await page.locator('.team-pitch [data-pitch-slot]').count(),11);
    assert.equal(await page.locator('.live-reserves button').count(),10);
    await action('match-pick:pitch:1');
    await page.locator('.live-reserves button:not(:disabled)').first().click();
    await action('match-sub');
    const completed=await call(({probe})=>probe.state);
    assert.equal(completed.subs,paused.subs+1);
    assert.equal(completed.minute,paused.minute);
    await noOverflow();await shot('live-pitch');
    await action('tab:0');assert.ok((await call(({probe})=>probe.state)).paused);
    assert.equal(await page.locator('.team-pitch').count(),0);
    await shot('ticker');
    await action('match-control:toggle');assert.equal((await call(({probe})=>probe.state)).paused,false);
    result.checks.push('Live pitch with eleven slots and ten reserves, confirmed substitution at same minute, explicit resume; ticker has no pitch');
    assert.deepEqual(result.errors,[]);
  }finally{
    fs.writeFileSync(__dirname+'/phase-a-'+engine+'.json',JSON.stringify(result,null,2));
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
