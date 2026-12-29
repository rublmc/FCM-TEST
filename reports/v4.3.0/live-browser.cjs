const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const {chromium,webkit} = require('playwright');

const engine = process.argv[2] || 'chromium';
const base = process.env.BASE || 'http://127.0.0.1:4301/';
const source = (process.env.FCM_CANDIDATE_ROOT||'candidates/v4.3.0')+'/kernel.js';
const helper = `
export const qa = {
  start() {
    GameState.meta.phase='season';
    team.tactic('auto');
    const chosen=getClubPlayers().find(p=>p.id===GameState.tactics.lineup[1]);
    chosen.name='Alexander-Matthias Testspieler';
    chosen.pos2=['LV','DM'];
    startLiveSession({mode:'league'});
    stopLiveTickerTimer();
    liveMatchState.phase='FIRST_HALF';
    liveMatchState.minute=20;
    liveMatchState.isPaused=true;
    queueMatchUpdate();
  },
  state:()=>({
    slots:team.tactics().lineup, bench:team.tactics().bench,
    substitutions:liveMatchState.subsUsed, max:liveMatchState.maxSubs,
    positions:team.tactics().squad.map(p=>[p.id,p.pos,...p.positions]),
    standings:computeLeagueStandings(liveMatchState.confKey),
    ticker:liveMatchState.tickerLog.filter(row=>row.type==='sub').length,
    projection:currentLive('Live-Ticker')
  }),
  goal(home, away) {
    Object.assign(liveMatchState.userMatch,{homeGoals:home,awayGoals:away});
    queueMatchUpdate();
  },
  phase(value) {liveMatchState.phase=value;queueMatchUpdate();},
  limit() {liveMatchState.subsUsed=liveMatchState.maxSubs;queueMatchUpdate();}
};
`;

(async()=>{
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try {
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
    const kernel=await fs.readFile(source,'utf8');
    await context.route('**/kernel.js',r=>r.fulfill({contentType:'application/javascript',body:kernel+helper}));
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('dialog',dialog=>dialog.dismiss());
    await page.goto(base);
    await page.locator('[data-action=career]').waitFor();
    await page.evaluate(async()=>{
      const {core,qa}=await import('./kernel.js');
      await core.preference('sound',false);
      await core.preference('preTalk',false);
      const db=core.prepare(0);
      await db.create('Tickerprobe',['DE'],'DE',db.leagues('DE')[0].clubs[0].id);
      qa.start();
    });
    const read=()=>page.evaluate(async()=>{const {qa}=await import('./kernel.js');return qa.state();});
    const action=name=>page.locator('[data-action="'+name+'"]').first();
    await action('match-section:conference').waitFor();
    const before=await read();
    assert(before.projection.liveTable.length>1);
    for(const [h,a] of [[1,0],[1,1],[1,2]]){
      await page.evaluate(async([h,a])=>(await import('./kernel.js')).qa.goal(h,a),[h,a]);
      const state=await read();
      assert.deepEqual(state.standings,before.standings);
      const own=state.projection.liveTable.find(row=>row.own);
      const isHome=state.projection.match.homeName===own.name;
      assert.equal(own.points,h===a?1:(isHome?h>a:a>h)?3:0);
      assert.equal(own.played,1);
    }
    await action('match-section:conference').click();
    await page.waitForFunction(()=>document.querySelector('[data-action="match-section:conference"]').getAttribute('aria-expanded')==='false');
    assert.equal(await action('match-section:table').getAttribute('aria-expanded'),'true');
    await action('match-section:table').click();
    await page.waitForFunction(()=>document.querySelector('[data-action="match-section:table"]').getAttribute('aria-expanded')==='false');
    await page.evaluate(async()=>(await import('./kernel.js')).qa.goal(2,2));
    assert.equal(await action('match-section:table').getAttribute('aria-expanded'),'false');
    await page.evaluate(()=>location.hash='live/Aufstellungen');
    await action('match-pick:pitch:1').waitFor();
    assert.equal(await action('match-sub').count(),0);
    assert.match(await action('match-pick:pitch:1').textContent(),/DM/);
    await action('match-section:conference').click();
    await action('match-section:table').click();
    await page.locator('.live-section-content .data-table').first().waitFor();
    for(const width of [320,375,390,430,1280]){
      await page.setViewportSize({width,height:844});
      const overflowing=await page.evaluate(()=>[...document.querySelectorAll('.live-pitch,.live-reserves,.live-section-content .data-table')]
        .filter(node=>node.scrollWidth>node.clientWidth+1).map(node=>node.className));
      assert.deepEqual(overflowing,[],'Horizontale Überbreite bei '+width);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Überbreite bei '+width);
    }
    const original=await read();
    assert.equal(original.bench.length,10);
    const bench=original.bench.findIndex(Boolean);
    assert(bench>=0);
    await action('match-pick:pitch:1').click();
    await action('match-cancel-pick').click();
    assert.deepEqual((await read()).slots,original.slots);
    await action('match-pick:bench:'+bench).click();
    await action('match-pick:pitch:1').click();
    const made=await read();
    assert.equal(made.slots[1],original.bench[bench]);
    assert.equal(made.substitutions,original.substitutions+1);
    assert.equal(made.ticker,original.ticker+1);
    assert.equal(await action('match-pick:bench:'+bench).count(),0);
    await page.evaluate(async()=>(await import('./kernel.js')).qa.phase('HALFTIME'));
    const repeat=(await read()).bench.findIndex((id,i)=>id&&i!==bench);
    assert(repeat>=0);
    await action('match-pick:pitch:2').click();
    await action('match-pick:bench:'+repeat).evaluate(button=>{button.click();button.click();});
    assert.equal((await read()).substitutions,made.substitutions+1);
    await page.evaluate(async()=>(await import('./kernel.js')).qa.limit());
    const limit=await read();
    const available=limit.bench.findIndex(Boolean);
    assert(available>=0);
    await action('match-pick:pitch:3').click();
    assert(await action('match-pick:bench:'+available).isDisabled());
    assert.deepEqual((await read()).slots,limit.slots);
    await action('match-section:conference').click();
    await action('match-section:table').click();
    await page.waitForFunction(()=>[...document.querySelectorAll('.live-section h2 button')].every(b=>b.getAttribute('aria-expanded')==='false'));
    await page.goto(base);
    await page.locator('[data-action=career]').waitFor();
    const preferences=await page.evaluate(async()=>{
      const {core}=await import('./kernel.js');
      return [core.profile().liveConferenceOpen,core.profile().liveTableOpen];
    });
    assert.deepEqual(preferences,[false,false]);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine,table:true,officialTableStable:true,collapse:true,subs:2,widths:5}));
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
