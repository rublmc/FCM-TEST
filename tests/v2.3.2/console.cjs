const {chromium,devices}=require("playwright"),fs=require('fs');
const before=!!process.env.BEFORE, dir='reports/v2.3.2';
const root=(before?process.env.FCM_BEFORE:process.env.FCM_URL)||'http://127.0.0.1:3000/test-v'+(before?'2301':'2302');
const entries=['today','calendar','tasks','inbox','squad','tactics','training','leadership','market','scout','deals','contracts','loans','fixtures','league','cups','eurocups','intl','statistics','reports','finance','stadium','sponsors','staff','youth','chronicle','life','profile','jobs','titles','settings','search','standards','matchprep','central','team','planning','matches','clubhub'];
(async()=>{
 const engine=process.env.FCM_BROWSER||"chromium"; const b=engine==="webkit"?await require("playwright").webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({...devices['iPhone 13'],deviceScaleFactor:1});
 p.setDefaultTimeout(9000);
 const errors=[],checks=[];
 fs.mkdirSync(dir,{recursive:true});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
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

 for(const mode of ['light','dark']){
   await p.evaluate(mode=>setFreshMode(mode),mode);
   for(const name of entries){
    await go(name);
    if(!await p.locator('#main-viewport>*').count())throw Error(name);
   }
   await go('stadium');
   await p.evaluate(()=>showStadiumView(GameState.clubs[GameState.activeClubId]));
   await click('#btn-st3d-left');await click('#btn-stadium-close');
 }
 const version=await p.evaluate(()=>[GAME_VERSION,FCM_IDB_NAME]);
 fs.writeFileSync(dir+'/console-'+engine+'.json',JSON.stringify({entries,version,errors},null,1));
 if(errors.length||version[0]!=='2.3.2'||version[1]!=='fcm27-test-2302') process.exitCode=1;
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
