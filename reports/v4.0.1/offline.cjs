const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const engine=process.argv[2],root=path.resolve('site/test-v4001');let requests=0,offline=false;
 const server=http.createServer((req,res)=>{requests++;if(offline){res.statusCode=503;return res.end('Offline test');}let url=new URL(req.url,'http://127.0.0.1');let name=url.pathname.replace(/^\/test-v4001\//,'')||'index.html';let file=path.join(root,name);if(!fs.existsSync(file)){res.statusCode=404;return res.end()};const ext=path.extname(file);res.setHeader('content-type',({' .js':'application/javascript','.js':'application/javascript','.html':'text/html','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.woff':'font/woff'})[ext]||'text/plain');res.end(fs.readFileSync(file))});
 await new Promise(r=>server.listen(8767,'127.0.0.1',r));
 const b=await (engine==='webkit'?webkit:chromium).launch(engine==='webkit'?{}:{executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
 const p=await b.newPage();await p.goto('http://127.0.0.1:8767/test-v4001/index.html');await p.waitForSelector('[data-action=career]');
 await p.evaluate(async()=>{const {core}=await import('./kernel.js');let d=core.prepare(0);await d.create('Offline QA',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);await core.save();});
 await p.evaluate(async()=>await navigator.serviceWorker.ready);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);const before=requests;offline=true;
 await p.reload();await p.waitForSelector('[data-action=career]');let saved=await p.evaluate(async()=>{const {core}=await import('./kernel.js');await core.open(core.last());return core.snapshot().name});
 assert.ok(saved);console.log(engine,b.version(),'OFFLINE PASS — network returns 503, reopened',saved,'network requests after outage',requests-before);
 }finally{await b.close();server.close()}
})().catch(err=>{console.error(err);process.exit(1)});
