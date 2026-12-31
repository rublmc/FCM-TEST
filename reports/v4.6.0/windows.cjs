const assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const b=await require(process.env.PW||'playwright').chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
 const ctx=await b.newContext({serviceWorkers:'block'});
 await ctx.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.6.0/kernel.js','utf8')+
 '\nObject.assign(window,{core,c:clubOps,g:()=>GameState});'}));
 const open=async()=>{const p=await ctx.newPage();p.on('dialog',d=>d.accept());await p.goto(process.env.BASE);await p.waitForSelector('[data-action=career]');return p};
 const a=await open();
 const [slot,budget]=await a.evaluate(async()=>{
 const d=core.prepare(0);await d.create('Neutral',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 g().career.wallet.cash=800000;await core.save();return [core.current,c.wealth().budget]});
 const other=await open();await other.evaluate(id=>core.open(id).then(()=>true),slot);
 const pay=p=>p.evaluate(async()=>{
 const w=c.wealth();c.privateDeal({op:'support',amount:500000,slot:w.slot,seq:w.seq,clubId:w.clubId,budget:w.budget});await core.save()});
 await pay(other);await assert.rejects(pay(a),/anderen Fenster/);
 const reopened=await open();
 const result=await reopened.evaluate(async id=>{await core.open(id);const w=c.wealth();return [w.cash,w.budget,w.clubSupport,w.journal.length,g().finance.incomeItems.managerAid]},slot);
 assert.deepEqual(result,[300000,budget+500000,500000,1,500000]);
 console.log('Concurrent aid: stale write rejected. One journal debit and one club credit.');
 }finally{await b.close()}
})().catch(err=>{console.error(err.message);process.exitCode=1});
