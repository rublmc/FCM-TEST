const assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const b=await require(process.env.PW||'playwright').chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
 const p=await b.newPage({serviceWorkers:'block',acceptDownloads:true});
 await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.6.0/kernel.js','utf8')+
 '\nObject.assign(window,{core,c:clubOps,g:()=>GameState});'}));
 await p.goto(process.env.BASE);await p.waitForSelector('[data-action=career]');
 const download=p.waitForEvent('download',{timeout:90000});
 const before=await p.evaluate(async()=>{
 const d=core.prepare(0);await d.create('Neutral',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 const w=g().career.wallet;w.cash=300000;
 const deal=(op,id,amount)=>{const a=c.wealth();c.privateDeal({op,id,amount,slot:core.current,seq:a.seq,clubId:a.clubId,budget:a.budget})};
 for(const group of [0,1,2]){
 const a=c.wealth(true).offers.find(a=>a.group===group);
 deal('buy',a.id,a.price)}
 deal('support',null,50000);
 await core.save();window.showSaveFilePicker=undefined;
 await core.export(core.current,()=>true);return JSON.stringify(w)
 });
 const data=fs.readFileSync(await(await download).path(),'utf8');
 const after=await p.evaluate(async raw=>{
 const id=await core.import(new File([raw],'Neutral.json'));if(!id||id===core.current)throw Error('Keine Kopie');
 await core.open(id);return JSON.stringify(g().career.wallet)},data);
 assert.equal(after,before);assert.equal(JSON.parse(after).support,50000);
 console.log('JSON: 3 assets, 50000 support and journal matched');
 }finally{await b.close()}
})().catch(err=>{console.error(err.message);process.exitCode=1});
