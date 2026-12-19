const {chromium,devices}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 try{
 const context=await browser.newContext({...devices['iPhone 13']});
 const page=await context.newPage(); const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});page.on('dialog',d=>{console.log('DIALOG',d.message());d.dismiss()});
 const root='http://localhost:8766/test-v2302/';
 await page.goto(root+'start.html');
 await page.waitForFunction(()=>window.FCM_START_READY);
 console.log('READY',await page.evaluate(()=>({version:GAME_VERSION,mode:FCM_TEST_MODE,db:FCM_IDB_NAME,fallback:fallbackKey('fcm_slots'),slots:getSlotIndex().length})));
 await page.evaluate(async()=>{localStorage.setItem('fcm_slots','LIVE_SENTINEL'); await new Promise((resolve,reject)=>{let r=indexedDB.open('fcm27',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onerror=reject;r.onsuccess=()=>{let tx=r.result.transaction('kv','readwrite');tx.objectStore('kv').put('LIVE_SENTINEL','fcm_slots');tx.oncomplete=()=>{r.result.close();resolve()}}});await caches.open('fcm-shell-LIVE-SENTINEL')});
 await page.click('#btn-new-game');await page.click('[data-career-db=fictional]');await page.fill('#input-manager-name','Isolationstest');await page.click('#btn-step1-next');await page.click('#btn-world-next');await page.locator('.country-select-btn').first().click();await page.locator('.club-pick-btn').first().click();await page.waitForURL('**/index.html',{timeout:60000});
 await page.waitForFunction(()=>typeof GameState!=='undefined'&&GameState.activeClubId&&typeof getActiveSlotId==='function'&&getActiveSlotId(),{timeout:60000});
 const state=await page.evaluate(async()=>({version:GAME_VERSION,club:GameState.activeClubId,slot:getActiveSlotId(),saved:await storeFlush(),db:FCM_IDB_NAME,ls:localStorage.getItem('fcm_slots'),databases:(await indexedDB.databases()).map(x=>x.name),cache:await caches.keys()}));
 console.log('CAREER',state);assert.equal(state.version,'2.3.2');assert.equal(state.db,'fcm27-test-2302');assert.equal(state.ls,'LIVE_SENTINEL');assert.ok(state.saved);
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{timeout:60000});
 const sw=await page.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;return {scope:reg.scope,status:await new Promise(r=>{let ch=new MessageChannel();ch.port1.onmessage=e=>r(e.data);reg.active.postMessage({type:'FCM_OFFLINE_STATUS'},[ch.port2])})}});
 console.log('SW',sw);assert.equal(sw.scope,root);assert.ok(sw.status.complete);
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>typeof getActiveSlotId==='function'&&getActiveSlotId()&&GameState.activeClubId);assert.equal(await page.evaluate(()=>getActiveSlotId()),state.slot);assert.equal(await page.evaluate(()=>GameState.activeClubId),state.club);
 const live=await page.evaluate(()=>new Promise((resolve,reject)=>{let r=indexedDB.open('fcm27',1);r.onerror=reject;r.onsuccess=()=>{let x=r.result.transaction('kv').objectStore('kv').get('fcm_slots');x.onsuccess=()=>{r.result.close();resolve(x.result)}}}));assert.equal(live,'LIVE_SENTINEL');assert.equal(await page.evaluate(()=>localStorage.getItem('fcm_slots')),'LIVE_SENTINEL');assert.deepEqual(errors,[]);
 console.log('PASS offline reload, isolated career, live sentinels unchanged');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
