const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const engine=process.argv[2]||'chromium';
const crossfade=process.env.CROSSFADE_TEST;
const base=process.env.BASE||'http://127.0.0.1:3000/';
const root=path.join(__dirname,'../../candidates/v4.9.0');
const result={engine,events:[]};
const runner=`
startLiveTickerTimer=()=>stopLiveTickerTimer();
export const probe={
  async career(){
    let seed=3603;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    for(const [k,v] of [['sound',false],['preTalk',false],['matchPrep','co'],['weekPlan','co'],['interviews',false]])await core.preference(k,v);
    const d=core.prepare(0);
    await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
    for(let n=0;n<4;n++)advanceBreakWeek();
    coTrainerLineup();startFromMatchPreparation();liveMatchState.autoPause=false;
  },
  prepare(){
    const pack=PackageStore.get('sound');
    const template=pack.data.sounds||pack.data;
    for(let i=template.length-1;i>=0;i--)if(['chance','goal','praise'].includes(template[i].event))template.splice(i,1);
    const base=template.find(s=>s.id==='sound-242');base.loopCrossfadeMs=650;
    for(const [id,event,meta] of [
        ['fixture-home-card','card',{side:'home',priority:50}],
        ['fixture-away-card','card',{side:'away',priority:50}],
        ['fixture-injury','injury',{priority:1}],
        ['fixture-corner','corner',{}],
        ['fixture-kickoff','kickoff',{}],
        ['fixture-fulltime','fulltime',{}],
        ['fixture-away-goal','goal',{side:'away'}],
        ['fixture-home-goal','goal',{side:'home'}],
        ['fixture-home-chance','chance',{side:'home'}],
        ['fixture-kickoff-b','kickoff',{}],
        ['fixture-half-praise','praise',{}]
    ])template.push({...base,id,soundNumber:null,file:'audio/'+id+'.wav',category:event==='praise'?'teamTalk':'events',event,loopCrossfadeMs:0,...meta});
    const oldUrl=PackageStore.url.bind(PackageStore);
    const names=new Map(template.map(s=>[s.file,s.id]));
    PackageStore.url=(type,file)=>{
      if(type==='sound'&&file!==base.file)window.audioTrace.push(names.get(file));
      return oldUrl(type,file.startsWith('audio/fixture-')?base.file:file);
    };
  },
  sync(paused,phase){Object.assign(liveMatchState,{isPaused:paused,phase});SoundFX.syncAmbience()},
  event(name,side){PackageAudio.ticker('info',side,'Test',name)},
  async reset(mode){
    PackageAudio.resetPackage();
    if(mode==='reject'){
      const context=SoundFX.ensure();
      context.decodeAudioData=()=>Promise.reject(Error('Test: Decoder lehnt Datei ab'));
    }
    SoundFX.syncAmbience();
  },
  half(){matchOps.control('half','praise');return liveMatchState.halfAudioWaiting},
  halfState(){return [liveMatchState.halfAudioWaiting,liveMatchState.teamTalkId,liveMatchState.teamTalkApplied]},
  skipHalf(){matchOps.control('stop-audio')},
  repeatHalf(){matchOps.control('half','calm');return this.halfState()},
  async ambience(enabled,volume){
    await core.preference('packageAudio',{...(getSetting('packageAudio')||{}),ambience:{enabled,volume}});
    return PackageAudio.settings('ambience');
  },
  goal(){PackageAudio.ticker("opp-goal","away","Tor")},
};
`;
(async()=>{
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const ctx=await browser.newContext({serviceWorkers:'block'});
    let source=fs.readFileSync(root+'/kernel.js','utf8');
    if(process.env.QA_BYPASS_MIXER){
      const marker="if(output?.state==='running'){\n                try {\n                    const source=output.createMediaElementSource(audio);";
      if(!source.includes(marker))throw Error('Missing media mixer hook');
      source=source.replace(marker,marker.replace("output?.state==='running'","false"));
    }
    await ctx.route('**/test-v4900/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:source+runner}));
    const page=await ctx.newPage();
    page.on('dialog',d=>d.accept());page.setDefaultTimeout(60000);page.on('console',m=>console.log(m.text()));
    await page.goto(base+'test-v4900/');
    await page.waitForSelector('[data-action=career]');
    if(crossfade!==undefined){
      await page.goto(base+'test-v4900/#settings');
      const control=page.locator('[data-option=stadiumCrossfade]');
      await control.waitFor();
      assert.deepEqual(await control.locator('option').allTextContents(),['Nach Paketangabe','220 ms','400 ms']);
      assert.equal(await page.locator('[data-option=stadiumSound242]').count(),0);
      assert.equal(await control.inputValue(),'0');
      if(crossfade==='0'){
        await control.selectOption('400');
        await page.waitForFunction(async()=>(await import('./kernel.js')).core.profile().stadiumCrossfade===400);
      }
      await control.selectOption(crossfade);
      await page.waitForFunction(async value=>(await import('./kernel.js')).core.profile().stadiumCrossfade===Number(value),crossfade);
      await page.reload();
      assert.equal(await control.inputValue(),crossfade);
      assert.equal(await page.evaluate(async ()=>(await import('./kernel.js')).core.profile().stadiumCrossfade),Number(crossfade));
      if(engine==='chromium'&&crossfade==='400')
        await control.locator('..').screenshot({path:__dirname+'/screens/P59-Crossfade.jpg'});
      await page.getByRole('heading',{name:'Sound',exact:true}).click();
    }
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
    if(crossfade!==undefined){
      const fade=await page.evaluate(()=>loops[0].source.loopStart);
      const expected=Number(crossfade||0)/1000||0.65;
      assert.ok(Math.abs(fade-expected)<.001);
      assert.equal(await playing(),1);
      await sync(true);
      await page.waitForFunction(()=>loops[0].stopped&&loops[0].disconnected);
      assert.equal(await playing(),0);
      console.log(JSON.stringify({engine,saved:Number(crossfade),effectiveSeconds:fade,oneLoop:true,pause:true}));
      return;
    }
    await page.evaluate(async()=>{(await import('./kernel.js')).probe.goal()});
    await page.waitForFunction(()=>beds.some(b=>!b.loop&&!b.paused));
    assert.equal(await playing(),1);
    if(!process.env.AUDIO_EXT_ONLY){
      const samples=await page.evaluate(async()=>{
        const {meter,source,start}=loops[0], data=new Float32Array(meter.fftSize);
        let count=0,gaps=0,peak=0;
        const duration=source.buffer.duration;
        const until=start+duration*2+1;
        const stop=performance.now()+60000;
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
      assert.ok(samples.elapsed>samples.duration*2&&samples.count>10);
      assert.ok(Math.abs(samples.fade-Math.min(.65,samples.duration*.1))<.001);
      assert.equal(samples.gaps,0);
    }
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
    const invoke=(name,...args)=>page.evaluate(async ({name,args})=>(await import('./kernel.js')).probe[name](...args),{name,args});
    for(const [event,side,id] of [['card','home','fixture-home-card'],['card','away','fixture-away-card'],['chance','home','fixture-home-chance'],['goal','home','fixture-home-goal']]){
      await invoke('reset');
      await invoke('event',event,side);
      console.log('Event',event,side,await page.evaluate(()=>audioTrace.slice(-4)));
      await page.waitForFunction(id=>audioTrace.includes(id)&&beds.some(b=>!b.paused&&!b.loop),id);
    }
    for(let i=0;i<5;i++){await invoke('reset');await invoke('event','kickoff','home');}
    assert.ok(await page.evaluate(()=>audioTrace.includes('fixture-kickoff')&&audioTrace.includes('fixture-kickoff-b')));
    await sync(false,'HALFTIME');
    assert.equal(await invoke('half'),true);
    await page.waitForFunction(()=>['talk','fixture-half-praise'].includes(audioTrace.at(-1))&&beds.some(b=>!b.paused&&!b.loop));
    await invoke('skipHalf');
    assert.deepEqual(await invoke('halfState'),[false,'praise',true]);
    assert.deepEqual(await invoke('repeatHalf'),[false,'praise',true]);
    await sync(false,'SECOND_HALF');
    await invoke('reset','reject');
    await page.waitForTimeout(1000);console.log('fallback',await page.evaluate(()=>beds.slice(-4).map(b=>[b.loop,b.paused,b.currentTime,b.error?.message,b.readyState])));
    await page.waitForFunction(()=>beds.some(b=>b.loop&&!b.paused&&b.currentTime>0.15));
    if(!process.env.LARGE_AUDIO_FIXTURE){ console.log("OK through decode fallback");return; }
    const large=fs.readFileSync(process.env.LARGE_AUDIO_FIXTURE);
    await ctx.route('**/large.zip',r=>r.fulfill({body:large,contentType:'application/zip'}));
    await page.evaluate(async()=>{
      const bytes=await (await fetch('./large.zip')).arrayBuffer();
      const {core,probe}=await import('./kernel.js');
      await core.install(new File([bytes],'large.zip'),'sound');
      await probe.reset();
    });
    await page.waitForFunction(()=>beds.some(b=>b.loop&&!b.paused&&b.currentTime>0.15));
    if(engine==='chromium'){
      await ctx.setOffline(true);
      assert.equal(await page.evaluate(()=>fetch('./missing-offline').then(()=>true,()=>false)),false);
      await sync(true);
      await sync(false,'SECOND_HALF');
      await page.waitForFunction(()=>beds.some(b=>b.loop&&!b.paused&&b.currentTime>0.15));
      console.log('Offline restart from locally imported sound OK');
    }
    assert.deepEqual(await invoke('ambience',false,0.25),{enabled:false,volume:0.25});
    await page.waitForFunction(()=>beds.every(b=>b.paused));
    assert.deepEqual(await invoke('ambience',true,0.25),{enabled:true,volume:0.25});
    await page.waitForFunction(()=>beds.some(b=>b.loop&&!b.paused&&b.currentTime>0.15));
    await page.evaluate(async()=>{await (await import('./kernel.js')).core.preference('sound',false)});
    await page.waitForFunction(()=>beds.every(b=>b.paused));
    console.log('Home/away routes, kickoff variation, half-time cancellation, decoder fallback, large asset routing and mute OK');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
