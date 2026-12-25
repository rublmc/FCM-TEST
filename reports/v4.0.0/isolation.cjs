const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const types={js:'application/javascript',css:'text/css',html:'text/html',webmanifest:'application/manifest+json',png:'image/png',woff:'font/woff',webp:'image/webp'};
let update=false;
const server=http.createServer((req,res)=>{
 const [,scope,filename]=/^\/(test-v(?:3603|4000))\/(.*)$/.exec(new URL(req.url,'http://localhost').pathname)||[];
 if(!scope){res.writeHead(404);res.end();return}
 const candidate=scope==='test-v4000'&&!update&&process.env.PREVIOUS_4000||
     path.resolve(__dirname,scope==='test-v4000'?'../../candidates/v4.0.0':'../../candidates/v3.6.3');
 const file=path.resolve(candidate,filename||'index.html');
 if(!fs.existsSync(file)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':types[file.split('.').pop()]||'text/plain','Cache-Control':'no-store'});
 // Simulate an earlier worker build with the same application assets.
 if(scope==='test-v4000'&&!update&&filename==='sw.js')res.end(fs.readFileSync(file,'utf8').replace("const version=prefix+'","const version=prefix+'previous-"));
 else res.end(fs.readFileSync(file));
});
(async()=>{
 const browser=await require('playwright').chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const root='http://127.0.0.1:'+server.address().port+'/';
  const context=await browser.newContext(),legacy=await context.newPage(),test=await context.newPage();
  const start=async(page,v)=>{
   await page.goto(root+'test-v'+v+'/');
   await page.waitForFunction(()=>navigator.serviceWorker.controller);
   const id=await page.evaluate(async v=>{
    const {core}=await import('./kernel.js');
    if(core.slots().length)throw Error('Cross-read');
    const d=core.prepare(0);
    await d.create('Manager '+v,['DE'],'DE',d.leagues('DE')[0].clubs[v%2].id);
    await core.save();return core.current
   },v);
   assert.ok(id);
  };
  await start(legacy,3603);await start(test,4000);
  const bytes=fs.readFileSync(process.env.GRAPHICS_FIXTURE||'/tmp/fcm362-graphics.zip');
  await test.evaluate(async bytes=>{
    const {core}=await import('./kernel.js');
    await core.install(new File([new Uint8Array(bytes)],'graphics.zip'),'graphics');
    if(!core.snapshot().crest?.startsWith('blob:'))throw Error('Missing installed crest');
  },Array.from(bytes));
  const check=async(page,v)=>{
   const actual=await page.evaluate(async()=>{
    const {core}=await import('./kernel.js');
    return [core.snapshot().manager,(await navigator.serviceWorker.ready).scope,core.slots().length]
   });
   assert.deepEqual(actual,['Manager '+v,root+'test-v'+v+'/',1]);
  };
  await check(legacy,3603);await check(test,4000);
  const keys=()=>legacy.evaluate(()=>caches.keys());
  const first=await keys();assert.equal(first.length,2);
  assert.ok(first.some(k=>k.includes('previous-')));
  update=true;
  await test.evaluate(async()=>{await (await navigator.serviceWorker.ready).update()});
  for(let i=0;i<200;i++){
    if(await test.evaluate(async()=>!!(await navigator.serviceWorker.ready).waiting))break;
    await test.waitForTimeout(100);
  }
  assert.ok(await test.evaluate(async()=>!!(await navigator.serviceWorker.ready).waiting));
  await test.close();
  for(let i=0;i<200&&(await keys()).some(k=>k.includes('previous-'));i++)await legacy.waitForTimeout(100);
  const last=await keys();console.log({first,last});
  assert.ok(last.includes(first.find(k=>k.startsWith('fcm-test-3603:'))));
  assert.equal(last.length,2);
  const db=await legacy.evaluate(async()=>(await indexedDB.databases()).map(x=>x.name).sort());
  assert.deepEqual(db,['fcm27-test-3603','fcm27-test-3603-packages','fcm27-test-4000','fcm27-test-4000-packages']);
  await context.setOffline(true);
  for(const v of [3603,4000]){
   const page=await context.newPage();
   await page.goto(root+'test-v'+v+'/index.html');await page.click('[data-action=continue]');
   await page.waitForSelector('.club-hero');await check(page,v);
   if(v===4000)assert.ok(await page.locator('.clubbar img[data-crest-image]').evaluate(img=>img.complete&&img.naturalWidth>0));
  }
  console.log('Isolated slots, offline reopening and worker update OK',db,last);
 }finally{server.close();await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
