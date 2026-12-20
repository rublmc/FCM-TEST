const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  const p=await browser.newPage();
  await p.addInitScript(()=>{Object.defineProperty(window,'indexedDB',{value:undefined})});
  await p.goto((process.env.BASE||'http://127.0.0.1:3000/')+'test-v3100/');
  await p.waitForSelector('.topbar');
  await p.evaluate(async()=>{
    const {core:k}=await import('./kernel.js');
    await Promise.all([k.initialize(),k.initialize()]);await k.preference('sound',false);
    if(Object.keys(localStorage).some(x=>!x.startsWith('fcm-test-3100:')))throw Error('Storage prefix');
  });
  for(const [width,height] of [[320,568],[1440,900]]){
   await p.setViewportSize({width,height});
   for(const count of [0,1,3,9,10,99,100]){
    await p.evaluate(async n=>{const {notification}=await import('./career.js');document.querySelector('.notification').outerHTML=notification(n)},count);
    const r=await p.locator('.notification').boundingBox();
    assert(r.width>=44&&r.height>=44);
    await p.screenshot({clip:{x:r.x-4,y:r.y-3,width:52,height:50},path:__dirname+'/screens/badge-'+width+'-'+count+'.png'});
   }
  }
 }finally{await browser.close()}
})();
