const assert = require('node:assert/strict');
const {chromium,webkit} = require('playwright');
const {serve} = require('./pwa-smoke.cjs');
const engine = process.argv[2] || 'chromium';
const widths = [320,375,390,430,480,1280,1440,1920];
const routes = ['home','squad','squad/Verträge','tactics','training/Spielerwerte','prep','market',
    'finance','stadium','sponsor','academy','academy/Scouting','market/Personal','league/Tabelle',
    'league/Nationalteams','statistics','office','calendar','settings'];

(async()=>{
    const server=await serve('4100');
    const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
    try{
        const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
        const page=await context.newPage();
        const errors=[];
        page.on('pageerror',error=>errors.push(error.message));
        page.on('response',response=>{if(response.status()>=400)errors.push(response.status()+' '+response.url());});
        await page.goto(server.url);
        await page.waitForSelector('[data-action=career]');
        await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
        await page.evaluate(async()=>{
            const {core}=await import('./kernel.js');
            const d=core.prepare(0);
            await d.create('QA responsive',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
            location.hash='home';
        });
        await page.waitForSelector('[data-route=home] .club-hero');
        const overflows=[];
        for(const target of routes){
            await page.evaluate(target=>{location.hash=target;},target);
            await page.waitForFunction(route=>document.querySelector('#app')?.dataset.route===route,target.split('/')[0]);
            for(const width of widths){
                await page.setViewportSize({width,height:width<500?844:900});
                const bad=await page.evaluate(async()=>{
                    await document.fonts.ready;
                    return [document.documentElement,document.querySelector('.frame'),document.querySelector('main')]
                        .filter(e=>e&&e.scrollWidth>e.clientWidth+1)
                        .map(e=>[e.className||e.tagName,e.scrollWidth,e.clientWidth]);
                });
                if(bad.length)overflows.push({target,width,bad});
            }
        }
        assert.deepEqual(errors,[]);
        assert.deepEqual(overflows,[]);
        await page.evaluate(async()=>{const {core}=await import('./kernel.js');await core.save();});
        server.stop();
        const offline=await context.newPage();
        const response=await offline.goto(server.url+'index.html');
        assert.equal(response.status(),200);
        await offline.locator('[data-action=continue]').click();
        await offline.waitForSelector('.club-hero');
        console.log(JSON.stringify({engine,widths,routes:routes.length,probes:widths.length*routes.length,offline:true}));
    }finally{await browser.close();server.stop();}
})().catch(error=>{console.error(error);process.exitCode=1;});
