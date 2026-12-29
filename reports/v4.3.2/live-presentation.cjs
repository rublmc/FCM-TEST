const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const {chromium,webkit} = require('playwright');

const engine = process.argv[2] || 'chromium';
const base = process.env.BASE || 'http://127.0.0.1:4301/';
const database=process.env.FCM_DATABASE;
const graphics=process.env.FCM_GRAPHICS;
const originalSave=process.env.FCM_PRIVATE_SAVE;
const source=(process.env.FCM_CANDIDATE_ROOT||'candidates/v4.3.2')+'/kernel.js';
const helper = `
export const qa = {
  prepare(useRealPlayers) {
    GameState.meta.phase='season';
    team.tactic('auto');
    const squad=getClubPlayers();
    const slots=[...GameState.tactics.lineup,...GameState.tactics.bench];
    if(useRealPlayers){
      const available=slots.map(id=>squad.find(p=>p.id===id)).filter(p=>p&&!isPlayerUnavailable(p));
      const multiple=available.find(p=>getPlayerPositions(p).length>=3);
      const derived=available.find(p=>p!==multiple&&!p.pos2&&getPlayerPositions(p).length>1);
      const reserve=derived||available.find(p=>p!==multiple&&getPlayerPositions(p).length>=3);
      if(!multiple||!reserve)throw Error('Keine geeigneten Originalspieler für die Positionsprüfung');
      for(const [p,slot] of [[multiple,1],[reserve,11]]){
        const found=slots.indexOf(p.id);
        [slots[slot],slots[found]]=[slots[found],slots[slot]];
      }
      GameState.tactics.lineup=slots.slice(0,11);
      GameState.tactics.bench=slots.slice(11);
    }else{
      const pitch=squad.find(p=>p.id===slots[1]);
      const reserveIndex=slots.findIndex((id,i)=>i>=11&&squad.some(p=>p.id===id&&p.pos!=='TW'));
      if(reserveIndex<0)throw Error('Kein Feldspieler auf der Testbank');
      [slots[11],slots[reserveIndex]]=[slots[reserveIndex],slots[11]];
      GameState.tactics.bench=slots.slice(11);
      const reserve=squad.find(p=>p.id===slots[11]);
      pitch.name='Alexander-Matthias Testspieler';
      for(const p of [pitch,reserve]) p.pos2=['LV','DM','LM'].filter(pos=>pos!==p.pos).slice(0,2);
    }
  },
  start() {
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
  conferenceGoal() {
    const m=liveConferenceMatches(liveMatchState)[0];
    m.instant=true;
    m.events=[{type:'goal',side:'away',minute:1},{type:'goal',side:'away',minute:2},{type:'goal',side:'home',minute:3}];
    queueMatchUpdate();
  },
  step() {
    const st=liveMatchState;
    const before=st.minute;
    st.isPaused=false;
    withClubIndex(()=>tickLiveMatchday());
    st.isPaused=true;
    stopLiveTickerTimer();
    queueMatchUpdate();
    return liveMatchState===st&&st.minute>before;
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
    for(const [type,file] of [['database',database],['graphics',graphics],['save',originalSave]]){
      if(!file)continue;
      await page.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input id="qa-package" type="file" hidden>'));
      await page.locator('#qa-package').setInputFiles(file);
      await page.evaluate(async type=>{
        const input=document.querySelector('#qa-package');
        const {core}=await import('./kernel.js');
        if(type==='save'){const id=await core.import(input.files[0]);if(!id)throw Error('Spielstandimport fehlgeschlagen');await core.open(id);}
        else await core.install(input.files[0],type);
        input.remove();
      },type);
    }
    await page.evaluate(async ({withDatabase,withSave})=>{
      const {core,qa}=await import('./kernel.js');
      await core.preference('sound',false);
      await core.preference('preTalk',false);
      if(!withSave){
        const db=core.prepare(withDatabase?1:0);
        const club=db.leagues('DE')[0].clubs.find(c=>c.id==='fcb')||db.leagues('DE')[0].clubs[0];
        await db.create('Tickerprobe',['DE'],'DE',club.id);
      }
      qa.prepare(withDatabase||withSave);
      location.hash='tactics/Aufstellung';
    },{withDatabase:Boolean(database),withSave:Boolean(originalSave)});
    const read=()=>page.evaluate(async()=>{const {qa}=await import('./kernel.js');return qa.state();});
    const action=name=>page.locator('[data-action="'+name+'"]').first();
    const readName=locator=>locator.textContent().then(s=>s.trim());
    const readPositions=locator=>locator.locator('.player-positions').textContent().then(s=>s.split('/').map(x=>x.trim()));
    const normalPitch=action('pick-slot:pitch:1'), normalBench=action('pick-slot:bench:0');
    const pitchName=await readName(normalPitch.locator('.shirt-name'));
    const pitchPositions=(await readName(normalPitch.locator('.slot-strength + small'))).split('/');
    const benchName=await readName(normalBench.locator(':scope > span:not(.player-positions)').first());
    const benchPositions=await readPositions(normalBench);
    await page.evaluate(async()=>(await import('./kernel.js')).qa.start());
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
    assert.equal(await readName(action('match-pick:pitch:1').locator('.shirt-name')),pitchName);
    assert.deepEqual(await readPositions(action('match-pick:pitch:1')),pitchPositions);
    const liveBench=action('match-pick:bench:0');
    assert.equal(await readName(liveBench.locator('.reserve-name > span').first()),benchName);
    assert.deepEqual(await readPositions(liveBench),benchPositions);
    assert(benchPositions.length>1);
    const rendered=async()=>page.evaluate(async()=>{
      const {team}=await import('./kernel.js');
      const t=team.tactics();
      const p=t.squad.find(p=>p.id===t.lineup[1]);
      return {name:p.short,positions:p.positions};
    });
    const checkPlayer=async()=>{
      const p=await rendered(), slot=action('match-pick:pitch:1');
      assert.equal(await slot.locator('.shirt-name').textContent(),p.name);
      const positions=await slot.locator('.player-positions').textContent();
      assert.deepEqual(positions.split('/').map(x=>x.trim()),p.positions);
    };
    await checkPlayer();
    assert.equal((await readPositions(action('match-pick:pitch:1'))).length,3);
    assert.equal(await page.locator('.live-reserves > *').count(),10);
    assert(await page.evaluate(async()=>(await import('./kernel.js')).qa.step()));
    await checkPlayer();
    assert.deepEqual(await readPositions(liveBench),benchPositions);

    await action('match-section:conference').click();
    await action('match-section:table').click();
    await page.locator('.live-section-content .data-table').first().waitFor();
    const conference=page.locator('.live-section').filter({has:page.locator('[data-action="match-section:conference"]')});
    assert.deepEqual(await conference.locator('th').allTextContents(),['Heim','Ergebnis','Gast']);
    assert(await conference.locator('td:nth-child(2) .cell-value').first().textContent().then(s=>/^\d+:\d+$/.test(s)));
    await page.evaluate(async()=>(await import('./kernel.js')).qa.conferenceGoal());
    await conference.getByText('1:2',{exact:true}).first().waitFor();

    const liveTable=page.locator('.live-section').filter({has:page.locator('[data-action="match-section:table"]')});
    assert(await liveTable.locator('td:nth-child(2) .cell-value').evaluateAll(cells=>cells.every(cell=>cell.childElementCount===1&&cell.firstElementChild.matches('[role=img]'))));
    assert(await liveTable.locator('td:nth-child(2) .crest[aria-label]').count()>1);
    const crestImages=liveTable.locator('td:nth-child(2) .crest img');
    if(graphics){
      await page.waitForFunction(()=>[...document.querySelectorAll('.live-section td .crest img')].some(img=>img.complete&&img.naturalWidth>0));
      assert(await crestImages.count()>1);
      assert(await conference.locator('td .crest img').count()>1);
    }else{
      assert.equal(await crestImages.count(),0);
      assert(await conference.locator('td .crest svg').count()>1);
    }

    for(const width of [320,375,390,430,1280]){
      await page.setViewportSize({width,height:844});
      const overflowing=await page.evaluate(()=>[...document.querySelectorAll('.live-pitch,.live-reserves,.live-section-content .data-table')]
        .filter(node=>node.scrollWidth>node.clientWidth+1).map(node=>node.className));
      assert.deepEqual(overflowing,[],'Horizontale Überbreite bei '+width);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Überbreite bei '+width);
      const geometry=await page.locator('.live-pitch').evaluate(pitch=>{
        const box=pitch.getBoundingClientRect();
        const slots=[...pitch.querySelectorAll('.shirt-player')].map(node=>node.getBoundingClientRect());
        const outside=slots.some(r=>r.left<box.left-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1);
        const overlap=slots.some((a,i)=>slots.slice(i+1).some(b=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&
          Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1));
        return {outside,overlap};
      });
      assert.deepEqual(geometry,{outside:false,overlap:false},'Spielfeldgeometrie bei '+width);

    }
    const original=await read();
    const bench=original.bench.findIndex(Boolean);
    assert(bench>=0);
    await action('match-pick:pitch:1').click();
    await action('match-cancel-pick').click();
    assert.deepEqual((await read()).slots,original.slots);
    await action('match-pick:bench:'+bench).click();
    await action('match-pick:pitch:1').click();
    const made=await read();
    assert.equal(made.slots[1],original.bench[bench]);
    await checkPlayer();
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
    console.log(JSON.stringify({engine,originalDatabase:Boolean(database),originalGraphics:Boolean(graphics),imported:Boolean(originalSave),nameAndPositionParity:true,benchSize:10,table:true,officialTableStable:true,collapse:true,subs:2,widths:5}));
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
