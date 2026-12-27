const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium,webkit}=require('playwright');

const engine=process.argv[2]||'chromium';
const base=process.env.SERVER+'candidates/v4.2.0/';
const lock=process.env.OFFLINE_LOCK;
(async()=>{
    const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
    try{
        const context=await browser.newContext({viewport:{width:390,height:844}});
        let page=await context.newPage();
        const errors=[];
        const listen=()=>page.on('pageerror',err=>errors.push(err.message));
        listen();
        await page.goto(base);
        await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
        const installed=await page.evaluate(async()=>{
            const {core}=await import('./kernel.js');
            return core.packages().some(p=>p.key==='stadiums');
        });
        assert(!installed);
        await page.locator('[data-action=import]').first().click();
        await page.locator('input[data-import=database]').setInputFiles(process.env.FCM_DATABASE);
        await page.getByText('installiert.',{exact:false}).first().waitFor();
        const began=Date.now();
        await page.locator('input[data-import=stadiums]').setInputFiles(process.env.FCM_STADIUMS);
        await page.getByText('18 Stadionbilder · 18 Zuordnungen',{exact:false}).waitFor();
        console.log(engine,'Stadionimport über die Datenverwaltung in',Date.now()-began,'ms');
        await page.evaluate(async()=>{
            const {core}=await import('./kernel.js');
            const d=core.prepare(1);
            await d.create('Offline-Probe',['DE'],'DE','fcb');
        });
        await page.evaluate(()=>location.hash='home');
        await page.locator('.individual-stadium img').waitFor();
        const measurements=await page.evaluate(async()=>{
            const at=performance.now();
            const image=document.querySelector('.individual-stadium img');
            await image.decode();
            const storage=await navigator.storage?.estimate?.();
            return {decodeMs:performance.now()-at,width:image.naturalWidth,height:image.naturalHeight,...storage};
        });
        if(engine==='chromium'){
            const cdp=await context.newCDPSession(page);
            await cdp.send('HeapProfiler.collectGarbage');
            measurements.heap=(await cdp.send('Runtime.getHeapUsage')).usedSize;
        }
        await page.evaluate(async()=>await (await import('./kernel.js')).core.save());
        await fs.writeFile(lock,'offline');
        assert.equal(await page.evaluate(async()=> (await fetch('./qa-offline-probe')).status),503);
        await page.close();
        page=await context.newPage();
        listen();
        const offline=await page.goto(base);
        assert.equal(offline.status(),200);
        assert(offline.fromServiceWorker());
        await page.locator('[data-action=continue]').first().click();
        await page.locator('.individual-stadium img').evaluate(async img=>await img.decode());
        await page.evaluate(()=>location.hash='stadium');
        await page.locator('[data-route=stadium] .individual-stadium img').evaluate(async img=>await img.decode());
        assert.deepEqual(errors,[]);
        console.log(JSON.stringify({engine,offline:true,measurements}));
    }finally{
        await fs.rm(lock,{force:true});
        await browser.close();
    }
})().catch(err=>{console.error(err);process.exitCode=1;});
