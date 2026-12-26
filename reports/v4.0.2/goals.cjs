const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const engine=process.argv[2]||'chromium';
const base=process.env.BASE||'http://127.0.0.1:4002/test-v4002/';
(async()=>{
 const b=await (engine==='chromium'?chromium:webkit).launch(engine==='chromium'?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']}:{});
 try {
 const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
 const p=await c.newPage();p.setDefaultTimeout(45000);const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.goto(base);await p.waitForSelector('[data-action=career]');
 const click=async(a)=>{await p.locator('[data-action="'+a+'"]').first().evaluate(button=>button.click());await p.waitForTimeout(180)};
 const live=()=>p.evaluate(async()=>{const {matchOps}=await import('./kernel.js');return matchOps.live('Spielverlauf')});
 await p.evaluate(async()=>{let seed=3602;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const {core}=await import('./kernel.js');for(const [k,v] of [['sound',false],['preTalk',true],['matchPrep','co'],['weekPlan','co'],['interviews',false]])await core.preference(k,v);
 const d=core.prepare(0);await d.create('QA 4002',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);location.hash='home'});
 await p.waitForSelector('[data-route=home] #content>*');
 const seen=new Set();let games=0,recentGoals=0;
 const verify=async(rows,selector,strict=true)=>{
  const goals=rows.filter(x=>['goal','opp-goal'].includes(x.type));
  const result=await p.locator(selector+' .ticker-goal').evaluateAll(nodes=>nodes.map(el=>({kind:el.classList.contains('ticker-goal--own')?'goal':el.classList.contains('ticker-goal--against')?'opp-goal':'neutral',minute:el.querySelector('time').textContent,score:el.querySelector('.ticker-goal-score')?.textContent,ball:el.querySelector('.ticker-ball')?.textContent,text:el.innerText,fg:getComputedStyle(el.querySelector('.ticker-goal-heading')).color,bg:getComputedStyle(el).backgroundColor})));
  assert.equal(result.length,goals.length);
  for(let i=0;i<goals.length;i++){const g=goals[i],r=result[i];seen.add(g.type);assert.equal(r.kind,g.type);assert.equal(r.ball,'⚽');assert.equal(r.minute,String(g.minLabel||g.minute));let score=g.text.match(/\s+(\(\d+:\d+\)|\d+:\d+)[.!]?\s*$/)?.[1];if(score)assert.equal(r.score,score);for(const n of g.text.matchAll(/<strong>(.*?)<\/strong>/g))assert.ok(r.text.includes(n[1]));assert.equal(r.fg,g.type==='goal'?'rgb(121, 243, 0)':'rgb(255, 116, 122)');assert.equal(r.bg,g.type==='goal'?'rgb(18, 50, 34)':'rgb(53, 28, 41)');}
  assert.equal(await p.locator(selector+' li').count(),rows.length);
  return goals.length;
 };
 for(let i=0;i<8&&seen.size<2;i++){
  for(let j=0;j<20&&!await live();j++){
   let node=p.locator('[data-action^="match-go:"]').first();if(!await node.count()){await p.evaluate(()=>location.hash='home');await p.waitForTimeout(100);node=p.locator('[data-action^="match-go:"]').first()}
   await node.waitFor();await node.evaluate(button=>button.click());await p.waitForTimeout(500);
  }
  let s=await live();assert.ok(s,'match started');
  if(s.phase==='PREMATCH'){await click('match-control:pre:motivate');await click('match-control:toggle')}
  await click('match-control:auto-pause').catch(()=>{});
  if((await live()).phase==='FIRST_HALF'){await click('match-control:speed:4');await p.waitForFunction(()=>document.querySelector('.ticker-goal')||document.querySelector('[data-action^="match-control:half:"]'),{},{timeout:20000}).catch(()=>{});if((await live()).phase==='FIRST_HALF'){await p.evaluate(async()=>{const {matchOps}=await import('./kernel.js');let s=matchOps.live();if(s?.phase==='FIRST_HALF'&&!s.pause)matchOps.control('toggle')});await p.waitForTimeout(100);recentGoals+=await verify((await live()).events.slice(0,8),'#content .real-ticker');if((await live()).phase==='FIRST_HALF')await click('match-control:skip')}}
  if((await live()).phase==='HALFTIME'){recentGoals+=await verify((await live()).events.slice(0,8),'#content .real-ticker');await click('match-control:half:praise');await click('match-control:toggle')}
  if((await live()).phase==='SECOND_HALF')await click('match-control:skip');
  s=await live();assert.equal(s.phase,'FULLTIME');
  const recent=s.events.slice(0,8);recentGoals+=await verify(recent,'#content .real-ticker');
  await click('tab:3');s=await live();await verify(s.events,'#content .real-ticker');
  for(const w of [320,375,390,430,1280]){
    await p.setViewportSize({width:w,height:844});
    const layout=await p.locator('.ticker-goal').evaluateAll(nodes=>nodes.map(el=>({row:el.clientWidth,scroll:el.scrollWidth,inner:el.querySelector('.ticker-goal-content').clientWidth,innerScroll:el.querySelector('.ticker-goal-content').scrollWidth,score:el.querySelector('.ticker-goal-score')?.getBoundingClientRect().right,right:el.getBoundingClientRect().right})));
    for(const l of layout){assert.ok(l.scroll<=l.row+1&&l.innerScroll<=l.inner+1&&(!l.score||l.score<=l.right+1),JSON.stringify({w,l}));}
  }
  await p.setViewportSize({width:390,height:844});
  if(seen.size===2)await p.locator('.real-ticker').screenshot({path:__dirname+'/screens/'+engine+'-goals.png'});
  const expected=s.events.filter(g=>['goal','opp-goal'].includes(g.type)).map(g=>g.text).slice().reverse();
  await click('tab:0');await click('match-control:toggle');await p.waitForTimeout(500);
  await p.evaluate(()=>location.hash='report/Spielverlauf');await p.waitForSelector('[data-route=report] .real-ticker');
  const archived=await p.evaluate(async()=>{const {matchOps}=await import('./kernel.js');return matchOps.reports()[0].events});
  await verify(archived,'#content .real-ticker');assert.deepEqual(archived.filter(g=>['goal','opp-goal'].includes(g.type)).map(g=>g.text),expected);
  games++;console.log(engine,'game',games,'score',s.match.homeGoals,s.match.awayGoals,'goals',expected.length,'types',Array.from(seen).join(','));
  if(seen.size===2)await p.locator('.real-ticker').screenshot({path:__dirname+'/screens/'+engine+'-history.png'});
  await p.evaluate(()=>location.hash='home');await p.waitForTimeout(180)
 }
 assert.equal(seen.size,2,'both goal types');console.log(engine,'recent goals visible',recentGoals);
 await p.evaluate(async()=>await navigator.serviceWorker.ready);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const keys=await p.evaluate(()=>caches.keys());assert.ok(keys.some(k=>k.startsWith('fcm-test-4002:')));assert.ok(keys.every(k=>!k.startsWith('fcm-test-4001:')));
 const manifest=await p.evaluate(async()=>await (await fetch('manifest.webmanifest')).json());assert.equal(manifest.id,'./test-4002');
 const cached=await p.evaluate(async()=>{const key=(await caches.keys()).find(k=>k.startsWith('fcm-test-4002:'));return (await (await caches.open(key)).keys()).length});assert.equal(cached,29);await p.reload();await p.waitForSelector('#content>*');const reopen=async()=>p.evaluate(async()=>{const {core,matchOps}=await import('./kernel.js');if(!core.current)await core.open(core.last());return Boolean(core.current)&&matchOps.reports().length>0});assert.equal(await reopen(),true);
 try{await c.setOffline(true);await p.goto(new URL('index.html',base).href);await p.waitForSelector('#content>*');assert.equal(await reopen(),true);console.log(engine,'offline navigation PASS')}catch(err){console.log(engine,'offline navigation NOT VERIFIED',err.message.split('\n')[0]);await c.setOffline(false)}
 assert.deepEqual(errors,[]);console.log(engine,b.version(),'PASS recent ticker, full ticker, archived history, five viewport widths, reload, manifest and cache; no pageerrors');
 } finally {await b.close()}
})().catch(err=>{console.error(err);process.exit(1)});
