const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const engine=process.argv[2]||'chromium';
const base=process.env.BASE||'http://127.0.0.1:3000/';
const root=path.join(__dirname,'../../candidates/v3.3.0');
const result={engine,checks:[],errors:[],screens:[]};
function seeded(seed){
  let x=seed;
  Math.random=()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296);
  Date.now=()=>1783339200000;
}
const addon=`
// The timer is suspended for the seeded comparison. All ticks are from the core's skip action.
startLiveTickerTimer=()=>stopLiveTickerTimer();
export const test = {
  state:()=>JSON.parse(serializeGameState()),
  use(copy){GameState=expandSavedState(structuredClone(copy));},
  tick(){stopLiveTickerTimer();withClubIndex(()=>tickLiveMatchday());stopLiveTickerTimer()},
  ready(){lastAdvance=0;},
  act(){return {phase:liveMatchState?.phase, paused:liveMatchState?.isPaused, et:liveMatchState?.etBreak, interview:!!interviewState, view:UI.currentView};},
  coreTick(){return GameState.meta.tick},
  save:saveGameNow,
  liveRaw(){
    const st=liveMatchState, m=st?.userMatch;
    return st?{phase:st.phase,minute:st.minute,stats:st.stats,log:st.tickerLog,events:m?.events,score:m?[m.homeGoals,m.awayGoals]:null,grades:st.grade,subs:st.subsUsed,inj:st.pendingInjuries}:null;
  }
};`;
async function execute(browser){
  const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  await ctx.route('**/test-v3300/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(root+'/kernel.js','utf8')+addon}));
  const p=await ctx.newPage();
  const old=await ctx.newPage();
  for(const page of [p,old]){
    page.on('pageerror',err=>{result.errors.push(err.message);console.log(err)});
    page.on('dialog',d=>{console.log('dialog',d.message());d.accept()});
  }
  const action=id=>p.locator('[data-action="'+id+'"]').first().click({timeout:8000});
  const go=async r=>{await p.evaluate(r=>location.hash=r,r);await p.waitForSelector('[data-route="'+r+'"] #content>*')};
  const call=(fn,args)=>p.evaluate(async({body,args})=>{
    const mod=await import('./kernel.js');
    return Function('mod','args','return ('+body+')(mod,args)')(mod,args);
  },{body:String(fn),args});
  const shot=async label=>{if(engine==='chromium'){
    await p.evaluate(()=>document.fonts.ready);
    await p.screenshot({path:__dirname+'/screens/'+label+'.png'});
    result.screens.push(label);
  }};
  const note=label=>{result.checks.push(label);console.log(label)};
  await p.goto(base+'test-v3300/');await p.waitForSelector('[data-action=career]');
  await call(async({core:k})=>{
    await k.preference('sound',false);
    await k.preference('interviews',false);
    const d=k.prepare(0);
    await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
  });
  await go('home');await shot('home-before');
  const start=await call(({test})=>test.state());
  await old.goto(base+'test-v2303/start.html');await old.waitForSelector('#btn-new-game');
  await old.evaluate(async data=>await saveSlotAtomic('match-reference',JSON.stringify(data),data,{activate:true}),start);
  await old.goto(base+'test-v2303/index.html');
  await old.waitForFunction(()=>window.FCM_APP_LOADED&&typeof startLiveMatchday==='function');
  await old.evaluate(()=>{
    setSetting('sound',false);setSetting('interviews',false);
    startLiveTickerTimer=()=>stopLiveTickerTimer();
    const original=renderView;
    renderView=function(name){if(name!=='liveticker')original(name)};
  });
  const seed=async n=>Promise.all([p.evaluate(seeded,n),old.evaluate(seeded,n)]);
  const normalize=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a<b?-1:a>b?1:0)):v);
  const same=(a,b,fields)=>{
    const diffs=fields.filter(k=>normalize(a[k])!==normalize(b[k]));
    if(diffs.length){
      console.log('different fields',diffs);
      for(const field of diffs)if(['log','stats'].includes(field))console.log(field,JSON.stringify(a[field]).slice(0,1200),JSON.stringify(b[field]).slice(0,1200));
    }
    assert.deepEqual(diffs,[]);
  };
  await seed(3301);
  // Respect the original week advance and every scheduled side effect.
  for(let i=0;i<4;i++){
    await call(({test})=>test.ready());
    await action('match-go:normal');
    await p.waitForSelector('[data-route=calendar]');
    await old.evaluate(()=>advanceBreakWeek());
    await go('home');
  }
  const fields=['players','clubs','schedule','tactics','training','finance','inbox','cups','intl','preseason','lastBreakReport'];
  same(await call(({test})=>test.state()),await old.evaluate(()=>JSON.parse(serializeGameState())),fields);
  note('Four preparation weeks, compared with original time processing');
  await call(({test})=>test.ready());
  await action('match-go:normal');await p.waitForSelector('[data-route=prep]');
  await old.evaluate(()=>{startLiveMatchday();});
  await shot('preparation');
  const pre=await call(({test})=>test.state());
  for(let tries=0;tries<3;tries++){
    await call(({test})=>test.ready());
    await action('match-go:prep');
    await p.waitForTimeout(100);
    await old.evaluate(()=>{if(UI.currentView==='matchprep')startFromMatchPreparation();else startLiveMatchday();stopLiveTickerTimer();});
    if(await call(({matchOps})=>!!matchOps.live()))break;
  }
  await p.waitForSelector('[data-route=live]',{timeout:10000});
  await shot('before-kickoff');
  assert.match(await p.locator('[data-live-score]').innerText(),/VOR ANPFIFF/);
  const getRaw=()=>call(({test})=>test.liveRaw());
  const getOld=()=>old.evaluate(()=>{
    const st=liveMatchState,m=st.userMatch;
    return {phase:st.phase,minute:st.minute,stats:st.stats,log:st.tickerLog,events:m.events,score:[m.homeGoals,m.awayGoals],grades:st.grade,subs:st.subsUsed,inj:st.pendingInjuries};
  });
  const advance=async (key,oldCode)=>{
    await action('match-control:'+key);
    await old.evaluate(oldCode);
  };
  await advance('pre:motivate',()=>applyPreMatchTalk('motivate'));
  await advance('toggle',()=>{startMatchFromPrematch();stopLiveTickerTimer()});
  await advance('auto-pause',()=>{liveMatchState.autoPause=false});
  await advance('skip',()=>skipLiveToNextBreak());
  assert.equal((await getRaw()).phase,'HALFTIME');
  same(await getRaw(),await getOld(),['phase','minute','stats','events','score','log','grades','subs','inj']);
  await shot('halftime');
  await action('tab:1');
  await p.locator('[data-match-change="out"]').selectOption('1');
  await p.locator('[data-match-change="in"]').selectOption('0');
  await action('match-sub');await old.evaluate(()=>performManualLiveSub(1,0));
  await p.locator('[data-match-change="tactic:mentality"]').selectOption('defensive');
  await old.evaluate(()=>{GameState.tactics.mentality='defensive'});
  await shot('live-tactics');
  await advance('half:praise',()=>applyHalfTimeTeamTalk('praise'));
  await advance('toggle',()=>{startSecondHalf();stopLiveTickerTimer();});
  for(let n=0;n<12&&(await getRaw()).phase!=='FULLTIME';n++) await advance('skip',()=>skipLiveToNextBreak());
  assert.equal((await getRaw()).phase,'FULLTIME');
  const full=await getRaw();
  same(full,await getOld(),['phase','minute','stats','events','score','log','grades','subs','inj']);
  await action('tab:2');await shot('fulltime-stats');
  await advance('toggle',()=>finalizeLiveMatchday());
  await call(async({core})=>core.save());
  await go('report');await shot('report');
  const final=await call(({test})=>test.state());
  same(final,await old.evaluate(()=>JSON.parse(serializeGameState())),[...fields,'lastMatchReport','matchReports','chemistry','fans','board','chronicle']);
  assert.equal(final.matchReports.length,pre.matchReports.length+1);
  result.score=full.score;
  result.events=full.log.length;
  note('Original and new: identical score, events, substitutions, stats, players, finance and archive');
  for(const [w,h] of [[320,568],[375,667],[390,844],[430,932],[480,960],[1280,720],[1440,900],[1920,1080]]){
    await p.setViewportSize({width:w,height:h});
    for(const page of ['home','prep','report','league','calendar','office']){
      await go(page);
      const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
      if(over>0) result.errors.push([w,page,over]);
      if(w===390||w===1440)await shot(page+'-'+w);
    }
  }
  note('Eight mobile and desktop widths, six views');
  await go('start');await p.reload();await action('continue');await p.waitForSelector('.club-hero');
  const restored=await call(({test})=>test.state());
  same(restored,final,['matchReports','finance','schedule','players','tactics','training']);
  note('A booked result survives reload with unchanged match archive');
  assert.equal(result.errors.length,0);
}
(async()=>{
  fs.mkdirSync(__dirname+'/screens',{recursive:true});
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try {await execute(browser)} finally {
    fs.writeFileSync(__dirname+'/compare-'+engine+'.json',JSON.stringify(result,null,2));
    await browser.close();
  }
})();
