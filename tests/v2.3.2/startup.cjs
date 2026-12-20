const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, webkit, devices } = require('playwright');
const which=process.env.FCM_BROWSER||'chromium';
const baseline=!!process.env.BEFORE;
const url=(baseline?process.env.FCM_BEFORE:process.env.FCM_URL)||'http://127.0.0.1:3000/test-v'+(baseline?'2301':'2302');
(async()=>{
 const browser=await (which==='webkit'?webkit.launch():chromium.launch({executablePath:process.env.CHROMIUM_PATH}));
 const results=[];
 try {
  for(const type of ['blocked','missing']){
   const context=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
   const page=await context.newPage();
   await page.addInitScript(type=>{
    Object.defineProperty(navigator,'standalone',{value:true});
    if(type==='blocked'&&!sessionStorage.getItem('tried')){
      sessionStorage.setItem('tried','yes');
      const open=indexedDB.open.bind(indexedDB);
      indexedDB.open=(name,version)=>{
       if(!name.endsWith('-packages'))return open(name,version);
       const request={};
       setTimeout(()=>request.onblocked?.(),100);
       return request;
      };
    }
   },type);
   if(type==='missing')await page.route('**/setup.js*',r=>r.abort(),{times:1});
   await page.goto(url+'/start.html');
   if(baseline){
    await page.waitForTimeout(1200);
    assert.equal(await page.locator('#setup-viewport').evaluate(el=>el.childElementCount),0);
    assert.equal(await page.locator('#boot-retry').count(),0);
   } else {
    await page.locator('#boot-retry').tap({timeout:18000});
    await page.locator('#btn-new-game').tap();
    await page.locator('[data-career-db="fictional"]').waitFor();
   }
   results.push({type,standalone:true,observed:baseline?'empty-no-recovery':'retry-and-touch-ok'});
   await context.close();
  }
  await fs.writeFile('reports/v2.3.2/startup-'+which+(baseline?'-before':'')+'.json',JSON.stringify(results,null,2));
  console.log(which,results);
 } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
