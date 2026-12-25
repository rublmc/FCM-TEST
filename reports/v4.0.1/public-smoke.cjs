const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{for(const kind of ['chromium','webkit']){
 const proxy=process.env.HTTPS_PROXY?new URL(process.env.HTTPS_PROXY):null;const opts=kind==='chromium'?{executablePath:process.env.CHROMIUM,args:['--no-sandbox']}:{};
 if(proxy)opts.proxy={server:proxy.origin,...(proxy.username?{username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)}:{})};
 let b=await (kind==='chromium'?chromium:webkit).launch(opts);try{
 const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true});const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const url='https://rublmc.github.io/FCM-TEST/test-v4001/';
 const r=await p.goto(url,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(r.status(),200);await p.waitForSelector('[data-action=career]',{timeout:45000});
 assert.match(await p.locator('.start-brand').innerText(),/4\.0\.1/);
 const m=await p.evaluate(async()=>await (await fetch('manifest.webmanifest')).json());assert.equal(m.id,'./test-4001');
 const snapshot=await p.evaluate(async()=>{let {core}=await import('./kernel.js');let d=core.prepare(0);await d.create('Public QA 4001',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);await core.save();return core.snapshot().name});
 assert.ok(snapshot);assert.deepEqual(errors,[]);console.log(kind,b.version(),'public HTTP 200, start, 4001 manifest, career created',snapshot);
 }catch(e){console.log(kind,'PUBLIC NOT VERIFIED',e.message);process.exitCode=1}finally{await b.close()}
}})().catch(e=>{console.error(e);process.exit(1)});
