const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const https = require('node:https');
const path = require('node:path');
const crypto = require('node:crypto');
const { chromium, devices } = require('playwright');

const root = path.resolve('site');
const origin = 'https://127.0.0.1:8777';
const rootURL = origin + '/FCM-TEST/';
const previewURL = rootURL + 'v1.57.1/';
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.mp3':'audio/mpeg'};
async function assertForeignStores(page,expected){
    const value=await page.evaluate(async()=>{
        const readDB=name=>new Promise((resolve,reject)=>{
            const req=indexedDB.open(name,1);
            req.onerror=()=>reject(req.error); req.onsuccess=()=>{
                const db=req.result;const tx=db.transaction('kv','readonly'); const store=tx.objectStore('kv');
                const keys=store.getAllKeys(), values=store.getAll();
                tx.oncomplete=()=>{db.close();resolve(Object.fromEntries(keys.result.map((key,i)=>[key,values.result[i]])))};
                tx.onerror=()=>{db.close();reject(tx.error)};
            };
        });
        return {live:await readDB('fcm27'),oldTest:await readDB('fcm27_test'),
            local:Object.fromEntries(['fcm_theme','fcm_savegame_v1','fcm_database_v1','fcm_test_theme','fcm_test_savegame_v1'].map(k=>[k,localStorage.getItem(k)])),
            session:Object.fromEntries(['fcm_navigation_tabs','fcm_test_navigation_tabs'].map(k=>[k,sessionStorage.getItem(k)]))};
    });
    assert.deepEqual(value,expected,'Live or existing test storage mutated');
}
(async()=>{
  const server=https.createServer({key:await fs.readFile('tmp-preview-tls/key.pem'),cert:await fs.readFile('tmp-preview-tls/cert.pem')},async(req,res)=>{
    const u=new URL(req.url,rootURL);
    if(u.pathname==='/FCM-TEST/seed.html')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Storage isolation fixture</title>');
    const rel=decodeURIComponent(u.pathname.replace(/^\/FCM-TEST\//,'')||'index.html');
    const f=path.resolve(root,rel);if(!f.startsWith(root+path.sep))return res.writeHead(404).end();
    try {const b=await fs.readFile(f);res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'}).end(b);}
    catch(_){res.writeHead(404).end();}
  });
  await new Promise(resolve=>server.listen(8777,'127.0.0.1',resolve));
  let browser;const errors=[];
  try {
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--ignore-certificate-errors']});
    const context=await browser.newContext({...devices['iPhone 13'],ignoreHTTPSErrors:true,locale:'de-DE'});
    const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
    await page.goto(rootURL+'seed.html');
    // Simulate a user who has previously used the old FCM-TEST root PWA.
    await page.evaluate(()=>navigator.serviceWorker.register('./sw.js'));
    await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/FCM-TEST/sw.js'),null,{timeout:120000});
    const expected=await page.evaluate(async()=>{
        const live={fcm_slots:'LIVE-SENTINEL-SLOTS',fcm_database_v1:'LIVE-SENTINEL-DATABASE',fcm_settings:'LIVE-SENTINEL-SETTINGS'};
        const oldTest={fcm_test_slots:'OLD-TEST-SLOTS',fcm_test_database_v1:'OLD-TEST-DATABASE'};
        const writeDB=(name,entries)=>new Promise((resolve,reject)=>{
            const req=indexedDB.open(name,1);
            req.onupgradeneeded=()=>req.result.createObjectStore('kv');
            req.onerror=()=>reject(req.error);
            req.onsuccess=()=>{
                const db=req.result;const tx=db.transaction('kv','readwrite');const store=tx.objectStore('kv');
                Object.entries(entries).forEach(([k,v])=>store.put(v,k));
                tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)};
            };
        });
        await writeDB('fcm27',live);await writeDB('fcm27_test',oldTest);
        const local={fcm_theme:'win31',fcm_savegame_v1:'LIVE-LEGACY',fcm_database_v1:'LIVE-LOCAL-DB',fcm_test_theme:'old-theme',fcm_test_savegame_v1:'OLD-TEST-LEGACY'};
        const session={fcm_navigation_tabs:'LIVE-NAV',fcm_test_navigation_tabs:'OLD-TEST-NAV'};
        Object.entries(local).forEach(([k,v])=>localStorage.setItem(k,v));
        Object.entries(session).forEach(([k,v])=>sessionStorage.setItem(k,v));
        return {live,oldTest,local,session};
    });

    await page.goto(previewURL+'start.html');
    await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/FCM-TEST/v1.57.1/sw.js'),null,{timeout:120000});
    await page.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:120000});
    assert.equal(await page.evaluate(()=>FCM_IDB_NAME),'fcm27_test1571');
    assert.equal(await page.evaluate(()=>FCMStore.mode),'idb');
    assert.equal(await page.evaluate(()=>getSlotIndex().length),0);
    assert.equal(await page.evaluate(()=>getActiveSlotId()),null);
    assert.equal(await page.evaluate(()=>GAME_VERSION),'1.57.1');
    assert.equal(await page.evaluate(()=>Object.keys(GameState.leagues).length),37);
    assert.match(await page.locator('.fcm-preview-banner').innerText(),/TESTVERSION 1\.57\.1/);
    const details=await page.evaluate(async()=>{
        const manifest=await(await fetch('manifest.webmanifest')).json();
        const keys=await caches.keys();
        const name=keys.find(k=>k.includes('/FCM-TEST/v1.57.1/-1571-'));
        const cache=await caches.open(name);
        return {manifest,keys,count:(await cache.keys()).length};
    });
    assert.equal(details.manifest.short_name,'FCM 27 TEST');assert.equal(details.manifest.id,'./start.html');
    assert.equal(details.manifest.scope,'./');assert.equal(details.manifest.display,'standalone');assert.equal(details.count,94);
    assert.ok(details.keys.some(k=>k.includes('/FCM-TEST/-1440')),'Existing root cache was lost');
    await page.evaluate(()=>selectTheme('modern-dark'));
    assert.equal(await page.evaluate(()=>localStorage.getItem('fcm_test1571_theme')),'modern-dark');
    await assertForeignStores(page,expected);

    // Airplane-mode simulation: actual career creation and save from cached production modules.
    await context.setOffline(true);
    await page.reload();await page.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:120000});
    await page.locator('#btn-new-game').click();
    await page.locator('#input-manager-name').fill('Separater Testmanager');
    await page.locator('#btn-step1-next').click();
    await page.locator('#btn-world-next').click();
    await page.locator('.country-select-btn[data-country="DE"]').click();
    await page.locator('.club-pick-btn[data-club="fcb"]').click();
    const ready=()=>page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId&&document.querySelector('#main-viewport').childElementCount,null,{timeout:120000});
    await ready();assert.ok(await page.evaluate(()=>saveGameNow()));
    const slot=await page.evaluate(()=>getActiveSlotId());
    assert.ok(slot);assert.equal(await page.evaluate(()=>GameState.meta.managerName),'Separater Testmanager');
    await page.reload();await ready();assert.equal(await page.evaluate(()=>getActiveSlotId()),slot);
    await assertForeignStores(page,expected);
    await page.evaluate(()=>switchToView('admin'));
    await page.locator('[data-fcm-mobile-open]').click();await page.locator('#fcm-app-dialog').waitFor();
    await page.locator('#fcm-app-offline').filter({hasText:'offline verfügbar'}).waitFor();
    assert.match(await page.locator('#fcm-app-title').innerText(),/TEST/);
    await page.screenshot({path:'mobile-1571-test.png'});
    await page.locator('#fcm-app-close').click();
    await page.locator('#btn-reset-db').click();
    await page.waitForURL('**/v1.57.1/start.html');
    await page.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:120000});
    assert.equal(await page.evaluate(()=>getSlotIndex().length),0);
    await assertForeignStores(page,expected);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({passed:true,version:'1.57.1',cacheFiles:94,oldRootWorkerPreserved:true,independentIndexedDB:true,independentLocalStorage:true,independentSessionStorage:true,offlineCareer:true,testResetDoesNotTouchLive:true,errors},null,2));
    await context.close();
  } finally {if(browser)await browser.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
