const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const app=process.env.FCM_TEST_URL||'https://rublmc.github.io/FCM-TEST/test-v4000/';
 const ctx=await chromium.launchPersistentContext('',{executablePath:'/usr/bin/chromium',viewport:{width:390,height:844},hasTouch:true});
 try {
   const page=ctx.pages()[0],cdp=await ctx.newCDPSession(page);
   const response=await page.goto(app);
   assert.equal(response.status(),200);
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
   const result=await cdp.send('Page.getInstallabilityErrors');
   const manifest=await cdp.send('Page.getAppManifest');
   console.log(JSON.stringify({profile:'temporary non-incognito',url:manifest.url,errors:manifest.errors,...result}));
   assert.equal(manifest.url,app+'manifest.webmanifest');
   assert.deepEqual(result.installabilityErrors,[]);
   assert.deepEqual(manifest.errors,[]);
 }finally{await ctx.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
