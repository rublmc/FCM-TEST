const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const engine=process.argv[2]||'chromium';
const base=process.env.BASE||'http://127.0.0.1:3000/';
const root=path.join(__dirname,'../../candidates/v3.5.0');
const result={engine,events:[]};
const runner=`
startLiveTickerTimer=()=>stopLiveTickerTimer();
export const probe={
  async career(){
    for(const [k,v] of [['sound',false],['preTalk',false],['matchPrep','co'],['weekPlan','co'],['interviews',false]])await core.preference(k,v);
    const d=core.prepare(0);
    await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
    while(GameState.meta.phase==='preseason')advanceBreakWeek();
    startLiveMatchday();liveMatchState.autoPause=false;
  },
  prepare(){
    const pack=PackageStore.get('sound');
    const template=pack.data.sounds||pack.data;
    const base=template.find(s=>s.id==='sound-242');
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
      if(type==='sound'&&file!=='audio/neutral.wav')window.audioTrace.push(names.get(file));
      return oldUrl(type,file.startsWith('audio/fixture-')?'audio/neutral.wav':file);
    };
  },
  async emit(kind,side,type,text,explicit){
    PackageAudio.stopAll();
    window.audioTrace.length=0;
    window.audioEnds=0;
    const st=liveMatchState;
    const userSide=PackageAudio.context(null).side;
    if(kind==='whistle')SoundFX.playWhistle(type);
    else addLiveTickerEntry(st.minute+"'",side,type,text,explicit);
    return {minute:st.minute,event:type,userSide,triggered:window.audioTrace.slice()};
  }
};
`;
(async()=>{
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const ctx=await browser.newContext({serviceWorkers:'block'});
    await ctx.route('**/test-v3500/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(root+'/kernel.js','utf8')+runner}));
    const page=await ctx.newPage();
    await page.goto(base+'test-v3500/');
    await page.waitForSelector('[data-action=career]');
    await page.evaluate(async()=>{const {probe}=await import('./kernel.js');await probe.career()});
    const file=fs.readFileSync(path.join(__dirname,'../../fixtures/v2.3.0/neutral-sound.zip'));
    await page.evaluate(async bytes=>{
      window.audioTrace=[];window.audioEnds=0;
      const Original=window.Audio;
      window.Audio=function(...args){
        const audio=new Original(...args);
        audio.addEventListener('ended',()=>window.audioEnds++);
        return audio;
      };
      const {core,probe}=await import('./kernel.js');
      await core.install(new File([new Uint8Array(bytes)],'neutral.zip'),'sound');
      await core.preference('sound',true);
      probe.prepare();
    },Array.from(file));
    for(const [event,side,type,text,explicit,expected] of [
      ['ticker','user','card-yellow','Gelbe Karte',null,'fixture-{side}-card'],
      ['ticker','away','injury','Verletzung',null,'fixture-injury'],
      ['ticker','home','info','Eckball','corner','fixture-corner'],
      ['ticker','away','opp-goal','Tor',null,'fixture-away-goal'],
      ['whistle',null,'kickoff','',null,'fixture-kickoff'],
      ['whistle',null,'fulltime','',null,'fixture-fulltime']
    ]){
      const actual=await page.evaluate(async args=>(await import('./kernel.js')).probe.emit(...args),[event,side,type,text,explicit]);
      actual.expected=expected.replace('{side}',actual.userSide);
      assert.deepEqual(actual.triggered,[actual.expected]);
      await page.waitForFunction(()=>window.audioEnds>0,null,{timeout:8000});
      actual.playback='ended';
      result.events.push(actual);
    }
  }finally{
    fs.writeFileSync(__dirname+'/audio-routing-'+engine+'.json',JSON.stringify(result,null,2));
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
