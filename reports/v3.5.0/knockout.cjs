const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.join(__dirname,'../../candidates/v3.5.0');
const result={attempts:[],passed:false};
const addon=`
startLiveTickerTimer=()=>stopLiveTickerTimer();
export async function tryCup(notify){
  for(const [k,v] of [['sound',false],['preTalk',false],['interviews',false]])await core.preference(k,v);
  const d=core.prepare(0);
  await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
  const start=serializeGameState();
  for(let seed=3310;seed<3330;seed++){
    GameState=expandSavedState(JSON.parse(start));
    const uid=GameState.activeClubId;
    const c=Object.values(GameState.cups.comps).find(c=>c.type==='national'&&c.rounds.some(r=>r.matches.some(m=>m.homeId===uid||m.awayId===uid)));
    if(!c)throw Error('Kein nationaler Pokal für den Verein');
    const roundIdx=c.rounds.findIndex(r=>r.drawn&&r.matches.some(m=>m.homeId===uid||m.awayId===uid));
    if(roundIdx<0)throw Error('Keine ausgeloste Begegnung');
    let rng=seed;
    Math.random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
    startLiveSession({mode:'cup',cupEv:{compId:c.id,roundIdx}});
    if(!liveMatchState?.userMatch)throw Error('Kein Pokalspiel');
    liveMatchState.autoPause=false;
    const phases=[];
    for(let i=0;i<30&&liveMatchState.phase!=='FULLTIME';i++){
      const st=liveMatchState;
      phases.push(st.etBreak||st.phase);
      if(st.etBreak==='pens'){
        const candidate=getUserPenaltyCandidates()[0];
        if(candidate)matchOps.pickPenalty('0',String(candidate.id));
        await notify('pens',{seed});
        matchOps.control('toggle');
      }else if(st.etBreak)matchOps.control('toggle');
      else if(st.phase==='HALFTIME'){matchOps.control('half','none');matchOps.control('toggle')}
      else matchOps.control('skip');
    }
    const st=liveMatchState;
    const score=[st.userMatch.homeGoals,st.userMatch.awayGoals];
    await notify('attempt',{seed,phases,score,extra:st.userMatch.et,pens:st.userMatch.pens});
    if(st.userMatch.pens){
      if(st.phase!=='FULLTIME')throw Error('Elfmeterschießen blieb hängen');
      matchOps.control('toggle');
      await core.save();
      const last=GameState.lastMatchReport;
      return {seed, score, penalties:last.match.pens, archived:!!last.match.et, rounds:c.rounds.filter(r=>r.played).length};
    }
    stopLiveTickerTimer();
    liveMatchState=null;
  }
}`;
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
    await context.exposeBinding('cupLog',async({page},name,data)=>{
      console.log(name,data);
      if(name==='attempt')result.attempts.push(data);
      else {
        await page.waitForSelector('[data-match-change="penalty:0"]');
        await page.screenshot({path:__dirname+'/screens/penalties.png'});
      }
    });
    await context.route('**/test-v3500/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(root+'/kernel.js','utf8')+addon}));
    const page=await context.newPage();
    await page.goto((process.env.BASE||'http://127.0.0.1:3000/')+'test-v3500/');
    await page.waitForSelector('[data-action=career]');
    result.final=await page.evaluate(async()=>{const {tryCup}=await import('./kernel.js');return tryCup(window.cupLog)});
    assert(result.final?.penalties);
    result.passed=true;
  }finally{
    fs.writeFileSync(__dirname+'/knockout.json',JSON.stringify(result,null,2));
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1});
