const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const engine=process.argv[2]||'chromium';
const base=process.env.BASE||'http://127.0.0.1:3000/';
const root=path.join(__dirname,'../../candidates/v3.5.0');
const result={engine,checks:[],errors:[]};
const runner=`
startLiveTickerTimer=()=>stopLiveTickerTimer();
export const probe={
  async career(){
    for(const [k,v] of [['sound',false],['preTalk',false],['matchPrep','co'],['weekPlan','co'],['interviews',false]])await core.preference(k,v);
    const d=core.prepare(0);
    await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
    while(GameState.meta.phase==='preseason')advanceBreakWeek();
    await core.save();
    return GameState.matchReports.length;
  },
  start(){startLiveMatchday();liveMatchState.autoPause=false;stopLiveTickerTimer();},
  get shop(){return PackageAudio.select('ambience',['stadium.loop'],PackageAudio.context('home'))?.sound.id;},
  get state(){return {phase:liveMatchState?.phase,minute:liveMatchState?.minute,wait:liveMatchState?.halfAudioWaiting,applied:liveMatchState?.teamTalkApplied};}
};
`;
(async()=>{
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
    await ctx.route('**/test-v3500/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(root+'/kernel.js','utf8')+runner}));
    const page=await ctx.newPage();
    page.on('pageerror',err=>{result.errors.push(err.message);console.log(err)});
    page.on('dialog',d=>d.accept());
    const call=(fn,args)=>page.evaluate(async({body,args})=>{
      const mod=await import('./kernel.js');
      return Function('mod','args','return ('+body+')(mod,args)')(mod,args);
    },{body:String(fn),args});
    const action=id=>page.locator('[data-action="'+id+'"]').first().click({timeout:8000});
    await page.goto(base+'test-v3500/');await page.waitForSelector('[data-action=career]');
    const before=await call(({probe})=>probe.career());
    await page.evaluate(()=>location.hash='settings');await page.waitForSelector('[data-route=settings]');
    await action('import');
    await page.locator('[data-import=sound]').setInputFiles(__dirname+'/../../fixtures/v2.3.0/neutral-sound.zip');
    await page.waitForSelector('text=Neutrales Testsignal installiert.');
    await page.locator('#dialog header button').click();
    await call(({core})=>core.preference('sound',true));
    const available=await call(({probe})=>probe.shop);
    assert.equal(available,'sound-242');
    result.checks.push('Installed sound package prefers 242');
    await call(({core})=>core.preference('sound',false));
    await call(({probe})=>probe.start());
    await page.waitForSelector('[data-route=live]');
    await action('match-control:skip');await page.waitForSelector('[data-action="match-control:half:praise"]');
    assert.equal((await call(({probe})=>probe.state)).phase,'HALFTIME');
    // Capture the real HTMLAudioElement ended event before the app can process kickoff.
    await page.evaluate(()=>{
      const Original=window.Audio;
      window.soundProbe={played:0,ended:0};
      window.Audio=function(...args){
        const audio=new Original(...args);
        window.soundProbe.played++;
        audio.addEventListener('ended',()=>window.soundProbe.ended++);
        return audio;
      }
    });
    await call(({core})=>core.preference('sound',true));
    await action('match-control:half:praise');
    const waiting=await call(({probe})=>probe.state);
    assert.equal(waiting.phase,'HALFTIME');
    await page.waitForFunction(()=>window.soundProbe.ended>=1&&document.querySelector('[data-action="match-control:toggle"]')?.disabled===false,null,{timeout:12000});
    assert.equal((await call(({probe})=>probe.state)).wait,false);
    result.checks.push('Real audio ended before the second half');
    await page.evaluate(()=>{
      window.Audio=function(){
        const audio=document.createElement('audio');
        audio.play=()=>Promise.reject(Error('Playback blocked for test'));
        return audio;
      }
    });
    await action('match-control:half:praise');
    await page.waitForFunction(()=>document.querySelector('[data-action="match-control:toggle"]')?.disabled===false);
    assert.equal((await call(({probe})=>probe.state)).phase,'HALFTIME');
    result.checks.push('Rejected audio releases the halftime gate');
    await call(({core})=>core.preference('sound',false));
    await action('match-control:half:none');
    assert.equal((await call(({probe})=>probe.state)).wait,false);
    await action('match-control:toggle');
    assert.equal((await call(({probe})=>probe.state)).phase,'SECOND_HALF');
    await page.reload();await action('continue');await page.waitForSelector('.club-hero');
    assert.equal(await call(({matchOps})=>matchOps.reports().length),before);
    assert.equal((await call(({probe})=>probe.state)).phase,undefined);
    result.checks.push('Muted halftime works and reload returns before kickoff without a partial result');
    assert.deepEqual(result.errors,[]);
  }finally{
    fs.writeFileSync(__dirname+'/audio-'+engine+'.json',JSON.stringify(result,null,2));
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1});
