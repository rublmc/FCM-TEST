const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  const p=await browser.newPage({viewport:{width:320,height:568}});
  const action=id=>p.locator('[data-action="'+id+'"]').first().click({timeout:8000});
  const base=process.env.BASE||'http://127.0.0.1:3000/';
  await p.goto(base+'test-v3500/');await p.waitForSelector('[data-action=career]');
  await p.evaluate(async()=>{
    const {core:k}=await import('./kernel.js');
    for(const [key,value] of [['sound',false],['interviews',false],['matchPrep','co'],['weekPlan','co'],['preTalk',false]])await k.preference(key,value);
    const d=k.prepare(0);
    await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
    location.hash='home';
  });
  await p.waitForSelector('.club-hero');
  await p.evaluate(()=>{const b=document.querySelector('[data-action="match-go:normal"]');b.click();b.click();b.click()});
  await p.waitForSelector('[data-route=calendar]');
  const check=await p.evaluate(async()=>{const {core:k}=await import('./kernel.js');return k.slots().find(x=>x.id===k.current).preseasonWeek});
  assert.equal(check,2);
  for(let week=2;week<=5;week++){
    await p.waitForTimeout(425);await action('match-go:normal');
  }
  await p.waitForSelector('[data-route=live]');
  await action('match-control:auto-pause');
  await action('match-control:speed:4');
  await p.waitForTimeout(900);
  await action('match-control:toggle');
  const clock=p.locator('[data-live-score] .match-meta');
  const paused=await clock.innerText();
  assert.match(paused,/PAUSE/);
  assert(parseInt(paused,10)>0);
  await p.waitForTimeout(550);
  assert.equal(await clock.innerText(),paused);
  await action('match-control:speed:2');
  await p.waitForTimeout(700);
  assert(parseInt(await clock.innerText(),10)>parseInt(paused,10));
  assert.equal(await p.locator('#content .pitch').count(),0);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  fs.writeFileSync(__dirname+'/clock.json',JSON.stringify({speed4:paused,doubleTapPreseasonWeek:check,passed:true},null,2));
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
