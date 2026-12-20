const fs=require('node:fs/promises');
const {chromium,devices}=require('playwright');
const assert=require('node:assert/strict');
const roots=[process.env.FCM_BEFORE||'http://127.0.0.1:3000/test-v2301',process.env.FCM_URL||'http://127.0.0.1:3000/test-v2302'];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const measurements=[];
 try{
  for(const root of [...roots,...roots.slice().reverse(),...roots]){
   const context=await browser.newContext({...devices['iPhone 13']});
   const page=await context.newPage();
   console.log('Messung',root);
   page.on('pageerror',console.error);
   page.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,160))});
   await page.addInitScript(()=>{let seed=23027;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);});
   const start=Date.now();
   await page.goto(root+'/start.html');
   await page.locator('#btn-new-game').waitFor();
   const startMs=Date.now()-start;
   await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:60000});
   await page.waitForLoadState('load');
   await page.locator('#btn-new-game').click();
   await page.locator('[data-career-db="fictional"]').click();
   await page.locator('#input-manager-name').fill('Messung');
   await page.locator('#btn-step1-next').click();
   await page.locator('#btn-world-next').click();
   await page.locator('.country-select-btn[data-country="DE"]').click();
   const t=Date.now();
   await page.locator('.club-pick-btn[data-club="fiction-bl1-1"]').click();
   await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId&&document.querySelector('#main-viewport').childElementCount);
   const careerMs=Date.now()-t;
   await page.waitForFunction(()=>navigator.serviceWorker.controller);
   const reload=Date.now();
   await page.reload();
   await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId&&document.querySelector('#main-viewport').childElementCount);
   const reloadMs=Date.now()-reload;
   const data=await page.evaluate(()=>{
    const regs=['office','tactics','squad','market','stadium','finance','statistics','settings'];
    const times={};
    const median=list=>list.sort((a,b)=>a-b)[Math.floor(list.length/2)];
    for(const id of regs){
     const ms=[];
     for(let i=0;i<7;i++){const stamp=performance.now();openNavigationItem(id);ms.push(performance.now()-stamp);}
     times[id]=Number(median(ms.slice(2)).toFixed(2));
    }
    UI.marketScope='all';
    UI.marketNameSearch='an';
    const ms=[];
    for(let i=0;i<25;i++){
     const stamp=performance.now();getMarketFilteredPlayers();ms.push(performance.now()-stamp);
    }
    return {version:GAME_VERSION,players:GameState.players.length,times,
     normalizedSearchMs:Number(median(ms.slice(5)).toFixed(2))};
   });
   assert.equal(data.players,15410);
   measurements.push({startMs,careerMs,reloadMs,...data});
   await context.close();
  }
  await fs.writeFile('reports/v2.3.2/performance.json',JSON.stringify({environment:'same Chromium host, iPhone viewport; three cold starts per build, synchronous route calculation and DOM setup only; no paint benchmark',measurements},null,2)+'\n');
  console.log(measurements);
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
