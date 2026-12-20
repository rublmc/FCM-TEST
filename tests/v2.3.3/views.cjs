const {chromium,devices}=require("playwright"),fs=require('fs');
const before=!!process.env.BEFORE, dir='reports/v2.3.3/'+(before?'before':'after');
const root=(before?process.env.FCM_BEFORE:process.env.FCM_URL)||'http://127.0.0.1:3000/test-v'+(before?'2302':'2303');
const entries=['today','calendar','tasks','inbox','squad','tactics','training','leadership','market','scout','deals','contracts','loans','fixtures','league','cups','eurocups','intl','statistics','reports','finance','stadium','sponsors','staff','youth','chronicle','life','profile','jobs','titles','settings','search','standards','matchprep','central','team','planning','matches','clubhub'];
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({...devices['iPhone 13'],deviceScaleFactor:1});
 p.setDefaultTimeout(9000);
 const errors=[],checks=[];
 fs.mkdirSync(dir,{recursive:true});
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.on('dialog',d=>d.accept());
 await p.addInitScript(()=>{let seed=232001;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)});
 const click=s=>p.locator(s).first().click();
 async function shot(name,focus){
  for(const [width,height] of [[1366,768],[1440,900],[390,844]]){
   await p.setViewportSize({width,height});
   await p.evaluate(async focus=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(r)); const vp=document.querySelector('#main-viewport,#setup-viewport');vp.scrollTop=0; if(focus)document.querySelector(focus)?.scrollIntoView({block:'center'})},focus);
   if (name==='stadium3d') await p.evaluate(()=>Promise.all(document.getElementById('stadium-overlay').getAnimations().map(a=>a.finished)));
   checks.push({name,width,...await p.evaluate(()=>{const vp=document.querySelector('#main-viewport,#setup-viewport');return {overflow:vp.scrollWidth-vp.clientWidth,clip:[...document.querySelectorAll('button,summary,h2,h3,.pitch-node-name,.chip-name')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).slice(0,5).map(e=>e.textContent.trim().slice(0,35))}})});
   if(!process.env.MEASURE_ONLY) await p.screenshot({path:dir+'/'+name+'-'+width+'.jpg',quality:81,type:'jpeg'});
  }
  if(!process.env.STADIUM||name==='stadium3d')fs.writeFileSync(dir+'/checks.json',JSON.stringify({errors,checks},null,1));
 }
 await p.goto(root+'/start.html');await p.locator('#btn-new-game').waitFor();
 await p.evaluate(()=>setFreshMode('dark'));await shot('start');
 await click('#btn-goto-import');await shot('import');await click('#btn-import-back');
 await click('#btn-new-game');await shot('data');await click('[data-career-db="fictional"]');
 await p.fill('#input-manager-name','M. Berger');await click('#btn-step1-next');await shot('world');await click('#btn-world-next');await shot('countries');await click('[data-country="DE"]');await shot('clubs');
 await click('[data-club="fiction-bl1-1"]');await p.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId);
 await p.evaluate(()=>{setSetting('sound',false);setSetting('preTalk',true);setSetting('interviews',false);autoPickBestLineup(false);GameState.meta.phase='season';GameState.meta.matchday=1;ensureAllSchedulesInitialized();renderHeader()});
 const go=id=>p.evaluate(id=>openNavigationItem(id),id);
 if(process.env.STADIUM){
  await go('stadium');await p.evaluate(()=>showStadiumView(GameState.clubs[GameState.activeClubId]));
  await p.locator('#btn-st3d-auto').waitFor();
  const previous=JSON.parse(fs.readFileSync(dir+'/checks.json'));
  // Keep the new startup captures and carry forward only views absent from this pass.
  const key=row=>row.name+'/'+row.width;
  const seen=new Set(checks.map(key));
  for (const row of previous.checks) {
    if(row.overflow>2 || row.clip.length)throw Error('Vorheriger Geometriefehler '+key(row));
    if(row.name!=='stadium3d'&&!seen.has(key(row)))checks.push(row);
    seen.add(key(row));
  }
  await shot('stadium3d');await click('#btn-st3d-auto');await click('#btn-stadium-close');
  if(!before){
    await p.evaluate(()=>{setFreshMode('light');showStadiumView(GameState.clubs[GameState.activeClubId])});
    await p.locator('#stadium3d-canvas').waitFor();
    await p.locator('#btn-st3d-right').click();
    if(!await p.evaluate(()=>{const e=document.querySelector('#stadium-overlay');return getComputedStyle(e).opacity==='1'&&getComputedStyle(e.querySelector('p')).color===getComputedStyle(document.documentElement).getPropertyValue('--muted').trim().replace(/#([a-f0-9]{6})/i,(_,hex)=>'rgb('+hex.match(/../g).map(b=>parseInt(b,16)).join(', ')+')')}))throw Error('Stadionkontrast');
    await click('#btn-stadium-close');
  }
  if(errors.length||previous.errors.length)throw Error('Seitenfehler');
  return;
 }
 for(const id of entries){
  await go(id);await shot(id,({life:'#office-fans-detail',leadership:'#tactics-captain',tasks:'[data-layout-section="tasks"]',loans:'[data-layout-section="loans"]',standards:'#tactics-standards'})[id]);
 }
 await go('training');await click('[data-ttab="players"]');await shot('training-players');await click('[data-ttab="units"]');await shot('training-units');await click('[data-ttab="plan"]');
 await go('market');await click('#mkt-more-filters summary');await shot('filters','#mkt-more-filters');await click('#mkt-more-filters summary');
 await go('stadium');await p.evaluate(()=>showStadiumView(GameState.clubs[GameState.activeClubId]));await p.locator('#btn-st3d-auto').waitFor();await shot('stadium3d');
 await go('tactics');await shot('reserve','.match-bench-grid');
 await click('[data-layout-command="edit"]');await shot('layout','[data-layout-command="save"]');await click('[data-layout-command="cancel"]');
 await click('#classic-menu');await shot('menu');await click('#drawer-close');
 await go('settings');await click('[data-sec="sound"]');await shot('sound','#set-sound');await click('[data-fcm-mobile-open]');await shot('offline');await click('#fcm-app-close');
 await go('squad');await click('.ng-roster-table [data-pid]');await shot('player');
 await go('contracts');await click('.btn-open-contract:not(:disabled)');await shot('contract','.negotiation-box');await click('#btn-nego-cancel');
 await go('market');await click('.btn-open-transfer:not(:disabled)');await shot('negotiation','.negotiation-box');await click('#btn-nego-cancel');
 await go('today');await p.evaluate(()=>startInterview(buildPreInterviewCtx(getNextUserEvent())));await shot('interview');
 for(let i=0;i<8&&!await p.locator('#btn-interview-finish').count();i++){await click('.iv-answer');await click('#btn-interview-next')}
 await click('#btn-interview-finish');
 await p.evaluate(()=>{const cancel=shouldCancelMatch;shouldCancelMatch=()=>false;try{startLiveSession({mode:'league'})}finally{shouldCancelMatch=cancel;stopLiveTickerTimer()}});
 await shot('prematch');
 await p.evaluate(()=>{startMatchFromPrematch();stopLiveTickerTimer();const s=liveMatchState;s.autoPause=false;for(let i=0;i<33;i++){s.isPaused=false;s.inAppAlert=null;tickLiveMatchday(true);stopLiveTickerTimer()}s.isPaused=true;renderView('liveticker')});
 for(const id of ['ticker','overview','stats','lineups','conference','livetable','livetactics']){
  await p.evaluate(id=>{liveMatchState.activeSubTab=id;renderView('liveticker')},id);await shot(id,id==='livetactics'?'.live-pitch-board':null);
 }
 await shot('bench','.live-bench-grid');
 await click('.btn-pick-live-pitch[data-slot="6"]');await shot('change','.live-bench-grid');await click('#btn-clear-live-slot');
 await click('[data-mode="opp"]');await shot('opposition','.opp-pitch');
 await click('[data-mode="grades"]');await shot('grades','.btn-live-tac-mode.active');
 await p.evaluate(()=>{liveMatchState.activeSubTab='ticker';for(let i=0;i<10&&liveMatchState.phase==='FIRST_HALF';i++)skipLiveToNextBreak()});
 await shot('half');
 await p.evaluate(()=>{const s=liveMatchState;s.teamTalkApplied=true;startSecondHalf();stopLiveTickerTimer();for(let i=0;i<150&&s.phase!=='FULLTIME';i++){s.isPaused=false;s.inAppAlert=null;tickLiveMatchday(true);stopLiveTickerTimer()}renderView('liveticker')});await shot('final');
 await p.evaluate(async()=>{finalizeLiveMatchday();await saveGameNow()});await go('reports');await shot('report');await click('[data-fresh-report] summary');await shot('matchreport');
 await p.goto(root+'/start.html');await click('#btn-goto-slots');await shot('slots');
 console.log(checks.length,errors); if(errors.length||checks.some(c=>c.overflow>2||c.clip.length))process.exitCode=1;
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
