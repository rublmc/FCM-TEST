const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const {startCareer,ready}=require('./fixtures.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',locale:'de-DE'});
  const faults=[];page.on('pageerror',err=>faults.push(err.message));
  const base=process.env.FCM_URL || 'http://127.0.0.1:3000/test-v1590';
  await startCareer(page,base,'Standarddesign-Test');
  assert.equal(await page.locator('html').getAttribute('data-theme'),'standard');
  assert.equal(await page.evaluate(()=>FCM_IDB_NAME),'fcm27-test-1590');
  assert.equal(await page.evaluate(()=>Object.keys(GameState.leagues).length),37);
  await page.locator('.bmh-nav [data-view="team"]').click();
  await page.locator('.standard-row[data-standard-view="tactics"]').click();
  assert.ok(await page.locator('.pitch-board').isVisible());
  await page.locator('[data-standard-view="search"]').click();
  await page.locator('#standard-search-input').fill('Scouting');
  await page.locator('#standard-search-results [data-standard-view="scout"]').click();
  assert.equal(await page.evaluate(()=>UI.squadSubTab),'scout');
  await page.locator('[data-standard-view="inbox"]').click();
  assert.equal(await page.evaluate(()=>UI.currentView),'inbox');
  await page.evaluate(()=>openNavigationItem('settings'));
  assert.equal(await page.locator('[data-theme-option]').count(),0);
  assert.ok(await page.locator('#fcm-layout-density').isVisible());
  assert.equal(await page.evaluate(()=>saveGameNow()),true);
  await page.reload();await ready(page);
  assert.equal(await page.evaluate(()=>GameState.meta.managerName),'Standarddesign-Test');
  const results=[];
  for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:900});
   for(const id of ['today','team','planning','matches','clubhub','menu','search','squad','market','scout','youth','tactics','training','contracts','finance','stadium','sponsors','staff','league','cups','intl','calendar','statistics','chronicle','settings','inbox','jobs']){
    await page.evaluate(id=>openNavigationItem(id),id);
    const metrics=await page.evaluate(()=>{const v=document.querySelector('#main-viewport');return {window:document.documentElement.scrollWidth,inner:innerWidth,view:v.scrollWidth,client:v.clientWidth};});
    assert.ok(metrics.window<=metrics.inner+1 && metrics.view<=metrics.client+1,JSON.stringify({id,width,metrics}));
    results.push({id,width,...metrics});
   }
   await page.evaluate(()=>openOfficeTab('office'));
   if(width===390 || width===1440)await page.screenshot({path:'reports/v1.59.0/heute-'+width+'.png'});
  }
  assert.deepEqual(faults,[]);
  fs.writeFileSync('reports/v1.59.0/navigation.json',JSON.stringify({passed:true,results},null,2));
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
