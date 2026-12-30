const assert=require('node:assert/strict');
(async()=>{
for(const engine of ['chromium','webkit']){
 const b=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const p=await b.newPage({serviceWorkers:'block',viewport:{width:320,height:680}});p.setDefaultTimeout(30000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.env.BASE);await p.waitForSelector('[data-action=career]');
 await p.evaluate(async()=>{const {core}=await import('./kernel.js');const d=core.prepare(0);await d.create('Neutral',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);location.hash='home'});
 const click=k=>p.click('[data-action="'+k+'"]');
 await click('shortcuts');await p.locator('[data-shortcut]').first().selectOption('office');await click('save-shortcuts');
 await p.waitForSelector('.shortcuts a[href="#office"]');await p.waitForTimeout(150);
 const go=async r=>{await p.evaluate(r=>location.hash=r,r);await p.waitForSelector('#app[data-route="'+r+'"]')};
 await go('squad');await click('tab:1');await p.waitForSelector('[data-action="tab:1"][aria-pressed=true]');
 await p.evaluate(()=>scrollTo(0,350));await go('market');await click('back');
 await p.waitForSelector('[data-action="tab:1"][aria-pressed=true]');
 assert.equal(await p.evaluate(()=>scrollY),350);await p.goBack();await p.waitForSelector('[data-action="tab:0"][aria-pressed=true]');
 await go('market');await p.locator('[data-club-query]').fill('a');await p.waitForTimeout(500);
 await p.locator('[data-market-filter] summary').click();await p.selectOption('[data-setting=club-filter-sort]','name');
 await go('finance');await click('back');await p.waitForSelector('[data-club-query]');
 assert.equal(await p.inputValue('[data-club-query]'),'a');assert.equal(await p.inputValue('[data-setting=club-filter-sort]'),'name');assert(await p.locator('[data-market-filter]').evaluate(d=>d.open));
 await click('menu');await p.goBack();await p.waitForSelector('dialog',{state:'hidden'});
 for(const key of ['office','finance','training','academy','tactics','league','statistics','calendar','stadium','sponsor','settings','prep','club','home']){
 await go(key);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),key);
 }
 await p.reload();await p.waitForSelector('[data-route=home]');
 assert.equal(await p.evaluate(async()=> (await import('./kernel.js')).core.profile().shortcuts[0]),'office');
 assert.deepEqual(errors,[]);console.log(engine,'ok');
 }finally{await b.close()}
}
})().catch(err=>{console.error(err);process.exitCode=1});
