const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const {chromium,webkit} = require('playwright');

const versions = {'4002':'4.0.2','4100':'4.1.0'};
const types = {'.html':'text/html','.js':'application/javascript','.css':'text/css',
    '.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png',
    '.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const root = path.join(__dirname,'..','..','candidates');

async function serve(version){
    const mount = '/test-v'+version+'/';
    const candidate = version==='4100'&&process.env.FCM_CANDIDATE_DIR
        ? path.resolve(process.env.FCM_CANDIDATE_DIR) : path.join(root,'v'+versions[version]);
    const server = http.createServer(async(req,res)=>{
        const url = new URL(req.url,'http://127.0.0.1');
        const file = path.resolve(candidate,decodeURIComponent(url.pathname.slice(mount.length))||'index.html');
        if(!url.pathname.startsWith(mount)||!file.startsWith(candidate+path.sep)){
            res.writeHead(404).end();return;
        }
        try{
            const bytes = await fs.readFile(file);
            res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
            res.end(bytes);
        }catch{res.writeHead(404).end();}
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    return {url:'http://127.0.0.1:'+server.address().port+mount,stop(){
        server.close();
        server.closeAllConnections();
    }};
}

async function probe(browser,engine,version,viewport,offline){
    const server = await serve(version);
    const context = await browser.newContext({viewport,hasTouch:viewport.width<500});
    try{
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror',error=>errors.push(error.message));
        page.on('response',response=>{if(response.status()>=400)errors.push(response.status()+' '+response.url());});
        const start = performance.now();
        await page.goto(server.url);
        await page.locator('.start-brand').getByText('TEST · '+versions[version],{exact:true}).waitFor();
        const startMs = Math.round(performance.now()-start);
        await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
        const manifest = await page.evaluate(async()=>await (await fetch(document.querySelector('link[rel=manifest]').href)).json());
        assert.equal(new URL(manifest.id,server.url).href,server.url+'test-'+version);
        assert.equal(new URL(manifest.start_url,server.url).href,server.url+'index.html');
        assert.equal(new URL(manifest.scope,server.url).href,server.url);
        assert.equal(manifest.display,'standalone');

        const action = id=>page.locator('[data-action="'+id+'"]').first().click();
        await action('career');
        await action('database:0');
        await page.locator('#manager').fill('PWA QA '+version);
        await action('countries');
        await action('country:0');
        const beforeCreate = performance.now();
        await action('create:0');
        await page.waitForSelector('[data-route=home] .club-hero');
        const createMs = Math.round(performance.now()-beforeCreate);
        const saved = await page.evaluate(async()=>{
            const {core} = await import('./kernel.js');
            await core.save();
            return {club:core.snapshot().name,caches:await caches.keys(),
                databases:indexedDB.databases?(await indexedDB.databases()).map(x=>x.name).sort():null};
        });
        if(saved.databases)assert.deepEqual(saved.databases,['fcm27-test-'+version,'fcm27-test-'+version+'-packages']);
        assert(saved.caches.some(key=>key.startsWith('fcm-test-'+version+':'+server.url)));
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));

        if(offline){
            server.stop();
            assert(await page.evaluate(()=>fetch('./missing-'+Date.now()).then(()=>false,()=>true)));
            await page.close();
            const cached = await context.newPage();
            cached.on('pageerror',error=>errors.push(error.message));
            const response = await cached.goto(server.url+'index.html');
            assert.equal(response.status(),200);
            await cached.locator('[data-action=continue]').click();
            await cached.waitForSelector('[data-route=home] .club-hero');
            assert.equal(await cached.evaluate(async()=>(await import('./kernel.js')).core.snapshot().name),saved.club);
        }
        assert.deepEqual(errors,[]);
        console.log(JSON.stringify({engine,version,width:viewport.width,startMs,createMs,offline}));
    }finally{
        server.stop();
        await context.close();
    }
}

async function main(){
    const engine = process.argv[2]||'chromium';
    const browser = engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
    try{
        for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
            for(const version of Object.keys(versions))await probe(browser,engine,version,viewport,version==='4100');
        }
    }finally{await browser.close();}
}

module.exports={serve};
if(require.main===module)main().catch(error=>{console.error(error);process.exitCode=1;});
