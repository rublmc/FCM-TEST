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
  steps.push('Start und Vereinswahl');
  await page.evaluate(()=>{setSetting('sound',false);setSetting('preTalk',false);setSetting('interviews',false);autoPickBestLineup(false);});
  const targets=['today','squad','tactics','training','market','fixtures'];
  for(const id of targets){
   const el=page.locator('.bmh-nav [data-view="'+id+'"]');
   await el.tap();
   assert.equal(await el.getAttribute('aria-current'),'page',id);
  }
  await tap('#btn-navigation-back');
  assert.equal(await page.evaluate(()=>UI.squadSubTab),'market');
  await tap('#classic-menu');await shot('menu');
  await tap('#classic-drawer [data-standard-view="settings"]');
  await page.locator('#classic-drawer').waitFor({state:'hidden'});
  await tap('[data-fcm-mobile-open]');
  await tap('#fcm-app-close');
  steps.push('Sechs Touch-Ziele, Zurück, Menü, Einstellungen, App-Dialog');
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   for(const id of [...targets,'finance','youth','inbox','settings','contracts','calendar','profile']){
    const row=await page.evaluate(id=>{
     openNavigationItem(id);
     const root=document.querySelector('#app-container'),vp=document.querySelector('#main-viewport');
     vp.scrollTop=0;
     const visible=e=>e.offsetWidth&&e.offsetHeight;
     const desc=e=>e.id||e.className||e.tagName;
     const all=s=>Array.from(root.querySelectorAll(s)).filter(visible);
     const nav=all('button.nav-btn');
     const bad=nav.filter(e=>{const r=e.getBoundingClientRect();return e.scrollWidth>e.clientWidth+1 || r.width<44 || r.height<44 || r.bottom>innerHeight+1||r.x<0||r.right>innerWidth+1});
     const narrow=all('button:not(.nav-btn),select,summary').filter(e=>e.offsetHeight<44||e.offsetWidth<43);
     const clip=all('button,.ng-roster-table,.classic-market,.header-top-row,.pitch-node-name,.chip-name,.ng-club-identity').filter(e=>e.scrollWidth-e.clientWidth>2);
     const overlaps=[];
     const players=all('.ng-pitch .pitch-node').map(e=>e.getBoundingClientRect());
     players.forEach((a,i)=>players.slice(i+1).forEach((b,j)=>{
       const dx=Math.min(a.right,b.right)-Math.max(a.left,b.left),dy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
       if(dx>2&&dy>2)overlaps.push([i,i+j+1,Math.round(dx),Math.round(dy)]);
     }));
     const market=document.querySelector('table.classic-market');
     const roster=document.querySelector('table.ng-roster-table');
     return {title:document.querySelector('#classic-title').textContent,nav:nav.length,bad:bad.map(desc),clip:[...new Set(clip.map(desc))],overlaps,
      short:[...new Set(narrow.map(desc))],overflow:Math.max(vp.scrollWidth-vp.clientWidth,document.documentElement.scrollWidth-innerWidth),
      tableWidth:(market||roster)?.offsetWidth};
    },id);
    geometry.push({width,height,id,...row});
   }
  }
  await fs.writeFile(target+'/geometry-'+which+'.json',JSON.stringify(geometry,null,1));
  steps.push('Geometrie und Ausrichtung');
  await page.setViewportSize({width:390,height:844});
  await tap('.bmh-nav [data-view="training"]');
  await tap('[data-tmode="manual"]');
  const select=page.locator('.train-sel').first();
  await select.selectOption('technik');
  assert.equal(await select.inputValue(),'technik');
  await tap('[data-ttab="players"]');await tap('[data-ttab="units"]');await tap('[data-ttab="plan"]');
  await tap('[data-tmode="co"]');
  steps.push('Trainingsplanung, Spielerwerte und Einheiten');
  await page.evaluate(()=>openNavigationItem('contracts'));
  await tap('.btn-open-contract:not(:disabled)');
  await page.locator('#btn-nego-submit').waitFor();
  await shot('vertrag');
  await tap('#btn-nego-cancel');
  await tap('.bmh-nav [data-view="market"]');
  await tap('.btn-open-transfer:not(:disabled)');
  await page.locator('#btn-nego-submit').waitFor();
  await page.locator('#btn-nego-submit').evaluate(el=>el.scrollIntoView({block:'center'}));
  await shot('verhandlung');
  await tap('#btn-nego-submit');
  const reaction=await page.evaluate(()=>({kind:activeNegotiation?.kind,logged:!!document.querySelector('.nego-log-entry,.nego-result')}));
  assert.ok(reaction.logged||reaction.kind==='transferFee',JSON.stringify(reaction));
  await tap('#btn-nego-cancel,#btn-nego-close');
  steps.push('Vertragsgespräch, Transferverhandlung und Antwort');
  await page.evaluate(()=>{
   GameState.meta.phase='season';GameState.meta.matchday=1;
   ensureAllSchedulesInitialized();renderHeader();openNavigationItem('today');
  });
  await shot('spieltag');
  await page.evaluate(()=>startInterview(buildPreInterviewCtx(getNextUserEvent())));
  await shot('interview');
  for(let i=0;i<8&&!(await page.locator('#btn-interview-finish').count());i++){
    await tap('.iv-answer');await tap('#btn-interview-next');
  }
  await tap('#btn-interview-finish');
  assert.ok(await page.evaluate(()=>!interviewState));
  steps.push('Interview mit Antworten und Abschluss');
  const start=await page.evaluate(()=>{
    const cancel=shouldCancelMatch;shouldCancelMatch=()=>false;
    try{startLiveSession({mode:'league'});}finally{shouldCancelMatch=cancel;stopLiveTickerTimer();}
    const st=liveMatchState;st.autoPause=false;
    const run=()=>{st.isPaused=false;st.inAppAlert=null;tickLiveMatchday(true);stopLiveTickerTimer();};
    for(let i=0;i<5;i++)run();
    const id=GameState.tactics.bench[9];performManualLiveSub(6,9);
    const swap=GameState.tactics.lineup[6]===id&&st.subsUsed===1;
    for(let i=0;i<26;i++)run();
    st.isPaused=true;st.activeSubTab='ticker';renderView('liveticker');
    return {swap,used:st.subsUsed,matchday:GameState.meta.matchday,phase:st.phase,max:st.maxSubs};
  });
  assert.equal(start.swap,true);assert.equal(start.max,5);
  await shot('spielverlauf');
  await tap('[data-livetab="livetactics"]');
  assert.ok(await page.evaluate(()=>navigationLocked()));
  await tap('[data-livetab="ticker"]');
  const end=await page.evaluate(async()=>{
    const st=liveMatchState;
    for(let i=0;i<150&&st.phase!=='FULLTIME';i++){
      if(st.phase==='HALFTIME'){st.teamTalkApplied=true;startSecondHalf();stopLiveTickerTimer();}
      st.isPaused=false;st.inAppAlert=null;tickLiveMatchday(true);stopLiveTickerTimer();
    }
    if(st.phase!=='FULLTIME')throw Error(st.phase);
    finalizeLiveMatchday();
    if(!await saveGameNow())throw Error('Speicherung');
    return {matchday:GameState.meta.matchday,budget:GameState.clubs[GameState.activeClubId].budget,slot:getActiveSlotId()};
  });
  assert.equal(end.matchday,start.matchday+1);
  await page.reload();await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId);
  assert.deepEqual(await page.evaluate(()=>({matchday:GameState.meta.matchday,budget:GameState.clubs[GameState.activeClubId].budget,slot:getActiveSlotId()})),end);
  steps.push('Ligaspiel, zehnter Ersatzspieler, Spieltagwechsel, Sicherung und erneutes Laden');
  assert.deepEqual(errors,[]);
  const result={which,steps,errors,start,end:{matchday:end.matchday,budget:end.budget}};
  await fs.writeFile(target+'/classic-'+which+'.json',JSON.stringify(result,null,2));
  console.log(steps);
  const violations=geometry.filter(row=>row.bad.length||row.clip.length||row.overflow>1||row.overlaps.length||row.short.length);
  assert.equal(violations.length,0,JSON.stringify(violations.slice(0,2)));
 }finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});

