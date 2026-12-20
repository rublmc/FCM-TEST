const {chromium,devices}=require("playwright"),fs=require('fs');
const before=!!process.env.BEFORE, dir='reports/v2.3.3/'+(before?'before':'after');
const root=(before?process.env.FCM_BEFORE:process.env.FCM_URL)||'http://127.0.0.1:3000/test-v'+(before?'2302':'2303');
const entries=['today','calendar','tasks','inbox','squad','tactics','training','leadership','market','scout','deals','contracts','loans','fixtures','league','cups','eurocups','intl','statistics','reports','finance','stadium','sponsors','staff','youth','chronicle','life','profile','jobs','titles','settings','search','standards','matchprep','central','team','planning','matches','clubhub'];
(async()=>{
 const engine=process.env.FCM_BROWSER||"chromium"; const b=engine==="webkit"?await require("playwright").webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({...devices['iPhone 13'],deviceScaleFactor:1});
 p.setDefaultTimeout(9000);
 const errors=[],checks=[];
 fs.mkdirSync(dir,{recursive:true});
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.on('dialog',d=>d.accept());
 await p.addInitScript(()=>{let seed=232001;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)});
 const click=s=>p.locator(s).first().click();
 await p.goto(root+'/start.html');await p.locator('#btn-new-game').waitFor();
 await p.evaluate(()=>setFreshMode('dark'));
 await click('#btn-goto-import');await click('#btn-import-back');
 await click('#btn-new-game');await click('[data-career-db="fictional"]');
 await p.fill('#input-manager-name','M. Berger');await click('#btn-step1-next');await click('#btn-world-next');await click('[data-country="DE"]');
 await click('[data-club="fiction-bl1-1"]');await p.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId);
 await p.evaluate(()=>{setSetting('sound',false);setSetting('preTalk',true);setSetting('interviews',false);autoPickBestLineup(false);GameState.meta.phase='season';GameState.meta.matchday=1;ensureAllSchedulesInitialized();renderHeader()});
 const go=id=>p.evaluate(id=>openNavigationItem(id),id);
 const assert=require('node:assert/strict');
 await go('calendar');
 for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[480,960],[1280,720],[1440,900],[1920,1080]]){
   await p.setViewportSize({width,height});
   for(const mode of ['month','14']){
     await click('.btn-ag-mode[data-mode="'+mode+'"]');
     const dimensions=await p.evaluate(()=>{
       const vp=document.querySelector('#main-viewport');
       const cells=Array.from(vp.querySelectorAll('button.agenda-cell'));
       return {count:cells.length,min:Math.min(...cells.map(e=>Math.min(e.offsetWidth,e.offsetHeight))),overflow:vp.scrollWidth-vp.clientWidth};
     });
     checks.push({width,mode,...dimensions});
     console.log(width,mode,dimensions);
     assert.ok(dimensions.count>=14 && dimensions.min>=44 && dimensions.overflow<2);
   }
   if(width===320||width===1440){
     await p.locator('.agenda-grid').last().evaluate(e=>e.scrollIntoView({block:'center'}));
     await p.screenshot({path:'reports/v2.3.3/screenshots/calendar-'+engine+'-'+width+'.png'});
   }
 }
 await p.setViewportSize({width:320,height:568});
 await p.evaluate(()=>{pendingDayRun=buildDayRun('2026-07-06','2026-07-12');showDayRunOverlay()});
 await click('#btn-dayrun-skip');await click('#btn-dayrun-ok');
 await p.evaluate(()=>{const club=GameState.clubs[GameState.activeClubId];GameState.pendingCelebrations=[{type:'league',clubId:club.id,club:club.name,season:'2026/27',name:'Test'}];showPendingCelebration()});
 await click('#btn-trophy-close');
 assert.equal(await p.locator('.trophy-overlay').count(),0);
 assert.deepEqual(errors,[]);
 fs.writeFileSync('reports/v2.3.3/states-'+engine+'.json',JSON.stringify({checks,errors,dayRun:true,trophyFixture:true},null,1));
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
