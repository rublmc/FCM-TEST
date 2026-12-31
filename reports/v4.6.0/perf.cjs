const assert=require('node:assert/strict'),fs=require('fs/promises');
(async()=>{
 const b=await require(process.env.PW||'playwright').chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 await p.goto(process.env.BASE);await p.waitForSelector('[data-action=career]');
 const values=await p.evaluate(async()=>{
 const {core,clubOps}=await import('./kernel.js'),{clubPage}=await import('./club.js');
 const d=core.prepare(0);await d.create('Neutral',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 const metrics={};
 const el=document.createElement('main');document.body.appendChild(el);
 for(const tab of ['Übersicht','Immobilien','Kontoauszüge']){
 const times=[];
 for(let i=0;i<11;i++){const start=performance.now();el.innerHTML=clubPage('wealth',tab);void el.offsetHeight;times.push(performance.now()-start)}
 metrics[tab]=times.slice(1).sort((a,b)=>a-b)[5];
 }
 el.remove();return metrics});
 console.log('DOM ms',values);
 }finally{await b.close()}
})().catch(err=>{console.error(err.message);process.exitCode=1});
