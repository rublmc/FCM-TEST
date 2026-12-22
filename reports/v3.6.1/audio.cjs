const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const engine=process.argv[2]||'chromium';
const base=process.env.BASE||'http://127.0.0.1:3000/';
const root=path.join(__dirname,'../../candidates/v3.6.1');
const result={engine,events:[]};
const runner=`
startLiveTickerTimer=()=>stopLiveTickerTimer();
export const probe={
  async career(){
    let seed=3602;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    for(const [k,v] of [['sound',false],['preTalk',false],['matchPrep','co'],['weekPlan','co'],['interviews',false]])await core.preference(k,v);
    const d=core.prepare(0);
    await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
    for(let n=0;n<4;n++)advanceBreakWeek();
    coTrainerLineup();startFromMatchPreparation();liveMatchState.autoPause=false;
  },
  prepare(){
    const pack=PackageStore.get('sound');
    const template=pack.data.sounds||pack.data;
    const base=template.find(s=>s.id==='sound-242');base.loopCrossfadeMs=650;
    for(const [id,event,meta] of [
        ['fixture-home-card','card',{side:'home',priority:50}],
        ['fixture-away-card','card',{side:'away',priority:50}],
        ['fixture-injury','injury',{priority:1}],
        ['fixture-corner','corner',{}],
        ['fixture-kickoff','kickoff',{}],
        ['fixture-fulltime','fulltime',{}],
        ['fixture-away-goal','goal',{side:'away'}]
    ])template.push({...base,id,soundNumber:null,file:'audio/'+id+'.wav',category:'events',event,loopCrossfadeMs:0,...meta});
    const oldUrl=PackageStore.url.bind(PackageStore);
    const names=new Map(template.map(s=>[s.file,s.id]));
    PackageStore.url=(type,file)=>{
      if(type==='sound'&&file!==base.file)window.audioTrace.push(names.get(file));
      return oldUrl(type,file.startsWith('audio/fixture-')?base.file:file);
    };
  },
  sync(paused,phase){Object.assign(liveMatchState,{isPaused:paused,phase});SoundFX.syncAmbience()},
  goal(){PackageAudio.ticker("opp-goal","away","Tor")},
};
`;
(async()=>{
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const ctx=await browser.newContext({serviceWorkers:'block'});
    await ctx.route('**/test-v3601/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(root+'/kernel.js','utf8')+runner}));
    const page=await ctx.newPage();
    page.on('dialog',d=>d.accept());page.setDefaultTimeout(15000);page.on('console',m=>console.log(m.text()));
    await page.goto(base+'test-v3601/');
    await page.waitForSelector('[data-action=career]');
    await page.evaluate(async()=>{const {probe}=await import('./kernel.js');await probe.career()});
    const file=fs.readFileSync(process.env.AUDIO_FIXTURE||path.join(__dirname,'../../fixtures/v2.3.0/neutral-sound.zip'));
    await ctx.route('**/neutral.zip',r=>r.fulfill({body:file,contentType:'application/zip'}));
    await page.evaluate(async ()=>{
      const bytes=await (await fetch('./neutral.zip')).arrayBuffer();
      window.beds=[];window.audioTrace=[];window.audioEnds=0;
      const Original=window.Audio;
      window.Audio=function(...args){
        const audio=new Original(...args);
        window.beds.push(audio);
        audio.addEventListener('ended',()=>window.audioEnds++);
        return audio;
      };
      const {core,probe}=await import('./kernel.js');
      await core.install(new File([new Uint8Array(bytes)],'neutral.zip'),'sound');
      await core.preference('sound',true);
      probe.prepare();
    });
    const sync=(pause=false,phase='FIRST_HALF')=>page.evaluate(async a=>(await import('./kernel.js')).probe.sync(...a),[pause,phase]);
    await sync();
    console.log(engine,await page.evaluate(()=>[audioTrace,beds.map(b=>[b.error?.message,b.paused,b.currentTime,b.readyState,b.canPlayType("audio/wav")])]));
    const playing=()=>page.evaluate(()=>beds.filter(b=>b.loop&&!b.paused).length);
    await page.waitForFunction(()=>beds.some(b=>b.loop&&b.currentTime>0));
    console.log('media',await page.evaluate(()=>beds.map(b=>[b.duration,b.currentTime,b.readyState])));
    await page.evaluate(async()=>{(await import('./kernel.js')).probe.goal()});
    await page.waitForFunction(()=>beds.some(b=>!b.loop&&!b.paused));
    assert.ok(await playing());
    const samples=await page.evaluate(async countSamples=>{
      let peak=0,gaps=0;
      for(let i=0;i<countSamples;i++){
        const count=beds.filter(b=>b.loop&&!b.paused).length;
        if(!count)gaps++;
        peak=Math.max(peak,count);
        await new Promise(r=>setTimeout(r,20));
      }
      return {peak,gaps,media:beds.filter(b=>b.loop).map(b=>[b.currentTime,b.duration,b.paused])};
    },process.env.AUDIO_FIXTURE?1120:220);
    console.log(engine,samples);
    assert.equal(samples.gaps,0);assert.equal(samples.peak,2);
    await page.evaluate(()=>beds.forEach(b=>b.pause()));
    await page.waitForFunction(()=>beds.some(b=>b.loop&&!b.paused),null,{timeout:2500});
    await sync(true);assert.equal(await playing(),0);
    await sync();assert.ok(await playing());
    await sync(false,'HALFTIME');assert.equal(await playing(),0);
    await sync(false,'SECOND_HALF');assert.ok(await playing());
    console.log('242 event, crossfade, interruption, pause, halftime and restart OK');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
