const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{webkit,chromium}=require('playwright'),assert=require('node:assert/strict');
const root=path.resolve(process.env.CANDIDATE||'candidates/v3.6.2');
const types={js:'application/javascript',css:'text/css',html:'text/html',webmanifest:'application/manifest+json',png:'image/png',woff:'font/woff',webp:'image/webp'};
(async()=>{
  for(const name of (process.argv[2] ? [process.argv[2]] : ['webkit','chromium'])){
    const server=http.createServer((req,res)=>{
      const url=new URL(req.url,'http://localhost'),file=path.resolve(root,url.pathname.slice(1)||'index.html');
      if(!file.startsWith(root+'/')||!fs.existsSync(file)){res.writeHead(404);res.end();return}
      res.writeHead(200,{'Content-Type':types[file.split('.').pop()]||'text/plain','Cache-Control':'no-store'});
      res.end(fs.readFileSync(file));
    });
    await new Promise(r=>server.listen(0,'127.0.0.1',r));
    const b=name==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
    try{
      const ctx=await b.newContext(),p=await ctx.newPage();
      const url='http://127.0.0.1:'+server.address().port+'/';
      await p.goto(url);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
      const club=await p.evaluate(async()=>{
        const {core:k}=await import('./kernel.js');
        const d=k.prepare(0);
        return (await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id)).name;
      });
      await p.close();server.close();server.closeAllConnections();
      const cold=await ctx.newPage();await cold.goto(url);await cold.click('[data-action=continue]',{timeout:8000});
      await cold.waitForSelector('.club-hero');assert((await cold.innerText('.clubbar')).includes(club));
      console.log(name, 'OK',club);
    }finally{server.close();await b.close()}
  }
})();
