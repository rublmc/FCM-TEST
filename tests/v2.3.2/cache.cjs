const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const {chromium,devices}=require('playwright');
let update=false;
const server=http.createServer(async(req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.replace(/^\/FCM-TEST\/test-v2302\//,'');
 if(!/^[a-zA-Z0-9_./-]+$/.test(name)||name.includes('..'))return res.writeHead(404).end();
 try{
  let body=await fs.readFile('source/'+name);
  if(name==='sw.js'&&update)body=body.toString().replace(/2302-[0-9a-f]{12}/,'2302-aaaaaaaaaaaa');
  res.setHeader('content-type',name.endsWith('.html')?'text/html':name.endsWith('.js')?'application/javascript':name.endsWith('.css')?'text/css':'application/octet-stream');
  res.setHeader('Cache-Control','no-store');res.end(body);
 }catch{res.writeHead(404).end();}
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port+'/FCM-TEST/test-v2302/';
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const c=await b.newContext({...devices['iPhone 13']});
  let p=await c.newPage();
  await p.goto(origin+'start.html');
  await p.waitForFunction(()=>window.FCM_START_READY&&navigator.serviceWorker.controller);
  const old=await p.evaluate(async()=>{
    const [key]=await caches.keys();
    const cache=await caches.open(key);
    await cache.put('./setup.js?v=66.4',new Response('throw Error("wrong shell")'));
    await caches.open('fcm-shell-'+location.href.replace('start.html','')+'-personal');
    localStorage.setItem('testCheck','untouched');
    return key;
  });
  await p.reload();
  await p.locator('#btn-new-game').waitFor();
  assert.equal(await p.evaluate(()=>FCM_IDB_NAME),'fcm27-test-2302');
  update=true;
  await p.evaluate(async()=>{await (await navigator.serviceWorker.ready).update();});
  await p.waitForFunction(async key=>window.FCM_START_READY&&!(await caches.keys()).includes(key),old);
  await p.waitForLoadState('load');
  await p.close();
  await c.setOffline(true);
  p=await c.newPage();
  await p.goto(origin+'start.html');
  await p.locator('#btn-new-game').tap();
  await p.locator('[data-career-db="fictional"]').waitFor();
  assert.equal(await p.evaluate(()=>localStorage.getItem('testCheck')),'untouched');
  assert.ok((await p.evaluate(()=>caches.keys())).some(k=>k.endsWith('-personal')));
  await fs.writeFile('reports/v2.3.2/cache.json',JSON.stringify({corruptCacheRepaired:true,automaticIdleUpdate:true,foreignCachePreserved:true,offlineRelaunch:true,isolatedTest:true},null,2));
 }finally{await b.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
