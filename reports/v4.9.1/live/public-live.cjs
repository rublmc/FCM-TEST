const assert = require('node:assert/strict');
const engine=process.argv[2]||'chromium';
const { chromium,webkit } = require(process.env.PW||'playwright');

(async () => {
  const release=process.env.FCM_RELEASE||'4.9.1 · 4901';
  const build=process.env.FCM_BUILD||'4901';
  const app='https://rublmc.github.io/FCM/';
  // The headless WebKit offline flag can abort the navigation before SW delivery.
  // Stop a loopback-only connection to this single HTTPS origin instead.
  const sockets=new Set();
  let requests=0,gate,proxy;
  const disconnect=()=>{
    if(gate?.listening)gate.close();
    for(const socket of sockets)socket.destroy();
  };
  if(engine==='webkit'){
    gate=require('node:http').createServer((req,res)=>{res.writeHead(403);res.end()});
    gate.on('connect',(req,client,head)=>{
      if(req.url!=='rublmc.github.io:443'){client.destroy();return}
      requests++;
      const proxyURL=process.env.HTTPS_PROXY||process.env.https_proxy;
      const upstream=proxyURL?new URL(proxyURL):null;
      const remote=require('node:net').connect(upstream?Number(upstream.port||80):443,upstream?.hostname||'rublmc.github.io',()=>{
        if(upstream)remote.write('CONNECT '+req.url+' HTTP/1.1\r\nHost: '+req.url+'\r\n\r\n');
        else client.write('HTTP/1.1 200 Connection Established\r\n\r\n');
        if(head.length)remote.write(head);
        remote.pipe(client);client.pipe(remote);
      });
      for(const s of [client,remote]){
        sockets.add(s);
        s.on('error',()=>s.destroy());s.on('close',()=>sockets.delete(s));
      }
    });
    await new Promise(resolve=>gate.listen(0,'127.0.0.1',resolve));
    proxy={server:'http://127.0.0.1:'+gate.address().port};
  }
  const settings={viewport:{width:390,height:844},hasTouch:true};
  const browser=engine==='webkit'?await webkit.launch({proxy,executablePath:process.env.WK}):null;
  const context=browser?await browser.newContext(settings):await chromium.launchPersistentContext('',{
    ...settings,executablePath:process.env.CHROMIUM_PATH,proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY}:undefined
  });
  try {
    let page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on("pageerror",e=>console.log(e.message));page.on("requestfailed",r=>console.log(r.url(),r.failure()));page.on("response",r=>{if(r.status()>=400)console.log(r.url(),r.status())});page.setDefaultTimeout(90000)
    const document = await page.goto(app,{waitUntil:'domcontentloaded'});
    assert.equal(document.status(), 200);
    assert.equal(page.url(), app);
    const action = id => page.locator(`[data-action="${id}"]`).first().click();
    await page.locator('.start-brand').getByText(release,{exact:true}).waitFor();
    const manifest=await page.evaluate(async()=>await (await fetch(document.querySelector('link[rel=manifest]').href)).json());
    assert.equal(new URL(manifest.start_url,app).href,app+'start.html');
    assert.equal(new URL(manifest.id,app).href,app+'start.html');
    assert.equal(new URL(manifest.scope,app).href,app);
    assert.equal(manifest.display,'standalone');
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    if(engine==='chromium'){
      const cdp=await context.newCDPSession(page);
      const result=await cdp.send('Page.getInstallabilityErrors');
      assert.deepEqual(result.installabilityErrors,[]);
      console.log('Chromium installability',JSON.stringify(result));
    }
    const legacy=await page.evaluate(()=>new Promise((resolve,reject)=>{
      const channel=new MessageChannel(); const timer=setTimeout(()=>reject(Error('legacy timeout')),10000);
      channel.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data)};
      navigator.serviceWorker.controller.postMessage({type:'FCM_ACTIVATE_UPDATE'},[channel.port2]);
    }));
    assert.equal(legacy.accepted,false);
    for(const n of ['Datenbank','Grafik','Sound','Stadion']){
      const response=await page.request.get(app+'muster-v4901/FCM_Muster_'+n+'.zip');
      assert.equal(response.status(),200);
      console.log('Sample ZIP',n,(await response.body()).length);
    }
    await action('career');
    await action('database:0');
    await page.locator('#manager').fill('Pages Test '+build);
    await action('countries');
    await action('country:0');
    await action('create:0');
    await page.waitForSelector('[data-route=home] .club-hero');
    await page.evaluate(()=>location.hash='wealth/Aktienmarkt');await page.waitForSelector('[data-setting=personal-sector]');
    const storage = await page.evaluate(async () => {
      const {core} = await import('./kernel.js');
      await core.save();
      const registrations = await navigator.serviceWorker.getRegistrations();
      return { club:core.snapshot().name, scope:registrations.find(r=>r.scope===location.href.split('#')[0])?.scope,
        databases:indexedDB.databases?(await indexedDB.databases()).map(x=>x.name).sort():null,
        caches:await caches.keys() };
    });
    assert.equal(storage.scope, app);
    if(engine==='chromium'||storage.databases)assert.deepEqual(storage.databases,['fcm27-live-4','fcm27-live-4-packages']);
    assert.ok(storage.caches.some(k=>k.startsWith('fcm-live-4:'+app)));
    await page.evaluate(()=>location.hash='office/Aufgaben');
    await page.locator('[data-route=office]').getByRole('heading',{name:'Aufgaben',exact:true}).waitFor();
    await page.evaluate(()=>location.hash='office/Nachrichten');
    await page.locator('[data-route=office]').getByRole('heading',{name:'Nachrichten',exact:true}).waitFor();
    await page.evaluate(()=>location.hash='settings');
    await page.locator('[data-action=settings-open]').click();
    await page.locator('[data-option="reminder:enabled"]').waitFor();
    await action('offline');
    await action('app-check');
    await page.locator('#app-update-status').getByText(/installierte Version ist aktuell/).waitFor();
    await page.locator('#dialog').getByRole('button',{name:'Schließen',exact:true}).click();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await page.evaluate(() => location.hash = 'start');
    if(engine==='webkit'){
      assert.ok(requests>0);
      disconnect();
      assert.ok(await page.evaluate(()=>fetch('../missing-'+Date.now()).then(()=>false,()=>true)));
      await page.close();page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
      const response=await page.goto(app+'index.html');
      console.log('cached response',response.status(),response.fromServiceWorker());
      assert.equal(response.status(),200);
    }else {
      await context.setOffline(true);
      await page.reload();
    }
    await action('continue');
    await page.waitForSelector('.club-hero');
    await page.evaluate(()=>location.hash='settings');await action('settings-open');await action('manual');await page.waitForSelector('#chapters button');assert.equal(await page.locator('#chapters button').count(),26);
    await page.locator('dialog form button').click();
    await page.waitForFunction(()=>!history.state?.modal&&!document.querySelector('dialog').open);
    await page.locator('.dock a[href="#home"]').click();
    const images=await page.evaluate(async()=>{
      const keys=await caches.keys(),cache=await caches.open(keys.find(k=>k.startsWith('fcm-live-4:')));
      const paths=(await cache.keys()).map(x=>x.url).filter(x=>x.includes('/assets/privatleben/'));
      let bytes=0;
      for(const src of paths){
        const res=await fetch(src);
        if(!res.ok)throw Error('offline '+src);
        const blob=await res.blob();bytes+=blob.size;
        const img=new Image();img.src=URL.createObjectURL(blob);
        try{await img.decode();if(!img.naturalWidth)throw Error('decode '+src)}
        finally{URL.revokeObjectURL(img.src)}
      }
      return [paths.length,bytes];
    });
    console.log('Offline decode',images);
    assert.deepEqual(images,[140,2997216]);
    await page.waitForSelector('[data-route=home] .club-hero');
    assert.equal(await page.evaluate(async () => (await import('./kernel.js')).core.snapshot().name), storage.club);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({engine,url:app,status:200,offline:true,...storage}));
  } finally {
    disconnect();await context.close();await browser?.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
