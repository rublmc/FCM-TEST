const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const {chromium, webkit} = require('playwright');

const engine = process.argv[2] || 'chromium';
const base = process.env.BASE || 'http://127.0.0.1:4301/';
const helper = `
export const qa = {
  async prepare(kind) {
    let seed=4300; Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    for(const [key,value] of [
      ['sound',false],['preTalk',false],['interviews',false],['weekPlan','co'],['matchPrep','co']
    ]) await core.preference(key,value);
    const draft=core.prepare(0);
    const league=draft.leagues('DE')[0];
    const club=kind==='europe'?league.clubs.slice().sort((a,b)=>parseFloat(b.rating)-parseFloat(a.rating))[0]:league.clubs[0];
    await draft.create('Wettbewerbsprobe',['DE','EN'],'DE',club.id);
    GameState.meta.phase='season';
    if(kind==='europe'||kind==='pokalko'){
      const round = Object.values(GameState.cups.comps).filter(c=>kind==='europe'?c.type==='euro':c.type==='national')
        .flatMap(c=>c.rounds.filter(r=>r.drawn&&!r.played&&roundInvolvesUser(r))).find(r=>kind!=='europe'||r.stage==='league');
      if(!round) throw Error('Keine gezogene Runde für '+kind);
      GameState.meta.matchday=round.slot;
      if(kind==='europe'){
        // Isolate the fixture in the test calendar by completing earlier cup rounds.
        for(const comp of Object.values(GameState.cups.comps))for(const earlier of comp.rounds)
          if(earlier!==round&&earlier.slot<=round.slot)earlier.played=true;
      }
    }
    if(kind==='friendly'){
      ensurePreseasonInitialized(false);
      GameState.meta.phase='preseason';
      const w=GameState.preseason.weeks[0];
      const other=league.clubs.find(c=>c.id!==club.id);
      w.booking={category:'friendly',id:'qa-friendly',oppId:other.id,venue:'home',dow:3,title:'Testspielprobe'};
    }
    if(['qualifier','nat-friendly','tournament'].includes(kind)){
      const world=GameState.intl;
      world.user={nat:'DE',untilYear:2030};
      world.userSquad=autoNatSquad('DE',23);
      if(kind==='tournament'){
        world.quali=drawQualification('EM',2028);
        for(const group of world.quali.groups)for(const match of group.m){
          match[2]=match[0]==='DE'?2:0;match[3]=match[1]==='DE'?2:0;
        }
        natCheckQualiComplete(false);
        if(!natLiveStartTour())throw Error('Keine Turnierpaarung');
      }else{
        const qualifier=kind==='qualifier';
        world.quali=drawQualification('EM',2028);
        const group=world.quali.groups.find(g=>g.t.includes('DE'));
        const pairing=group.m.find(m=>m[0]==='DE'||m[1]==='DE');
        const [h,a,,,slot]=pairing;
        world.liveQueue=[{id:'qa-window',wi:Math.floor(slot/2),k:slot%2,h,a,d:'2027-03-26',
          c:qualifier?'Q':'F',comp:qualifier?'EM-Qualifikation':'Testspiel'}];
        if(!natLiveOpenNext())throw Error('Kein Länderspiel');
      }
    }
    team.tactic('auto');
  },
  async start() {await matchOps.advance();},
  pause() {stopLiveTickerTimer();},
  snap() {
    const st=liveMatchState;
    if(!st) return null;
    const raw=st.leaguesMatches[st.confKey];
    return {mode:st.mode,key:st.confKey,phase:st.phase,opponents:raw.filter(x=>x!==st.userMatch),
      projection:currentLive('Live-Ticker'),official:JSON.stringify(st.mode==='intl'?GameState.intl:
        st.mode==='cup'?GameState.cups:GameState.schedule)};
  }
};
`;

(async()=>{
  const browser = await (engine==='webkit'?webkit.launch():chromium.launch({executablePath:'/usr/bin/chromium'}));
  try{
    const kernel = await fs.readFile('candidates/v4.3.0/kernel.js','utf8');
    const all=[['league','league',true],['pokalko','cup',false],['europe','cup',true],['friendly','friendly',false],
      ['qualifier','intl',true],['nat-friendly','intl',false],['tournament','intl',true]];
    for (const [kind,mode,hasTable] of all.filter(([kind])=>!process.argv[3]||kind===process.argv[3])){
      const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
      try {
        await context.route('**/kernel.js', route=>route.fulfill({contentType:'application/javascript',body:kernel+helper}));
        const page=await context.newPage();
        const errors=[];
        page.on('pageerror',error=>errors.push(error.message));
        page.on('dialog',dialog=>dialog.dismiss());
        await page.goto(base);
        await page.locator('[data-action=career]').waitFor();
        await page.evaluate(async kind=>(await import('./kernel.js')).qa.prepare(kind),kind);
        await page.evaluate(async ()=>(await import('./kernel.js')).qa.start());
        const panel=page.locator('[data-action="match-section:conference"]').first();
        await panel.waitFor({timeout:8000});
        await page.evaluate(async ()=>(await import('./kernel.js')).qa.pause());
        const snap=()=>page.evaluate(async ()=>(await import('./kernel.js')).qa.snap());
        const before=await snap(), t=page.locator('[data-action="match-section:table"]').first();
        assert.equal(before.mode,mode,kind);
        assert.equal(await t.count(),Number(hasTable),kind);
        assert.equal(before.projection.conference.length,before.opponents.length,kind);
        assert(before.opponents.every(match=>match.leagueId===before.key),kind);
        async function toggle(button,expanded) {
          await button.click();
          await page.waitForFunction(({action,expanded})=>
            document.querySelector('[data-action="'+action+'"]')?.getAttribute('aria-expanded')===String(expanded),
            {action:await button.getAttribute('data-action'),expanded});
        }
        await toggle(panel,false);
        await toggle(panel,true);
        if(hasTable){
          await toggle(t,false);
          await toggle(t,true);
        }
        const after=await snap();
        assert.equal(after.official,before.official,kind);
        await page.setViewportSize({width:1280,height:800});
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),kind);
        assert.deepEqual(errors,[],kind);
        console.log(JSON.stringify({engine,kind,mode,table:hasTable,conference:before.opponents.length}));
      } finally {await context.close();}
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
