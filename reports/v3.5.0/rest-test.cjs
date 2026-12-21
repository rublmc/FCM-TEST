const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const engine=process.argv[2]||'chromium';
const fixture=`
export const officeFixture={
  offer(){
    GameState.intl.offers.push({nat:'DE',until:'2027-01-01'});
    return GameState.activeClubId;
  }
};`;
(async()=>{
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
    const source=fs.readFileSync(path.join(__dirname,'../../candidates/v3.5.0/kernel.js'),'utf8');
    await ctx.route('**/test-v3500/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:source+fixture}));
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto((process.env.BASE||'http://127.0.0.1:3000/')+'test-v3500/');
    await page.waitForSelector('[data-action=career]');
    const act=(action)=>page.locator(`[data-action="${action}"]`).click();
    const go=async route=>{await page.evaluate(r=>location.hash=r,route);await page.waitForSelector(`[data-route="${route}"] #content>*`);};
    await page.evaluate(async()=>{
      const {core,officeFixture}=await import('./kernel.js');
      const d=core.prepare(0);
      await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
      officeFixture.offer();
    });
    const read=()=>page.evaluate(async()=>{
      const {restOps}=await import('./kernel.js');
      const n=restOps.national('DE','ALL');
      return {team:n.user?.nat,selected:n.selected,limit:n.limit,tactic:n.tactic,club:restOps.office().club};
    });
    const prior=await read();
    await go('league');await act('tab:4');
    await act('club:intl-accept:DE');
    const chosen=await read();
    assert.equal(chosen.team,'DE');assert.equal(chosen.club,prior.club);
    const item=page.locator('[data-action^="match-national:pick:"]').filter({hasText:'Abwählen'}).first();
    assert.ok(await item.count());
    await item.click();
    assert.equal((await read()).selected,chosen.selected-1);
    await page.locator('[data-match-change=national-tactic]').selectOption('def');
    assert.equal((await read()).tactic,'def');
    await act('match-national:auto');
    assert.equal((await read()).selected,chosen.limit);
    assert.ok(await page.locator('.nat-flag').count());
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
    await page.screenshot({path:__dirname+'/screens/nationalkader-'+engine+'.png'});
    await go('office');await act('tab:3');
    await act('club:coach:');
    assert.equal(await page.locator('#dialog [data-setting=club-nego-coach-goal]').count(),1);
    await page.locator('#dialog header button').click();
    const expected=await read();
    await page.evaluate(async()=>{const {core}=await import('./kernel.js');await core.save();});
    await go('start');await page.reload();await act('continue');await page.waitForSelector('.club-hero');
    assert.deepEqual(await read(),expected);
    assert.deepEqual(errors,[]);
    console.log(engine,'kontrolliertes Angebot, Nationaltrainer, Kader, Taktik, Trainervertragsdialog und Wiederaufnahme');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
