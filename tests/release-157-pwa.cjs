const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const https = require('node:https');
const crypto = require('node:crypto');
const { chromium, devices } = require('playwright');

const ROOT=path.resolve('source'), BASE=path.resolve('baseline'), FUTURE=path.resolve('future');
const report={checks:[],errors:[]};
const baseUrl='https://127.0.0.1:8775/FCM/';
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.mp3':'audio/mpeg'};
let root=ROOT, badPath='';
const ok=(name,detail={})=>{report.checks.push({name,passed:true,...detail});console.log('PASS',name);};
const waitReady=page=>page.waitForFunction(()=>window.FCM_APP_LOADED && GameState.activeClubId && document.querySelector('#main-viewport').childElementCount,null,{timeout:120000});
const waitPacks=page=>page.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:120000});
const snapshot=page=>page.evaluate(()=>({club:GameState.activeClubId,manager:GameState.meta.managerName,season:GameState.meta.season,budget:GameState.clubs[GameState.activeClubId].budget,players:GameState.players.length,slot:getActiveSlotId()}));
async function poll(check,timeout=120000,label='condition'){
    const end=Date.now()+timeout;
    while(Date.now()<end){
        try{if(await check())return;}catch(e){if(!/Execution context was destroyed|Cannot find context|navigation/i.test(e.message))throw e;}
        await new Promise(resolve=>setTimeout(resolve,200));
    }
    throw new Error('Timeout: '+label);
}
const workerReady=page=>poll(()=>page.evaluate(async()=>{
    const worker=navigator.serviceWorker.controller;
    if(!worker)return false;
    return new Promise(resolve=>{
        const c=new MessageChannel(), t=setTimeout(()=>{c.port1.close();resolve(false)},800);
        c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();resolve(e.data?.complete===true)};
        worker.postMessage({type:'FCM_OFFLINE_STATUS'},[c.port2]);
    });
}),120000,'complete active service worker');
const appDialog=async page=>{await page.locator('[data-fcm-mobile-open]').click();await page.locator('#fcm-app-dialog').waitFor({state:'visible'});};
async function createCareer(page,name){
    await waitPacks(page);
    await page.locator('#btn-new-game').click();
    await page.locator('#input-manager-name').fill(name);
    await page.locator('#btn-step1-next').click();
    await page.locator('#btn-world-next').click();
    await page.locator('.country-select-btn[data-country="DE"]').click();
    await page.locator('.club-pick-btn[data-club="fcb"]').click();
    await waitReady(page);
    assert.ok(await page.evaluate(()=>saveGameNow()));
}
async function prepareFuture(){
    await fs.rm(FUTURE,{recursive:true,force:true}); await fs.cp(ROOT,FUTURE,{recursive:true});
    const p=path.join(FUTURE,'data.js'), old=await fs.readFile(p,'utf8');
    const changed=old.replace('GAME_VERSION = "1.57.0"','GAME_VERSION = "1.57.1"');
    assert.notEqual(changed,old);
    await fs.writeFile(p,changed);
    let sw=await fs.readFile(path.join(FUTURE,'sw.js'),'utf8');
    const oldHash=crypto.createHash('sha256').update(old).digest('hex');
    const newHash=crypto.createHash('sha256').update(changed).digest('hex');
    assert.ok(sw.includes(oldHash)); sw=sw.replace(oldHash,newHash).replace("const VERSION = '1.57.0'", "const VERSION = '1.57.1'").replace('1570-','1571-');
    await fs.writeFile(path.join(FUTURE,'sw.js'),sw);
}
(async()=>{
  await prepareFuture();
  const server=https.createServer({key:await fs.readFile('tmp-tls/key.pem'),cert:await fs.readFile('tmp-tls/cert.pem')},async(req,res)=>{
    const u=new URL(req.url,baseUrl);
    const rel=decodeURIComponent(u.pathname.replace(/^\/FCM\//,'')||'index.html');
    const f=path.resolve(root,rel); if(!f.startsWith(root+path.sep))return res.writeHead(404).end();
    try {let b=await fs.readFile(f); if(rel===badPath) b=Buffer.from('invalid release file');
      res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'}).end(b);
    } catch(_) {res.writeHead(404).end();}
  });
  await new Promise(resolve=>server.listen(8775,'127.0.0.1',resolve));
  let browser;
  try{
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--ignore-certificate-errors','--no-sandbox']});
    const options={...devices['iPhone 13'], locale:'de-DE',ignoreHTTPSErrors:true,acceptDownloads:true};
    const context=await browser.newContext(options);
    const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));page.on('dialog',d=>d.accept());
    await page.goto(baseUrl+'start.html');
    await workerReady(page);await waitPacks(page);
    assert.equal(await page.evaluate(()=>packSync.result.total),20);
    const manifest=await page.evaluate(async()=>await(await fetch('manifest.webmanifest')).json());
    assert.equal(manifest.display,'standalone'); assert.equal(manifest.start_url,'./start.html');
    for(const entry of manifest.icons){
      const size=await page.evaluate(async src=>{const im=new Image();im.src=src;await im.decode();return [im.naturalWidth,im.naturalHeight]},entry.src);
      assert.equal(size.join('x'),entry.sizes);
    }
    const cacheReport=await page.evaluate(async()=>{
      const keys=await caches.keys(),cache=await caches.open(keys.find(k=>k.includes('-1570-')));
      return {assets:(await cache.keys()).map(x=>new URL(x.url).pathname),keys};
    });
    assert.equal(cacheReport.assets.length,94);
    assert.equal(cacheReport.assets.filter(x=>x.startsWith('/FCM/Data/')).length,21);
    assert.equal(cacheReport.assets.filter(x=>x.endsWith('.mp3')).length,9);
    ok('Manifest, real square icons, isolated complete pre-cache',{assets:cacheReport.assets.length});
    await appDialog(page);
    await page.locator('#fcm-app-offline').filter({hasText:'offline verfügbar'}).waitFor();
    assert.ok(await page.locator('#fcm-app-dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await fs.mkdir('reports/screenshots',{recursive:true}); await page.screenshot({path:'reports/screenshots/pwa-start-390.png'});
    for(const w of [320,375,430,768]){
      await page.setViewportSize({width:w,height:844});
      assert.ok(await page.locator('#fcm-app-dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().width<=innerWidth));
    }
    await page.setViewportSize({width:390,height:844});
    await page.locator('#fcm-app-close').click();
    ok('Installationsdialog and 320/375/390/430/768px layout');
    // Simulate fresh database initialization with no network after app shell has been installed.
    assert.ok(await page.evaluate(async()=>await storeRemove(DB_KEY_NAME)));
    await context.setOffline(true);
    await page.reload();await waitPacks(page);
    assert.equal(await page.evaluate(()=>packSync.result.loaded),20);
    assert.equal(await page.evaluate(()=>Object.keys(GameState.leagues).length),37);
    await createCareer(page,'PWA Offline');
    const first=await snapshot(page);
    await page.reload(); await waitReady(page);assert.deepEqual(await snapshot(page),first);
    ok('Offline fresh database, all 20 packs, create and reload career',{leagues:37});
    const audio=await page.evaluate(async()=>{
      const r=await fetch('audio/stadium.mp3',{headers:{Range:'bytes=0-127'}});
      return {status:r.status,range:r.headers.get('Content-Range'),length:(await r.arrayBuffer()).byteLength};
    });
    assert.equal(audio.status,206);assert.equal(audio.length,128);assert.match(audio.range,/^bytes 0-127\//);
    const full=await page.evaluate(async()=>{const r=await fetch('audio/stadium.mp3');return {status:r.status,length:(await r.arrayBuffer()).byteLength}});
    assert.ok(full.length>100000&&full.status===200);ok('Offline audio file and partial-content range response',{audio,full});
    await page.evaluate(()=>{selectTheme('modern-dark'); switchToView('admin')});
    await appDialog(page);await page.locator('#fcm-app-offline').filter({hasText:'offline verfügbar'}).waitFor();
    await page.screenshot({path:'reports/screenshots/pwa-admin-dark-390.png'});
    const downloadPromise=page.waitForEvent('download');
    await page.locator('#fcm-app-backup').click();
    const backup=await downloadPromise; await backup.saveAs('reports/mobile-backup.json');
    await page.locator('#fcm-app-notice').filter({hasText:'Backup-Datei erstellt'}).waitFor();
    await page.locator('#fcm-app-close').click();
    const fresh=await browser.newContext(options); const freshPage=await fresh.newPage();
    freshPage.on('dialog',d=>d.accept()); await freshPage.goto(baseUrl+'start.html'); await workerReady(freshPage); await waitPacks(freshPage);
    assert.equal(await freshPage.evaluate(()=>getSlotIndex().length),0);
    await freshPage.locator('#btn-goto-slots').click();
    await freshPage.locator('#slot-backup-upload').setInputFiles('reports/mobile-backup.json');
    await freshPage.locator('.btn-slot-load').waitFor(); await freshPage.locator('.btn-slot-load').click(); await waitReady(freshPage);
    const restored=await snapshot(freshPage); assert.deepEqual({...restored,slot:first.slot},first); await fresh.close();
    ok('Real backup download and restore into a separate browser storage context');
    await context.setOffline(false);
    await page.evaluate(async()=>{const keys=await caches.keys();const c=await caches.open(keys.find(k=>k.includes('-1570-')));await c.delete(new URL('audio/chance.mp3',location.href).href);});
    await appDialog(page); await page.locator('#fcm-app-offline').filter({hasText:'unvollständig'}).waitFor();
    await page.locator('#fcm-app-prepare').click(); await page.locator('#fcm-app-notice').filter({hasText:'vollständig vorbereitet'}).waitFor({timeout:120000});
    await page.locator('#fcm-app-close').click();ok('Missing offline asset detected and repaired');
    // Seed a separate scope cache; never delete it during FC Manager upgrade.
    await page.evaluate(()=>caches.open('fcm-shell-'+location.origin+'/OTHER/-1560'));
    root=FUTURE;badPath='data.js';
    await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration(); await r.update();});
    await poll(()=>page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();return !r.installing&&!r.waiting}),120000,'corrupt candidate rejected');
    assert.equal(await page.evaluate(()=>GAME_VERSION),'1.57.0');
    // New worker must not be activated after an incomplete/corrupt deployment.
    await page.reload();await waitReady(page); assert.equal(await page.evaluate(()=>GAME_VERSION),'1.57.0');
    assert.deepEqual(await snapshot(page),first);
    ok('Corrupt update rejected; old cache and existing game preserved');
    badPath='';
    await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});
    await poll(()=>page.evaluate(async()=>Boolean((await navigator.serviceWorker.getRegistration())?.waiting)),120000,'new worker waiting');
    await page.evaluate(()=>switchToView('admin'));await appDialog(page);
    await page.locator('#fcm-app-update').waitFor();
    const other=await context.newPage(); await other.goto(baseUrl+'start.html');await waitPacks(other);
    await page.locator('#fcm-app-update').click();
    await page.locator('#fcm-app-notice').filter({hasText:'andere geöffnete'}).waitFor();
    assert.equal(await page.evaluate(()=>GAME_VERSION),'1.57.0');
    await other.close();
    // Reject update if the game reports failed save, then retry with real save.
    await page.evaluate(()=>{window.originalSave=saveGameNow;saveGameNow=()=>Promise.resolve(false)});
    await page.locator('#fcm-app-update').click();await page.locator('#fcm-app-notice').filter({hasText:'nicht gespeichert'}).waitFor();
    assert.equal(await page.evaluate(()=>GAME_VERSION),'1.57.0');
    await page.evaluate(()=>{saveGameNow=window.originalSave});
    await page.locator('#fcm-app-update').click();
    await page.waitForFunction(()=>GAME_VERSION==='1.57.1',null,{timeout:120000});await waitReady(page);
    const after=await snapshot(page);
    assert.deepEqual(after,first);
    const keys=await page.evaluate(()=>caches.keys());
    assert.ok(keys.some(k=>k.includes('-1571-')) && keys.some(k=>k.includes('/OTHER/')) && !keys.some(k=>k.includes('/FCM/-1570-')));
    ok('Update waiting, blocked multi-tab & failed save, explicit activation, save retained and scope isolation',{keys});
    await context.setOffline(true);await page.reload();await waitReady(page);assert.equal(await page.evaluate(()=>GAME_VERSION),'1.57.1');assert.deepEqual(await snapshot(page),first);
    ok('Updated career reloads offline');await context.close();
    // Actual legacy 1.56 SW and a real existing career upgrade.
    root=BASE; const legacy=await browser.newContext(options);const lp=await legacy.newPage(); lp.on('dialog',d=>d.accept());lp.on('pageerror',e=>report.errors.push(e.message));
    await lp.goto(baseUrl+'start.html');await waitPacks(lp);await lp.waitForFunction(()=>navigator.serviceWorker.controller);
    await createCareer(lp,'Upgrade aus 1.56');const legacyBefore=await snapshot(lp);
    assert.equal(await lp.evaluate(()=>GAME_VERSION),'1.56.0');root=ROOT;await lp.reload();await waitReady(lp);
    assert.equal(await lp.evaluate(()=>GAME_VERSION),'1.57.0');
    await lp.evaluate(()=>switchToView('admin'));await appDialog(lp);
    await lp.locator('#fcm-app-update').waitFor({timeout:120000});
    await lp.locator('#fcm-app-update').click();await workerReady(lp);await waitReady(lp);
    assert.deepEqual(await snapshot(lp),legacyBefore);
    await legacy.setOffline(true);await lp.reload();await waitReady(lp);assert.deepEqual(await snapshot(lp),legacyBefore);
    ok('Real 1.56.0 to 1.57.0 upgrade with existing career and offline reopen');
    assert.deepEqual(report.errors,[]);
  } finally {if(browser)await browser.close();server.close();await fs.writeFile('reports/pwa.json',JSON.stringify(report,null,2));await fs.rm('reports/mobile-backup.json',{force:true});}
})().catch(error=>{console.error(error);process.exitCode=1;});
