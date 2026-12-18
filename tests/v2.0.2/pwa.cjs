const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { readFile, mkdir, writeFile } = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');
const {comprehensive, legacy} = require('./fixtures.cjs');

const oldVersion = process.env.FCM_OLD_VERSION || '2.0.1';
const oldBenchSize = { '2.0.0': 7, '2.0.1': 9 }[oldVersion];
assert.ok(oldBenchSize);
const baseline = path.resolve(oldVersion === '2.0.0' ? 'baseline200' : 'baseline');
const candidate = path.resolve('source');
const testPrefix = '/test-v2020/';
const mime = { '.js':'application/javascript', '.html':'text/html', '.css':'text/css', '.json':'application/json',
    '.webmanifest':'application/manifest+json', '.png':'image/png', '.mp3':'audio/mpeg' };
let deployment = baseline;
const server = createServer(async (request,response)=>{
    const pathname = new URL(request.url,'http://127.0.0.1').pathname;
    const isolated = pathname.startsWith(testPrefix);
    const directory = isolated ? candidate : deployment;
    const relative = isolated ? pathname.slice(testPrefix.length) : pathname.slice(1);
    const requested = path.resolve(directory,relative);
    if (!requested.startsWith(directory+path.sep)) return response.writeHead(404).end();
    try {
        const body = await readFile(requested);
        response.writeHead(200,{'Cache-Control':'no-store','Content-Type':mime[path.extname(requested)]||'application/octet-stream'}).end(body);
    } catch (_) { response.writeHead(404).end(); }
});

async function getStatus(page) {
    await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:90000});
    return page.evaluate(()=>new Promise((resolve,reject)=>{
        const channel=new MessageChannel();
        const timer=setTimeout(()=>reject(Error('Kein Offline-Status')),5000);
        channel.port1.onmessage=event=>{clearTimeout(timer);resolve(event.data);};
        navigator.serviceWorker.controller.postMessage({type:'FCM_OFFLINE_STATUS'},[channel.port2]);
    }));
}

const careerReady = page=>page.waitForFunction(()=>window.FCM_APP_LOADED && GameState.activeClubId && document.querySelector('#main-viewport').childElementCount);
const snapshot = page=>page.evaluate(async oldBenchSize=>{
    const slot = getActiveSlotId();
    const saved = JSON.parse(storeGet(slotKey(slot)));
    delete saved.meta.coreVersion;
    while (saved.tactics.bench.length > oldBenchSize && saved.tactics.bench.at(-1) === null) saved.tactics.bench.pop();
    const bytes = new TextEncoder().encode(JSON.stringify(saved));
    const checksum = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(n=>n.toString(16).padStart(2,'0')).join('');
    return {slot,checksum,club:GameState.activeClubId,manager:GameState.meta.managerName,season:GameState.meta.season,
        date:GameState.meta.currentDate,budget:GameState.clubs[GameState.activeClubId].budget,
        lineup:GameState.tactics.lineup,bench:GameState.tactics.bench.slice(0,oldBenchSize),players:GameState.players.length,leagues:Object.keys(GameState.leagues).length};
},oldBenchSize);

async function main() {
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const origin='http://127.0.0.1:'+server.address().port;
    let browser;
    try {
        browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
        const context=await browser.newContext({locale:'de-DE',viewport:{width:390,height:844},isMobile:true,hasTouch:true});
        const page=await context.newPage();
        const errors=[];
        page.on('pageerror',error=>errors.push(error.message));
        page.on('dialog',dialog=>dialog.accept());
        await page.goto(origin+'/start.html');
        const oldWorker=await getStatus(page);
        assert.equal(oldWorker.version,oldVersion);
        assert.equal(oldWorker.complete,true);
        await page.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:90000});
        await page.locator('#btn-new-game').click();
        await page.locator('#input-manager-name').fill('PWA-Updateprüfung');
        await page.locator('#btn-step1-next').click();
        await page.locator('#btn-world-next').click();
        await page.locator('.country-select-btn[data-country="DE"]').click();
        await page.locator('.club-pick-btn[data-club="fcb"]').click();
        await careerReady(page);
        assert.ok(await page.evaluate(()=>{ autoPickBestLineup(false); return saveGameNow(); }));
        await page.evaluate(async reports=>{
            GameState.lastMatchReport=reports[0];
            GameState.matchReports=reports;
            if (!(await saveGameNow())) throw Error('Berichte nicht gespeichert');
        },[comprehensive,legacy]);
        await page.evaluate(()=>openNavigationItem('settings'));
        await page.locator('#fcm-layout-density').selectOption('compact');
        await page.evaluate(()=>openOfficeTab('office'));
        await page.locator('[data-layout-command="edit"]').click();
        await page.locator('[data-layout-region="office"] > [data-layout-section]').first().locator('[data-layout-command="down"]').click();
        await page.locator('[data-layout-command="save"]').click();
        const preferences=await page.evaluate(()=>localStorage.getItem('fcm-manager-layout-v1'));
        assert.match(preferences,/compact/);
        const inactive = await page.evaluate(async ()=>{
            const id=createSlotId();
            const raw=storeGet(slotKey(getActiveSlotId()));
            if (!(await saveSlotAtomic(id,raw,GameState))) throw Error('Zweiter Spielstand fehlt');
            return id;
        });
        const inactiveSave=()=>page.evaluate(id=>storeGet(slotKey(id)),inactive);
        const inactiveBefore=await inactiveSave();
        const before=await snapshot(page);
        const beforeCaches=await page.evaluate(()=>caches.keys());
        assert.equal(before.leagues,37);
        assert.equal(before.bench.length,oldBenchSize);
        assert.ok(before.bench.every(Boolean));
        await page.evaluate(()=>openNavigationItem('settings'));
        await page.locator('[data-fcm-mobile-open]').click();
        deployment=candidate;
        await page.locator('#fcm-app-update-check').click();
        await page.locator('#fcm-app-update').waitFor({state:'visible',timeout:90000});
        assert.equal(await page.evaluate(()=>GAME_VERSION),oldVersion);
        const second=await context.newPage();
        await second.goto(origin+'/start.html');
        await page.locator('#fcm-app-update').click();
        await page.waitForFunction(()=>document.querySelector('#fcm-app-notice')?.textContent.includes('andere geöffnete'));
        assert.equal((await getStatus(page)).version,oldVersion);
        await second.close();
        await page.locator('#fcm-app-update').click();
        await page.waitForFunction(()=>typeof GAME_VERSION!=='undefined' && GAME_VERSION==='2.0.2',null,{timeout:90000});
        await careerReady(page);
        const newWorker=await getStatus(page);
        assert.deepEqual(newWorker,{version:'2.0.2',complete:true,missing:0,total:oldWorker.total});
        const after=await snapshot(page);
        await page.evaluate(()=>switchToView('tactics'));
        assert.equal(await page.locator('.match-bench-grid .swap-slot').count(),10);
        assert.deepEqual(await page.evaluate(n=>GameState.tactics.bench.slice(n),oldBenchSize),new Array(10-oldBenchSize).fill(null));
        // The updater deliberately saves immediately before activation. Its new save stamp is permitted.
        const {checksum:oldChecksum,...oldCareer}=before;
        const {checksum:newChecksum,...newCareer}=after;
        assert.deepEqual(newCareer,oldCareer);
        assert.equal(await inactiveSave(),inactiveBefore);
        assert.equal(newChecksum,oldChecksum);

        assert.equal(await page.evaluate(()=>localStorage.getItem('fcm-manager-layout-v1')),preferences);
        assert.equal(await page.locator('html').getAttribute('data-layout-density'),'compact');
        assert.deepEqual(await page.evaluate(()=>GameState.lastMatchReport.analysis.metrics),comprehensive.analysis.metrics);
        assert.deepEqual(await page.evaluate(()=>GameState.matchReports),[comprehensive,legacy]);
        await page.evaluate(()=>{UI.officeReportOpen=true;openOfficeTab('office');});
        assert.equal(await page.locator('.match-scorers li').count(),6);
        assert.doesNotMatch(await page.locator('.match-report-card').innerText(),/Chancenmodell|\bxGA?\b|Expected Goals/);
        const cacheInfo=await page.evaluate(async ()=>{
            const keys=await caches.keys();
            const cache=await caches.open(keys.find(key=>key.includes('-2002-')));
            return {keys,assets:(await cache.keys()).map(req=>new URL(req.url).pathname+new URL(req.url).search)};
        });
        assert.ok(beforeCaches.every(key=>!cacheInfo.keys.includes(key)));
        assert.ok(['/start.html','/index.html','/layout.js?v=63.2','/standard.js?v=63.2','/fresh.css?v=63.2'].every(file=>cacheInfo.assets.includes(file)));
        assert.equal(await page.evaluate(async ()=> (await fetch('layout.js?v=63.1')).status),409);
        const preview=await context.newPage();
        await preview.goto(origin+testPrefix+'start.html');
        await preview.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:90000});
        const isolation=await preview.evaluate(async ()=>({test:FCM_TEST_MODE,db:FCM_IDB_NAME,slots:getSlotIndex().length,
            scope:(await navigator.serviceWorker.ready).scope,banner:!document.querySelector('.fcm-test-banner').checkVisibility ? document.querySelector('.fcm-test-banner').offsetHeight>0:document.querySelector('.fcm-test-banner').checkVisibility()}));
        assert.deepEqual(isolation,{test:true,db:'fcm27-test-2020',slots:0,scope:origin+testPrefix,banner:true});
        assert.equal((await getStatus(preview)).complete,true);
        await preview.close();

        await context.setOffline(true);
        await page.reload();
        await careerReady(page);
        const {checksum:offlineChecksum,...offlineCareer}=await snapshot(page);
        assert.deepEqual(offlineCareer,newCareer);
        assert.equal(await inactiveSave(),inactiveBefore);
        await page.evaluate(()=>openOfficeTab('office'));
        const office = page.locator('[data-layout-region="office"]');
        const orderBefore=await office.locator(':scope > [data-layout-section]').evaluateAll(nodes=>nodes.map(node=>node.dataset.layoutSection));
        await page.locator('[data-layout-command="edit"]').click();
        await office.locator(':scope > [data-layout-section]').first().locator('[data-layout-command="down"]').click();
        await page.locator('[data-layout-command="save"]').click();
        assert.notDeepEqual(await office.locator(':scope > [data-layout-section]').evaluateAll(nodes=>nodes.map(node=>node.dataset.layoutSection)),orderBefore);
        const audio = await page.evaluate(async ()=>{
            const response=await fetch('audio/stadium.mp3',{headers:{Range:'bytes=0-127'}});
            return {status:response.status,range:response.headers.get('Content-Range'),bytes:Array.from(new Uint8Array(await response.arrayBuffer()))};
        });
        assert.equal(audio.status,206);
        assert.match(audio.range,/^bytes 0-127\//);
        assert.deepEqual(Buffer.from(audio.bytes),(await readFile(path.join(baseline,'audio/stadium.mp3'))).subarray(0,128));
        const offlineSound=await page.evaluate(async ()=>{
            const response=await fetch('audio/stadium.mp3');
            const audioContext=new OfflineAudioContext(1,44100,44100);
            const decoded=await audioContext.decodeAudioData(await response.arrayBuffer());
            return {duration:decoded.duration,channels:decoded.numberOfChannels};
        });
        assert.ok(offlineSound.duration>0 && offlineSound.channels>0);
        const offlineProgress=await page.evaluate(async ()=>{
            const previous=GameState.meta.preseasonWeek;
            advanceBreakWeek();
            if (!(await saveGameNow())) throw Error('Offline-Speichern gescheitert');
            return {before:previous,after:GameState.meta.preseasonWeek};
        });
        assert.equal(offlineProgress.after,offlineProgress.before+1);
        await page.reload();
        await careerReady(page);
        assert.equal(await page.evaluate(()=>GameState.meta.preseasonWeek),offlineProgress.after);
        const persisted = await page.evaluate(()=>JSON.parse(localStorage.getItem('fcm-manager-layout-v1')).views.office.order);
        assert.notDeepEqual(persisted,orderBefore);
        await page.goto(origin+'/start.html');
        await page.waitForFunction(()=>document.querySelector('#setup-version')?.textContent==='v2.0.2');
        assert.deepEqual(errors,[]);
        await mkdir('reports/v2.0.2',{recursive:true});
        await writeFile(`reports/v2.0.2/pwa-from-${oldVersion}-chromium.json`,JSON.stringify({passed:true,oldWorker,newWorker,
            preservedCareer:newCareer,inactiveSaveByteIdentical:true,normalizedActiveSaveSHA256:{before:oldChecksum,after:newChecksum,offlineReload:offlineChecksum},
            offlineStart:true,offlineLayoutPersistence:true,offlineProgress,blockedWhileOtherTabOpen:true,
            savedLayoutPreserved:true,legacyReportsPreserved:true,offlineSound,
            audioRange:{status:audio.status,range:audio.range,length:audio.bytes.length},isolation,cacheInfo},null,2));
    } finally { if(browser) await browser.close(); await new Promise(resolve=>server.close(resolve)); }
}

main().catch(error=>{console.error(error);process.exitCode=1;});
