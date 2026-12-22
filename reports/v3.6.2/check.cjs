const assert=require('node:assert/strict'),fs=require('fs');
const engine=process.argv[2]||'chromium', stage=process.argv[3]||'A', before=process.argv[4]==='before';
const path=before?'test-v3601/':'test-v3602/';
const runner=`
startLiveTickerTimer=()=>stopLiveTickerTimer();
export const probe={
  async career(){
    let seed=3602;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    for(const [k,v] of [['sound',false],['preTalk',true],['matchPrep','co'],['weekPlan','co'],['interviews',false]])await core.preference(k,v);
    const d=core.prepare(0);
    await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
  },
  prepareTournament(comp) {
    GameState.meta.phase = 'preseason';
    const year = comp === 'EM' ? 2028 : 2030;
    GameState.meta.currentDate = year + '-07-01';
    const t = GameState.intl;
    t.quali = drawQualification(comp, year);
    for (const group of t.quali.groups) {
      for (const match of group.m) {
        match[2] = t.elo[match[0]] > t.elo[match[1]] ? 2 : 0;
        match[3] = 2 - match[2];
      }
    }
    natCheckQualiComplete(false);
    return { groups:t.tour.groups.map(group=>group.t), teams:t.tour.teams };
  },
  start(){for(let n=0;n<4;n++)advanceBreakWeek();coTrainerLineup();startFromMatchPreparation();liveMatchState.autoPause=false;},
  snapshot(){const s=liveMatchState;return [s.phase,s.preTalk?.id,s.teamTalkId,s.teamTalkStrengthBonus,s.teamTalkCardMult,s.subsUsed,getClubPlayers().map(p=>p.motivation)]},
  rates(){return GameState.tactics.lineup.map((id,i)=>calculateSlotEffectiveRating(getClubPlayers().find(p=>p.id===id),getFormationSlots()[i]))},
  run:fn=>eval(fn)
};`;
(async()=>{
 const browser=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
 await ctx.route('**/kernel.js',async route=>route.fulfill({contentType:'application/javascript',body:(await (await route.fetch()).text())+runner}));
 const page=await ctx.newPage(),errors=[];
 page.setDefaultTimeout(7000);
 page.on('pageerror',err=>{errors.push(err.message);console.log(err.message)});
 page.on('dialog',d=>d.accept());
 await page.goto(process.env.BASE+path);await page.waitForSelector('[data-action=career]');
 const run=fn=>page.evaluate(async fn=>(await import('./kernel.js')).probe.run(fn),fn);
 const action=id=>page.locator('[data-action="'+id+'"]').first().click();
 const go=async(route,tab=0)=>{await page.evaluate(route=>location.hash=route,route);await page.waitForSelector('[data-route="'+route+'"] #content>*');if(tab)await action('tab:'+tab);await page.waitForTimeout(120)};
 const shot=async(name,selector='#content')=>{if(engine==='chromium')await page.locator(selector).first().screenshot({path:__dirname+'/screens/'+name+(before?'-vor':'-nach')+'.jpg',quality:86,style:'.dock{visibility:hidden}'})};
 const check=async()=>{
   if(before)return;
   const rates=await run('probe.rates()');
   const shown=await page.locator('.slot-strength').allTextContents();
   assert.deepEqual(shown.map(x=>+x.replace(',','.')),rates.map(x=>+x.toFixed(2)));
   assert.ok(await page.locator('.shirt-player').evaluateAll(nodes=>nodes.every(a=>nodes.every(b=>{
     const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
     return a===b||x.right<=y.left||y.right<=x.left||x.bottom<=y.top||y.bottom<=x.top
   }))));
 };
 await run('probe.career()');
 if(stage==='D'){
   const fixture=fs.readFileSync(process.env.GRAPHICS_FIXTURE||'/tmp/fcm362-graphics.zip');
   await page.evaluate(async bytes=>{
     await (await import('./kernel.js')).core.install(new File([new Uint8Array(bytes)],'graphics.zip'),'graphics');
   },Array.from(fixture));
   const data=await run(`(()=>{
     GameState.cups.extClubs={};
     const id=createExtClub('Celtic Glasgow','SC',7,1);
     const other=createExtClub('Bodø Glimt','NO',7,1);
     const uid=GameState.activeClubId;
     const m={homeId:uid,awayId:id,homeGoals:1,awayGoals:0,played:true,events:[]};
     GameState.cups.comps.sample={id:'sample',name:'Test Europapokal',type:'euro',teams:[uid,id,other],
       rounds:[{name:'Ligaphase',date:'2026-09-11',matches:[m]}],alive:{[uid]:true}};
     return {id,other,scotland:Object.values(GameState.leagues).filter(l=>l.country==='SC').length,
       away:fixtureProjection(m).awayCrest||null};
   })()`);
   assert.equal(data.scotland,0);
   await go('league',1);
   await page.locator('[data-match-change=competition]').selectOption('cup:sample');
   await action('tab:2');
   await shot('P27');
   if(!before){
     assert.ok(data.away.startsWith('blob:'));
     assert.equal(await page.locator('tbody img[data-crest-image]').count(),2);
     const checks=await run(`(()=>{
       const external=getExtClub('${data.id}');
       const variants=['Celtic Glasgow','Celtic FC','Celtic'].map(name=>{
         external.name=name;return clubCrestById(external.id)===PackageStore.image('clubs','celtic_fc')
       });
       const other=clubCrestById('${data.other}');
       const duplicate=createExtClub('Celtic','SC',7,1);
       const ambiguous=clubCrestById(external.id);
       delete GameState.cups.extClubs[duplicate];
       const foreign=createExtClub('Celtic','NO',7,1);
       return [variants,Boolean(other),ambiguous,clubCrestById(foreign),clubCrestById('unknown'),
         ['EN','SC','WA','NI'].map(c=>nationality(c)),nationality('ZZ')]
     })()`);
     assert.deepEqual(checks.slice(0,5),[[true,true,true],true,null,null,null]);
     const flags=checks[5].map(x=>x.flag);
     assert.equal(new Set(flags).size,4);assert.ok(flags.every(Boolean));
     assert.equal(checks[6].flag,'');
   }
 }
 if(stage==='C'){
   await run(`GameState.sponsors.naming={name:'Testpartner',stadiumName:'Testarena',sector:'test',untilYear:2028,perMatch:100000,winBonus:10000}`);
   await go('sponsor');
   await page.setViewportSize({width:320,height:780});
   await shot('P26');
   const renewal=page.locator('[data-action="club:sponsor-renew:naming"]');
   if(!before){
     assert.equal(await renewal.evaluate(el=>getComputedStyle(el).whiteSpace),'nowrap');
     assert.ok(await renewal.evaluate(el=>el.clientWidth>=el.scrollWidth));
   }
   await renewal.click();
   assert.equal(await run('activeNegotiation.kind'),'sponsor');
   assert.equal(await run('activeNegotiation.extra.slot'),'naming');
 }
 if(stage==='B'){
   const data=await run(`(()=>{
     const own=getClubPlayers(), rival=GameState.players.find(p=>p.clubId!==GameState.activeClubId);
     const club=rival.clubId, free=GameState.players.find(p=>p.clubId!==club&&p.clubId!==GameState.activeClubId);
     Object.assign(rival,{clubId:GameState.activeClubId, loanFrom:club,loanUntil:2027});
     Object.assign(own[0],{clubId:club,loanFrom:GameState.activeClubId,loanUntil:2027});
     Object.assign(free,{clubId:'free',name:'Maximilian Musterhausen',transferListed:true});
     return {club:getAnyClubName(club),incoming:rival.name,outgoing:own[0].name};
   })()`);
   await go('market');
   await page.locator('summary').first().click();
   await page.locator('[data-setting="club-filter-league"]').selectOption('free');
   await page.locator('[data-club-query]').fill('Maximilian Musterhausen');
   await page.getByText('Maximilian Musterhausen',{exact:true}).waitFor();
   await shot('P22-Vereinslos');
   if(!before)assert.match(await page.locator('tbody').innerText(),/Vereinslos/);
   await page.locator('[data-club-query]').fill('');
   await page.locator('[data-setting="club-filter-league"]').selectOption('ALL');
   await shot('P22-Suche');
   await action('tab:3');await shot('P23');
   if(!before){
     assert.ok((await page.locator('tbody').innerText()).includes('30.06.'));
     assert.equal(await page.locator('th').getByText('Verein',{exact:true}).count(),0);
   }
   await action('tab:4');await shot('P24-25');
   if(!before){
     const rows=page.locator('tbody').first();
     for(const name of [data.incoming,data.outgoing])
       assert.equal(await rows.getByRole('row').filter({hasText:name}).getByRole('img',{name:data.club,exact:true}).count(),1);
     await page.locator('tbody').last().locator('[data-action^="club:player:"]').first().click();
     await page.getByRole('button',{name:'Spieler verleihen',exact:true}).waitFor();
   }
 }
 if(stage==='A'){
   await go('tactics');
   await shot('P21-Aufstellung');
   if(!before){
     await check();
     assert.equal(await page.locator('[data-team="tactic:mentality"]').count(),0);
     assert.equal(await page.locator('[data-team^="standard:"]').count(),0);
   }
   await action('tab:1');
   await shot('P21-Taktik');
   const mentality=page.locator('[data-team="tactic:mentality"]');
   await mentality.selectOption({index:1});
   const expected=await mentality.inputValue();
   await action('tab:2');
   const standard=page.locator('[data-team^="standard:"]').first();
   await standard.selectOption({index:1});
   const taker=await standard.inputValue();
   await action('tab:3');
   const captain=page.locator('[data-team=captain]');
   await captain.selectOption({index:2});
   const leader=await captain.inputValue();
   await action('tab:0');await action('tab:1');assert.equal(await mentality.inputValue(),expected);
   await action('tab:2');assert.equal(await standard.inputValue(),taker);
   await action('tab:3');assert.equal(await captain.inputValue(),leader);
 }
 assert.deepEqual(errors,[]);
 console.log(engine,stage,before?'before':'after','OK');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
