const assert = require('node:assert/strict');
const fs = require('node:fs');
const {chromium,webkit} = require('playwright');
const {serve} = require('./pwa-smoke.cjs');
const engine = process.argv[2] || 'chromium';
const root = new URL('../../', 'file://' + __filename);

async function fixtureBytes(){
    const {migrateWorldClubs}=await import(new URL('candidates/v4.1.0/world-clubs.js',root));
    const neutralDatabase=new Function('migrateWorldClubs',require('./neutral-row.cjs')+'\nreturn neutralRowDatabase;')(migrateWorldClubs);
    const kernel=fs.readFileSync(new URL('candidates/v4.1.0/kernel.js',root),'utf8');
    const start=kernel.indexOf('const PackageZip =');
    const end=kernel.indexOf('// package_audio.js',start);
    assert(start>=0&&end>start);
    const pako=require(new URL('candidates/v4.1.0/vendor/pako-inflate.js',root).pathname);
    const zip=new Function('pako',kernel.slice(start,end)+'return PackageZip;')(pako);
    const legacy=zip.readBytes(fs.readFileSync(new URL('fixtures/v2.3.0/neutral-database.zip',root)));
    const data=neutralDatabase(JSON.parse(zip.decoder.decode(legacy.extract('database.json'))));
    const archive=zip.createStored({
        'manifest.json':JSON.stringify({schemaVersion:1,packageType:'database',packageId:'qa-neutral-offline',
            name:'TEST ROW Offline',version:'1.0.0',entryPoint:'database.json',compatibleGameVersions:'4.1.0'}),
        'database.json':JSON.stringify(data)
    });
    return Buffer.from(await archive.arrayBuffer()).toString('base64');
}

(async()=>{
    const bytes=await fixtureBytes();
    const server=await serve('4100');
    const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
    try{
        const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
        const page=await context.newPage();
        await page.goto(server.url);
        await page.waitForSelector('[data-action=career]');
        await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
        const active=await page.evaluate(async bytes=>{
            const {core}=await import('./kernel.js');
            const buffer=Uint8Array.from(atob(bytes),c=>c.charCodeAt(0));
            await core.install(new File([buffer],'neutrales-testfixture.zip'),'database');
            const d=core.prepare(1);
            await d.create('QA Offline ROW',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
            await core.save();
            return [core.snapshot().name,core.administration().players,core.databases().length];
        },bytes);
        assert(active[1]>5275);
        server.stop();
        await page.close();
        const offline=await context.newPage();
        const response=await offline.goto(server.url+'index.html');
        assert.equal(response.status(),200);
        await offline.locator('[data-action=continue]').click();
        await offline.waitForSelector('.club-hero');
        const reopened=await offline.evaluate(async()=>{
            const {core}=await import('./kernel.js');
            return [core.snapshot().name,core.administration().players,core.databases().length];
        });
        assert.deepEqual(reopened,active);
        console.log(JSON.stringify({engine,players:active[1],installedPackage:active[2]>1,offline:true}));
    }finally{await browser.close();server.stop();}
})().catch(error=>{console.error(error);process.exitCode=1;});
