const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium, webkit } = require('playwright');

const engine=process.argv[2]||'chromium';
const fixture=process.env.FCM_FIXTURES;
const base=process.env.BASE||'http://127.0.0.1:4002/';
const before=process.argv.includes('before');
const version=before?'test-v4001':'test-v4002';
const extra=`
startLiveTickerTimer=()=>stopLiveTickerTimer();
export const probe={
  async career(){
    for(const [key,value] of [['sound',true],['preTalk',true],['matchPrep','co'],['weekPlan','co'],['interviews',false]])await core.preference(key,value);
    const d=core.prepare(0);await d.create('Asset QA',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
    for(let i=0;i<4;i++)advanceBreakWeek();
    coTrainerLineup();startFromMatchPreparation();liveMatchState.autoPause=false;
  },
  intro(){
    liveMatchState.phase='PREMATCH';liveMatchState.preTalk=null;liveMatchState.preTalkStrBonus=0;
    queueMatchUpdate();return true;
  },
  half(){
    liveMatchState.phase='HALFTIME';liveMatchState.teamTalkApplied=false;liveMatchState.teamTalkId=null;liveMatchState.halfAudioWaiting=false;
    queueMatchUpdate();return true;
  },
  recordAudio(){
    window.trace=[];window.loops=[];const urls=new Map();
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.loop)loops.push({start:this.loopStart,end:this.loopEnd});
      return start.apply(this,args);
    };
    const get=PackageStore.url.bind(PackageStore);
    PackageStore.url=(kind,file)=>{const src=get(kind,file);urls.set(src,file);return src;};
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      const file=urls.get(this.src);
      if(!file)return play.call(this);
      const event={file,started:false,ended:false};
      trace.push(event);
      this.addEventListener('ended',()=>event.ended=true,{once:true});
      const result=play.call(this);
      result.then(()=>event.started=true,error=>event.error=error.name);
      return result;
    };
  },
  async ambience(fade){
    PackageAudio.stopAll();await core.preference('stadiumCrossfade',fade);
    Object.assign(liveMatchState,{phase:'FIRST_HALF',isPaused:false});
    SoundFX.syncAmbience();
  },
  crests(){
    const celtic=createExtClub('Celtic Glasgow','SC',8,1);
    const bodo=createExtClub('Bodø/Glimt','NO',7,1);
    const friendly=ensureFriendlyOpponent({oppName:'Celtic Glasgow',oppStrength:8});
    const synthetic=createExtClub('SV Biberach','DE',5,5,true);
    const alternate=createExtClub('TSV Bocholt','DE',5,5,true);
    const generated=clubCrestById(synthetic);
    const own=GameState.clubs[GameState.activeClubId];
    return {real:[celtic,bodo,friendly].map(id=>clubCrestById(id)),generated,again:clubCrestById(synthetic),
      alternate:clubCrestById(alternate),free:clubCrestById('free'),own:clubCrestById(own.id),synthetic,celtic};
  },
  injectFixture(id){
    const original=liveMatchState.userMatch;
    const ai=getExtClub(id);
    original.awayId=id;original.awayName=ai.name;
    return true;
  }
};`;

async function main(){
  const browser=await (engine==='webkit'?webkit.launch():chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}));
  try{
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
    await context.route('**/kernel.js',async route=>{
      const response=await route.fetch();
      await route.fulfill({response,body:(await response.text())+extra});
    });
    const page=await context.newPage();
    page.setDefaultTimeout(45000);
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('dialog',dialog=>dialog.accept());
    await page.goto(base+version+'/');await page.waitForSelector('[data-action=career]');
    const call=(method,...args)=>page.evaluate(async ({method,args})=>(await import('./kernel.js')).probe[method](...args),{method,args});
    for(const kind of ['sound','graphics']){
      const bytes=[...await fs.readFile(path.join(fixture,kind+'.zip'))];
      const result=await page.evaluate(async ({kind,bytes})=>{
        const {core}=await import('./kernel.js');const p=await core.install(new File([Uint8Array.from(bytes)],kind+'.zip'),kind);
        return p.warnings;
      },{kind,bytes});
      if(kind==='sound'&&!before)assert.equal(result.length,1);
    }
    await call('career');await page.locator('[data-route=live]').waitFor();await call('recordAudio');
    const action=id=>page.locator('[data-action="'+id+'"]').first().click();
    const choices=before?['humor']:['humor','motivate','calm','tactics','fire'];
    for(const choice of choices){
      const ids=[];
      for(let i=0;i<(before?1:4);i++){
        const count=await page.evaluate(()=>trace.length);
        await call('intro');await action('match-control:pre:'+choice);
        if(before){
          assert.equal(await page.evaluate(()=>trace.length),count);continue;
        }
        await page.waitForFunction(count=>trace[count]?.ended,count);
        const event=await page.evaluate(count=>trace[count],count);
        assert.equal(event.started,true);
        ids.push(event.file);
      }
      if(!before){
        assert.equal(new Set(ids.slice(0,3)).size,3);
        assert.ok(ids.every((id,i)=>i===0||id!==ids[i-1]));
      }
      console.log(choice,ids);
    }
    if(before)return;
    for(const choice of ['praise','calm','tactical','wake_up']){
      await call('half');
      const count=await page.evaluate(()=>trace.length);
      await action('match-control:half:'+choice);
      await page.waitForFunction(count=>trace[count]?.ended,count);
      await page.waitForFunction(async()=>!(await import('./kernel.js')).matchOps.live().halfWaiting);
      assert.equal(await page.evaluate(count=>trace[count].started,count),true);
      console.log(choice,await page.evaluate(count=>trace[count].file,count));
    }
    await call('half');await action('match-control:half:praise');await action('match-control:stop-audio');
    await page.waitForFunction(async()=>!(await import('./kernel.js')).matchOps.live().halfWaiting);
    for(const [index,fade] of [0,220,400].entries()){
      const current=await page.evaluate(()=>loops.length);
      await call('ambience',fade);
      await page.waitForFunction(count=>loops.length>count,current);
      const loop=await page.evaluate(()=>loops.at(-1));
      assert.ok(Math.abs(loop.start-[.65,.22,.4][index])<.001);
      assert.ok(loop.end>10);
      console.log('242',fade,loop);
    }
    const beforeMute=await page.evaluate(()=>trace.length);
    await page.evaluate(async()=>{await (await import('./kernel.js')).core.preference('sound',false)});
    await call('intro');await action('match-control:pre:humor');
    assert.equal(await page.evaluate(()=>trace.length),beforeMute);
    const data=await call('crests');
    assert.equal(data.free,null);
    assert.deepEqual(data.generated,data.again);
    assert.notDeepEqual(data.generated,data.alternate);
    assert.ok(data.real.every(value=>typeof value==='string'&&value.startsWith('blob:')));
    assert.deepEqual(await page.evaluate(async urls=>Promise.all(urls.map(async url=>{const img=new Image();img.src=url;await img.decode();return img.naturalWidth>0})),data.real),[true,true,true]);
    await call('injectFixture',data.synthetic);await call('intro');
    for(const width of [320,375,390,430,1280]){
      await page.setViewportSize({width,height:844});
      await page.getByText('SV Biberach',{exact:true}).first().waitFor();
      assert.equal(await page.locator('.scoreboard').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
    }
    const crest=page.locator('.scoreboard .crest').last();
    assert.equal(await crest.locator('svg text').textContent(),data.generated.initials);
    assert.equal(await crest.locator('img').count(),0);
    await page.setViewportSize({width:390,height:844});
    await page.locator('.scoreboard').screenshot({path:path.join(__dirname,'screens',engine+'-fallback.png')});
    await call('injectFixture',data.celtic);await call('intro');
    await page.waitForFunction(()=>[...document.querySelectorAll('.scoreboard .crest img')].some(img=>img.complete&&img.naturalWidth));
    assert.deepEqual(errors,[]);
    console.log(engine,browser.version(),'Paketimport, Ansprache, Halbzeit, Wappen und Mobilbreiten PASS');
  }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
