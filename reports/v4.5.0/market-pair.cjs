const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const e=process.argv[2],b=await require('playwright')[e].launch(e==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const ctx=await b.newContext({serviceWorkers:'block'}),pages=[];
 for(const v of ['4.4.0','4.5.0']){
 const p=await ctx.newPage();pages.push(p);
 let s=fs.readFileSync('candidates/v'+v+'/kernel.js','utf8');
 s=s.replace('    const page=Math.max(0,Math.min(Math.floor((list.length-1)/40)', '    if(window.collectIds)window.ids=list.map(p=>p.id);\n    const page=Math.max(0,Math.min(Math.floor((list.length-1)/40)');
 await p.route('**/kernel.js',r=>r.fulfill({contentType:'application/javascript',body:s}));
 await p.addInitScript(()=>{let s=4501;Math.random=()=> (s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296});
 await p.goto(v==='4.4.0'?'http://127.0.0.1:4582/':'http://127.0.0.1:4581/');await p.waitForSelector('[data-action=career]');
 await p.evaluate(async()=>{const {core,clubOps}=await import('./kernel.js'),d=core.prepare(0);await d.create('QA',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);window.search=opt=>clubOps.market({mode:'Spielersuche',scope:'all',...opt})});
 }
 for(const opt of [{sort:'rating'},{sort:'age'},{sort:'fee'},{sort:'name',query:'an'},{sort:'rating',maxFee:2},{sort:'name',maxFee:3,query:'er'}]){
 const ids=[];for(const p of pages)ids.push(await p.evaluate(opt=>{window.collectIds=true;search(opt);window.collectIds=false;return window.ids},opt));
 assert(ids[0]?.length>0);assert.deepEqual(ids[1],ids[0]);
 const times=[[],[]];for(let i=0;i<10;i++)for(let j of i%2?[1,0]:[0,1]){
 const ms=await pages[j].evaluate(o=>{const t=performance.now();search(o);return performance.now()-t},opt);if(i)times[j].push(ms)}
 console.log(JSON.stringify({opt,total:ids[0].length,median:times.map(x=>+x.sort((a,b)=>a-b)[4].toFixed(2))}))
 }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
