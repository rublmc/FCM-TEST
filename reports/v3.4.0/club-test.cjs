const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const engine=process.argv[2]||'chromium';
const base=process.env.BASE||'http://127.0.0.1:3000/';
const root=path.join(__dirname,'../../candidates/v3.4.0');
const result={engine,checks:[],errors:[],screens:[]};
const runner=`
export const probe={
  async career(){
    for(const [k,v] of [['sound',false],['preTalk',false],['matchPrep','co'],['weekPlan','co'],['interviews',false]])await core.preference(k,v);
    const d=core.prepare(0);
    return d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
  },
  budget(){return GameState.clubs[GameState.activeClubId].budget;},
  check(){return {budget:this.budget(), stadium:GameState.stadiumProject, finance:GameState.finance,
    sponsors:GameState.sponsors, scouting:GameState.scouting, staff:GameState.staff, date:GameState.meta.currentDate};},
  readySponsor(){ensureNamingOffers();return GameState.sponsors.offersMain[0]?.id;},
  setReservation(){
    if(activeNegotiation)activeNegotiation.reservation=0.1;
  },
  async resolveStadium(){
    const p=GameState.stadiumProject;
    if(!p)throw Error('Missing stadium project');
    GameState.meta.currentDate=p.etaISO;
    processStadiumProject();
    await core.save();
    return core.snapshot().stadium.capacity;
  },
  addPlayerOffer(){
    const player=getClubPlayers().at(-1);
    const buyer=Object.values(GameState.clubs).find(c=>c.id!==GameState.activeClubId&&c.budget>500000);
    const offer={id:'verified-offer',playerId:player.id,clubId:buyer.id,status:'open',fee:500000,maxFee:510000};
    GameState.transferOffers.push(offer);
    addInbox('⚽','Testangebot',player.name,'transfer',null,{type:'transferOffer',offerId:offer.id});
    return player.id;
  }
};`;
(async()=>{
  fs.mkdirSync(__dirname+'/screens',{recursive:true});
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},hasTouch:true});
    await ctx.route('**/test-v3400/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(root+'/kernel.js','utf8')+runner}));
    const page=await ctx.newPage();
    page.on('pageerror',err=>{result.errors.push(err.message);console.error(err.message);});
    page.on('dialog',d=>d.accept());
    const call=(fn,args)=>page.evaluate(async({body,args})=>{
      const mod=await import('./kernel.js');
      return Function('mod','args','return ('+body+')(mod,args)')(mod,args);
    },{body:String(fn),args});
    const action=id=>page.locator('[data-action="'+id+'"]').first().click({timeout:8000});
    const go=async route=>{await page.evaluate(r=>location.hash=r,route);await page.waitForSelector('[data-route="'+route+'"] #content>*');};
    const shot=async label=>{await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:__dirname+'/screens/'+engine+'-club-'+label+'.png'});result.screens.push(label);};
    const noOverflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),await page.evaluate(()=>innerWidth));
    await page.goto(base+'test-v3400/');
    await page.waitForSelector('[data-action=career]');
    const initial=await call(({probe})=>probe.career());
    for(const width of [320,375,390,430,480,1280,1440,1920]){
      await page.setViewportSize({width,height:width<600?844:900});
      for(const route of ['market','finance','sponsor','stadium','academy']){
        await go(route);await noOverflow();
        assert.equal(await page.locator('.preview-note').count(),0);
        if(width===390||width===1440)await shot(route+'-'+width);
      }
    }
    await page.setViewportSize({width:390,height:844});
    await go('stadium');await action('tab:1');
    const before=await call(({probe})=>probe.budget());
    const project=await call(({clubOps})=>clubOps.stadium().offers.find(o=>!o.blocked&&o.id==='upg_standing'));
    await action('club:stadium-build:'+project.id);
    assert.equal(await call(({probe})=>probe.budget()),before-project.cost);
    assert.equal((await call(({probe})=>probe.check())).stadium.title,project.title);
    const capacity=await call(({probe})=>probe.resolveStadium());
    assert.equal(capacity,initial.stadium.capacity+project.amount);
    result.checks.push('Stadium project, single booking, completion and dashboard capacity');
    await go('academy');await action('tab:2');
    const scoutBudget=await call(({probe})=>probe.budget());
    await action('club:search:');
    const scoutState=await call(({probe})=>probe.check());
    assert.equal(scoutState.scouting.jobs.length,1);
    assert.ok(scoutState.budget<scoutBudget);
    await shot('scouting');result.checks.push('Scouting order and ledger');
    await go('sponsor');await action('tab:1');
    const id=await call(({probe})=>probe.readySponsor());
    assert.ok(id);
    await action('club:sponsor:main:'+encodeURIComponent(id));
    await action('club:submit:');
    assert.ok((await call(({probe})=>probe.check())).sponsors.main);
    result.checks.push('Original sponsor negotiation and contract');
    await go('market');await action('tab:3');
    const p=await call(({clubOps})=>clubOps.market().own.find(p=>p.age<33));
    await action('club:player:'+encodeURIComponent(p.id));
    await action('club:contract:'+encodeURIComponent(p.id));
    await call(({probe})=>probe.setReservation());
    await action('club:submit:');
    assert.ok((await call(({clubOps},id)=>clubOps.player(id),p.id)).until>=2028);
    await shot('contract');
    result.checks.push('Contract action and shared player state');
    await page.locator('#dialog header button').click();
    await call(({probe})=>probe.addPlayerOffer());
    await go('market');await action('tab:2');
    await action('club:sale:verified-offer');
    await action('club:submit:');
    assert.ok(!(await call(({clubOps})=>clubOps.market().offers)).some(o=>o.id==='verified-offer'));
    await call(({core})=>core.save());
    const saved=await call(({probe})=>probe.check());
    await go('start');await page.reload();await action('continue');await page.waitForSelector('.club-hero');
    const loaded=await call(({probe})=>probe.check());
    assert.deepEqual(JSON.parse(JSON.stringify(loaded)),JSON.parse(JSON.stringify(saved)));
    result.checks.push('Incoming sale offer, one finalization, save and reload');
    assert.deepEqual(result.errors,[]);
  }finally{
    fs.writeFileSync(__dirname+'/club-'+engine+'.json',JSON.stringify(result,null,2));
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
