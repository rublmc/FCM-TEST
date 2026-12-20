const {chromium,webkit,devices}=require('playwright');
const fs=require('node:fs/promises');
const assert=require('node:assert/strict');
const which=process.env.FCM_BROWSER||'chromium';
const base=process.env.FCM_URL||'http://127.0.0.1:3000/test-v2303';
const target='reports/v2.3.3';
const sizes=[[320,568],[375,667],[390,844],[393,852],[402,874],[430,932],[480,960],[768,1024],[1024,768],[1280,720],[1366,768],[1440,900],[1920,1080],[844,390]];
(async()=>{
 const b=await(which==='webkit'?webkit.launch():chromium.launch({executablePath:process.env.CHROMIUM_PATH}));
 const errors=[],steps=[],geometry=[];
 try{
  const page=await b.newPage({...devices['iPhone 13']});
  page.setDefaultTimeout(12500);
  await page.addInitScript(()=>{let seed=23037;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);});
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message);});
  page.on('dialog',d=>d.accept());
  const tap=selector=>page.locator(selector).first().tap();
  const shot=async label=>{if(which==='chromium')await page.screenshot({path:target+'/screenshots/'+label+'-dark-390.png',scale:'css'});};
  await fs.mkdir(target+'/screenshots',{recursive:true});
  await page.goto(base+'/start.html');
  await page.waitForFunction(()=>window.FCM_START_READY);
  await page.evaluate(()=>document.fonts.ready);
  await shot('start');
  await tap('#btn-new-game');
  await tap('[data-career-db="fictional"]');
  await page.locator('#input-manager-name').fill('M. Berger');
  await tap('#btn-step1-next');await tap('#btn-world-next');await tap('[data-country="DE"]');
  await tap('[data-club="fiction-bl1-1"]');
  await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId);
  await page.evaluate(()=>openNavigationItem('settings'));
  await tap('[data-sec="sound"]');
  const sw=page.locator('#set-sound');
  const old=await sw.getAttribute('aria-checked');
  await sw.tap();assert.notEqual(await sw.getAttribute('aria-checked'),old);
  await page.locator('[data-audio-volume]').first().evaluate(e=>{e.value='0.35';e.dispatchEvent(new Event('change'))});
  const targets=await page.evaluate(()=>[FCM_IDB_NAME,getSetting('sound'),PackageAudio.settings(document.querySelector('[data-audio-volume]').dataset.audioVolume).volume]);
  assert.deepEqual(targets,['fcm27-test-2303',old!=='true',0.35]);
  const check=async sound=>{
    for(const mode of ['dark','light'])for(const width of [320,390,430]){
      await page.setViewportSize({width,height:800});
      const result=await page.evaluate(({mode,sound})=>{
        setFreshMode(mode);
        const vp=document.querySelector('#main-viewport'),table=document.querySelector('.blitz-table');
        const sliders=[...document.querySelectorAll('[data-audio-volume]')].map(e=>[e.offsetLeft,e.offsetWidth].join('/'));
        return {overflow:Math.max(vp.scrollWidth-vp.clientWidth,document.documentElement.scrollWidth-innerWidth),ok:sound?sliders.length===7&&new Set(sliders).size===1&&document.querySelector('#set-sound').offsetWidth<=80:!!table?.querySelector('.table-row-user')&&[...table.querySelectorAll('td:not(:nth-child(2))')].every(e=>getComputedStyle(e).whiteSpace==='nowrap'&&e.scrollWidth<=e.clientWidth+1),sliders};
      },{mode,sound});
      assert.ok(result.ok&&result.overflow<2,JSON.stringify({width,mode,result}));
    }
  };
  await check(true);
  await page.evaluate(()=>{GameState.meta.phase='season';GameState.meta.matchday=1;ensureAllSchedulesInitialized();autoPickBestLineup(false);setSetting('preTalk',true);setSetting('interviews',false);startLiveSession({mode:'league'});stopLiveTickerTimer();});
  const poss=()=>page.locator('.classic-match-stats tbody tr').first().innerText();
  assert.equal(await page.evaluate(()=>liveMatchState.phase),'PREMATCH');
  assert.doesNotMatch(await poss(),/%/);
  assert.equal(await page.locator('.ticker-feed-box:visible:not(:has(.ticker-item))').count(),0);
  await page.evaluate(()=>{startMatchFromPrematch();stopLiveTickerTimer();liveMatchState.isPaused=false;tickLiveMatchday(true);stopLiveTickerTimer();liveMatchState.isPaused=true;renderView('liveticker')});
  assert.match(await poss(),/%/);
  await page.evaluate(()=>{liveMatchState.activeSubTab='livetable';renderView('liveticker')});
  await check(false);
  assert.deepEqual(errors,[]);
  console.log(which,'OK',targets);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
