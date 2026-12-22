const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const engine=process.argv[2]||'chromium';
const base=process.env.BASE||'http://127.0.0.1:3000/';
const root=path.join(__dirname,'../../candidates/v3.6.2');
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
    await ctx.route('**/test-v3602/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(root+'/kernel.js','utf8')+runner}));
    const page=await ctx.newPage();
    page.on('dialog',d=>d.accept());page.setDefaultTimeout(15000);page.on('console',m=>console.log(m.text()));
    await page.goto(base+'test-v3602/');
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
      probe.prepare();
    });
    const sync=(pause=false,phase='FIRST_HALF')=>page.evaluate(async a=>(await import('./kernel.js')).probe.sync(...a),[pause,phase]);
    await page.evaluate(()=>{
      window.loops=[];
      const proto=AudioBufferSourceNode.prototype,original=proto.start;
      proto.start=function(...args){
        if(this.loop&&this.loopStart>0){
          const meter=this.context.createAnalyser();
          this.connect(meter);
          const rec={meter,source:this,start:this.context.currentTime,ended:false};
          const stop=this.stop.bind(this),disconnect=this.disconnect.bind(this);
          this.stop=(...args)=>{stop(...args);rec.stopped=true};
          this.disconnect=(...args)=>{disconnect(...args);rec.disconnected=true};
          loops.push(rec);
          this.addEventListener('ended',()=>rec.ended=true);
        }
        return original.apply(this,args);
      };
    });
    await page.evaluate(async()=>{await (await import('./kernel.js')).core.preference('sound',true)});
    await sync();
    await page.waitForFunction(()=>loops.length>0&&loops[0].source.context.currentTime>loops[0].start+.15);
    const playing=()=>page.evaluate(()=>loops.filter(l=>!l.ended&&!l.stopped).length);
    await page.evaluate(async()=>{(await import('./kernel.js')).probe.goal()});
    await page.waitForFunction(()=>beds.some(b=>!b.loop&&!b.paused));
    assert.equal(await playing(),1);
    const samples=await page.evaluate(async()=>{
      const {meter,source,start}=loops[0], data=new Float32Array(meter.fftSize);
      let count=0,gaps=0,peak=0;
      const duration=source.buffer.duration;
      const until=start+duration+1;
      const stop=performance.now()+45000;
      while(source.context.currentTime<until&&performance.now()<stop){
        meter.getFloatTimeDomainData(data);
        const amplitude=data.reduce((a,b)=>Math.max(a,Math.abs(b)),0);
        peak=Math.max(peak,amplitude);
        if(amplitude<.0001)gaps++;
        count++;
        await new Promise(r=>setTimeout(r,25));
      }
      return {duration,fade:source.loopStart,elapsed:source.context.currentTime-start,count,gaps,peak};
    });
    console.log(engine,samples);
    assert.ok(samples.elapsed>samples.duration&&samples.count>10);
    assert.ok(Math.abs(samples.fade-Math.min(.65,samples.duration*.1))<.001);
    assert.equal(samples.gaps,0);
    console.log("pre-pause",await page.evaluate(()=>loops.map(l=>[l.ended,l.stopped,l.source.loopStart])));
    await sync(true);await page.waitForFunction(()=>loops[0].stopped&&loops[0].disconnected);assert.equal(await playing(),0);
    await sync();console.log('resume',await page.evaluate(()=>[loops.map(l=>[l.ended,l.source.loopStart,l.source.context.state]),beds.length]));await page.waitForFunction(()=>loops.length===2);assert.equal(await playing(),1);
    await sync(false,'HALFTIME');await page.waitForFunction(()=>loops[1].stopped&&loops[1].disconnected);assert.equal(await playing(),0);
    await sync(false,'SECOND_HALF');await page.waitForFunction(()=>loops.length===3);assert.equal(await playing(),1);
    console.log('242 event, crossfade, pause, halftime and restart OK');
    const interrupted=await page.evaluate(async()=>{
      const ctx=loops[2].source.context;
      return Promise.race([ctx.suspend().then(()=>true),new Promise(resolve=>setTimeout(()=>resolve(false),3000))]);
    });
    if(!interrupted)throw Error('Host did not acknowledge artificial AudioContext suspension');
    await page.waitForTimeout(1000);
    if(await page.evaluate(()=>loops[2].source.context.state!=='running')){
      console.log('Resume with user gesture');
      await page.mouse.click(1,1);
    }
    await page.waitForFunction(()=>loops[2].source.context.state==='running');
    console.log('AudioContext restart OK');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
