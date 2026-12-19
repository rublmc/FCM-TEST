const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium,webkit,devices}=require('playwright');
const which=process.env.FCM_BROWSER||'chromium';
const fixture=process.env.FCM_FIXTURES || 'fixtures-neutral';
const base=process.env.FCM_URL||'http://127.0.0.1:3000/test-v2210';

async function main(){
 const engine=which==='webkit'?webkit:chromium;
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM_PATH,args:['--autoplay-policy=no-user-gesture-required']}:{});
 const result={browser:which,passed:false};
 try{
  const page=await browser.newPage({...devices['iPhone 13']});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.dismiss());
  await page.goto(base+'/start.html');
  await page.locator('#btn-new-game').click();
  await page.locator('#btn-career-db-import').click();
  await page.locator('[data-package-import="database"]').setInputFiles(fixture+'/neutral-database.zip');
  await page.locator('[data-package-export="database:neutral-database"]').waitFor();
  await page.locator('#btn-import-back').click();
  await page.locator('[data-career-db="database:neutral-database"]').click();
  await page.locator('#input-manager-name').fill('Audioprüfung');
  await page.locator('#btn-step1-next').click();
  await page.locator('#btn-world-next').click();
  await page.locator('.country-select-btn[data-country="DE"]').click();
  await page.locator('.club-pick-btn[data-club="neutral-0"]').click();
  await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId==='neutral-0'&&document.querySelector('#main-viewport').childElementCount);
  await page.evaluate(()=>openNavigationItem('settings'));
  await page.locator('[data-package-import="sound"]').setInputFiles(fixture+'/neutral-sound.zip');
  await page.locator('[data-package-export="sound"]').waitFor();
  const play=()=>page.locator('[data-talk="praise"]').click();
  const state=()=>page.evaluate(()=>({phase:liveMatchState.phase,waiting:!!liveMatchState.halfAudioWaiting,applied:!!liveMatchState.teamTalkApplied}));
  await page.evaluate(()=>{
    setSetting('preTalk',false);
    GameState.meta.phase='season';
    ensureAllSchedulesInitialized();
    const uid=GameState.activeClubId;
    startLiveSession({mode:'friendly',booking:{venue:'home',oppClubId:'neutral-1'},date:getCurrentGameDate(),breakKey:'pre',week:1});
    stopLiveTickerTimer();
    UI.currentView='liveticker';
    window.halfTestReset=()=>{
      PackageAudio.stopAll();
      stopLiveTickerTimer();
      const st=liveMatchState;
      Object.assign(st,{phase:'HALFTIME',minute:45,isPaused:true,teamTalkApplied:false,prevMotDelta:0,halfAudioWaiting:false,activeSubTab:'overview'});
      renderView('liveticker');
    };
    halfTestReset();
  });
  const routing=await page.evaluate(()=>{
   const home=PackageAudio.context('home'),away=PackageAudio.context('away');
   return {
    homeOnly:PackageAudio.select('events',['goal'],home)?.sound.id==='neutral-home' && !PackageAudio.select('events',['goal'],away),
    clubOnly:PackageAudio.select('chants',['cheer'],away)?.sound.id==='away-chant' && !PackageAudio.select('chants',['cheer'],home),
    lowOnly:PackageAudio.select('negotiation',['lowOffer'],home)?.sound.id==='offer' && !PackageAudio.select('negotiation',['accepted'],home)
   };
  });
  assert.deepEqual(routing,{homeOnly:true,clubOnly:true,lowOnly:true});
  // Confirm a native audio end drives the existing state transition.
  await play();
  assert.equal((await state()).phase,'HALFTIME');
  await page.locator('#btn-skip-half-audio').waitFor();
  await page.waitForFunction(()=>!liveMatchState.halfAudioWaiting);
  assert.equal((await state()).phase,'HALFTIME');
  await page.locator('#btn-start-second-half').click();
  assert.equal(await page.evaluate(()=>liveMatchState.tickerLog.filter(row=>row.text.includes('ANPFIFF ZUR 2. HALBZEIT')).length),1);

  await page.evaluate(()=>halfTestReset());
  await play();
  await page.locator('#btn-skip-half-audio').click();
  await page.locator('#btn-start-second-half').click();
  assert.equal((await state()).phase,'SECOND_HALF');

  await page.evaluate(()=>{halfTestReset();setSetting('sound',false);});
  await play();
  assert.deepEqual(await state(),{phase:'HALFTIME',waiting:false,applied:true});
  await page.locator('#btn-start-second-half').click();
  assert.equal((await state()).phase,'SECOND_HALF');

  await page.evaluate(()=>{
    halfTestReset();setSetting('sound',true);
    window.actualPlay=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){return Promise.reject(new DOMException('Test','NotAllowedError'));};
  });
  await play();
  await page.waitForFunction(()=>!liveMatchState.halfAudioWaiting);
  assert.deepEqual(await state(),{phase:'HALFTIME',waiting:false,applied:true});
  await page.locator('#btn-start-second-half').click();
  assert.equal((await state()).phase,'SECOND_HALF');
  await page.evaluate(()=>{HTMLMediaElement.prototype.play=actualPlay;halfTestReset();});
  await play();
  await page.evaluate(()=>setSetting('sound',false));
  await page.locator('#btn-start-second-half').click();
  assert.equal((await state()).phase,'SECOND_HALF');

  const nonBlocking=await page.evaluate(()=>{
    setSetting('sound',true);
    const st=liveMatchState;
    const before=[st.phase,st.isPaused,st.minute];
    const played=PackageAudio.ticker('goal','home','Tor');
    return [played,JSON.stringify(before)===JSON.stringify([st.phase,st.isPaused,st.minute])];
  });
  assert.deepEqual(nonBlocking,[true,true]);
  const selection=await page.evaluate(()=>{
    const ctx=PackageAudio.context('home');
    const options=PackageAudio.ambienceChoices();
    const prioritySound=PackageAudio.select('ambience',['stadium.loop'],ctx)?.sound.id;
    setSetting('stadiumSound242','bed-generic');
    const configuredSound=PackageAudio.select('ambience',['stadium.loop'],ctx)?.sound.id;
    setSetting('stadiumSound242','');
    return {options:options.length,prioritySound,configuredSound};
  });
  assert.deepEqual(selection,{options:2,prioritySound:'sound-242',configuredSound:'bed-generic'});
  // Isolate play's own choice by making every clip address distinct.
  const seen=await page.evaluate(()=>{
    const item=PackageStore.get('sound');
    const originals=item.data.sounds.map(x=>x.file);
    item.data.sounds.forEach(sound=>{
      if(!sound.id.startsWith('chance-'))return;
      item.files['generated/'+sound.id]=item.files[sound.file];
      sound.file='generated/'+sound.id;
    });
    let current;
    const original=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){current=this;return Promise.resolve();};
    PackageAudio.resetPackage();
    const seen=[];
    try{
      for(let i=0;i<4;i++){
        if (!PackageAudio.play('events',['chance'],PackageAudio.context('home'))) throw Error('Missing chance');
        seen.push(item.data.sounds.find(s=>s.id.startsWith('chance-') && PackageStore.url('sound',s.file)===current.src)?.id);
        current.dispatchEvent(new Event('ended'));
      }
    } finally{
      HTMLMediaElement.prototype.play=original;
      item.data.sounds.forEach((s,i)=>s.file=originals[i]);
      PackageAudio.resetPackage();
    }
    return seen;
  });
  assert.equal(new Set(seen.slice(0,3)).size,3);
  assert.notEqual(seen[2],seen[3]);
  result.stadium242=selection;
  result.weightedBag=seen;
  await page.evaluate(()=>{
    stopLiveTickerTimer();
    PackageAudio.resetPackage();
    setSetting('stadiumCrossfade','220');
    window.testMedia=[];
    window.savedMediaPlay=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      testMedia.push(this);
      return savedMediaPlay.call(this);
    };
    if (!PackageAudio.play('ambience',['stadium.loop'],PackageAudio.context('home'),{loop:true})) throw Error('Kein Stadionsound');
  });
  await page.waitForFunction(()=>testMedia.length>=2,null,{timeout:6000});
  assert.equal(await page.evaluate(()=>{
    PackageAudio.stopAll();
    HTMLMediaElement.prototype.play=savedMediaPlay;
    return testMedia.every(media=>media.paused);
  }),true);
  result.crossfadeAndStop=true;
  assert.deepEqual(errors,[]);
  Object.assign(result,{passed:true,routing,realEnded:true,skip:true,soundOff:true,blockedFallback:true,offWhilePlaying:true,nonBlocking:true});
  await fs.writeFile('reports/v2.2.1/audio-'+which+'.json',JSON.stringify(result,null,2)+'\n');
  console.log(result);
 } finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
