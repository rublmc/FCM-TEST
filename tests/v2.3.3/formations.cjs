const {chromium,devices}=require("playwright"),fs=require('fs');
const before=!!process.env.BEFORE, dir='reports/v2.3.3/'+(before?'before':'after');
const root=(before?process.env.FCM_BEFORE:process.env.FCM_URL)||'http://127.0.0.1:3000/test-v'+(before?'2302':'2303');
const entries=['today','calendar','tasks','inbox','squad','tactics','training','leadership','market','scout','deals','contracts','loans','fixtures','league','cups','eurocups','intl','statistics','reports','finance','stadium','sponsors','staff','youth','chronicle','life','profile','jobs','titles','settings','search','standards','matchprep','central','team','planning','matches','clubhub'];
(async()=>{
 const engine=process.env.FCM_BROWSER||"chromium"; const b=engine==="webkit"?await require("playwright").webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({...devices['iPhone 13'],deviceScaleFactor:1});
 p.setDefaultTimeout(9000);
 const errors=[],checks=[];
 fs.mkdirSync(dir,{recursive:true});
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.on('dialog',d=>d.accept());
 await p.addInitScript(()=>{let seed=232001;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)});
 const click=s=>p.locator(s).first().click();
 await p.goto(root+'/start.html');await p.locator('#btn-new-game').waitFor();
 await p.evaluate(()=>setFreshMode('dark'));
 await click('#btn-goto-import');await click('#btn-import-back');
 await click('#btn-new-game');await click('[data-career-db="fictional"]');
 await p.fill('#input-manager-name','M. Berger');await click('#btn-step1-next');await click('#btn-world-next');await click('[data-country="DE"]');
 await click('[data-club="fiction-bl1-1"]');await p.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId);
 await p.evaluate(()=>{setSetting('sound',false);setSetting('preTalk',true);setSetting('interviews',false);autoPickBestLineup(false);GameState.meta.phase='season';GameState.meta.matchday=1;ensureAllSchedulesInitialized();renderHeader()});
 const go=id=>p.evaluate(id=>openNavigationItem(id),id);
 await p.evaluate(()=>{const cancel=shouldCancelMatch;shouldCancelMatch=()=>false;try{startLiveSession({mode:'league'})}finally{shouldCancelMatch=cancel;stopLiveTickerTimer()}});
 
 await p.evaluate(()=>{startMatchFromPrematch();stopLiveTickerTimer();const s=liveMatchState;s.autoPause=false;for(let i=0;i<33;i++){s.isPaused=false;s.inAppAlert=null;tickLiveMatchday(true);stopLiveTickerTimer()}s.isPaused=true;renderView('liveticker')});
 await p.evaluate(()=>document.fonts.ready);
 const results=[];
 for(const [width,height] of [[320,568],[375,667],[390,844],[393,852],[402,874],[430,932],[480,960],[768,1024],[1024,768],[1280,720],[1366,768],[1440,900],[1920,1080]]){
  await p.setViewportSize({width,height});
  results.push(...await p.evaluate(width=>{
   const st=liveMatchState,out=[];
   const orig=GameState.tactics.formation;
   for(const formation of Object.keys(FORMATIONS)){
    GameState.tactics.formation=formation;
    st.activeSubTab='livetactics'; UI.liveTacticsDisplayMode='pitch';renderView('liveticker');
    const vp=document.querySelector('#main-viewport');
    const rects=q=>Array.from(vp.querySelectorAll(q),b=>b.getBoundingClientRect());
    for(const [group,sel] of [['lineup','.live-pitch-board .pitch-node'],['bench','.live-bench-grid .player-chip'],['controls','.next-match-controls button,.next-match-subs']]){
     const boxes=rects(sel),collisions=[];
     for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
      const a=boxes[i],b=boxes[j],x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
      if(x>2&&y>2)collisions.push([i,j,Math.round(x),Math.round(y)]);
     }
     out.push({width,formation,group,count:boxes.length,collisions,overflow:vp.scrollWidth-vp.clientWidth});
    }
   }
   GameState.tactics.formation=orig;
   return out;
  },width));
 }
 await p.setViewportSize({width:390,height:844});
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const [id,used]=await p.evaluate(()=>{renderView('liveticker');return [GameState.tactics.bench[9],liveMatchState.subsUsed]});
 await p.locator('.btn-pick-live-pitch[data-slot="6"]').tap();
 await p.waitForFunction(()=>UI.liveSelectedPitchSlot===6);
 const sub=p.locator('.btn-exec-live-sub[data-bidx="9"]');
 await sub.evaluate(b=>b.scrollIntoView({block:'center',behavior:'instant'}));
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 await sub.tap();
 await p.waitForFunction(used=>liveMatchState.subsUsed===used+1,used,{timeout:3500});
 const changed=await p.evaluate(([id,used])=>GameState.tactics.lineup[6]===id && !GameState.tactics.bench.includes(id) && liveMatchState.subsUsed===used+1,[id,used]);
 const problems=results.filter(e=>e.overflow>1||e.collisions.length||e.count!==({bench:10,controls:7,lineup:11})[e.group]);
 fs.writeFileSync('reports/v2.3.3/formations-'+engine+'.json',JSON.stringify({usedBefore:used,changed,errors,results},null,1));
 console.log(changed,errors,problems.length,JSON.stringify(problems.slice(0,4)));
 if(!changed||errors.length||problems.length)process.exitCode=1;
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
