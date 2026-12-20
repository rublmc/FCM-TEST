const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const engine=process.argv[2]||'chromium';
const base=process.env.BASE||'http://127.0.0.1:3000/';
const root=path.join(__dirname,'../../candidates/v3.2.0');
const result={engine,checks:[],errors:[],screens:[]};
const kitAddon=`
export const test = {
  add(title,text){addInbox('',''+title,''+text,'squad');},
  train(from,to){processTrainingDays(from,to);},
  state:()=>JSON.parse(serializeGameState()),
  injuries(){
    const available=getClubPlayers().filter(p=>!isPlayerUnavailable(p)).slice(0,2);
    available[0].injuredMatches=2;
    available[1].suspendedMatches=2;
    ensureValidSquadAssignment();
    return available.map(p=>String(p.id));
  }
};`;
async function execute(browser){
  const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',acceptDownloads:true,hasTouch:true});
  await ctx.route('**/test-v3200/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(root+'/kernel.js','utf8')+kitAddon}));
  const p=await ctx.newPage();
  p.on('pageerror',err=>{result.errors.push(err.message);console.log(err)});
  p.on('response',r=>{if(r.status()>=400)result.errors.push(r.url())});
  p.on('dialog',d=>d.accept());
  const call=(fn,args)=>p.evaluate(async({body,args})=>{
    const mod=await import('./kernel.js');
    return Function('mod','args','return ('+body+')(mod,args)')(mod,args);
  },{body:String(fn),args});
  const go=async r=>{await p.evaluate(r=>location.hash=r,r);await p.waitForSelector('[data-route="'+r+'"] #content>*')};
  const act=a=>p.locator('[data-action="'+a+'"]').first().click({timeout:6000});
  const choose=(key,value)=>p.locator('[data-team="'+key+'"]').first().selectOption(value,{timeout:6000});
  const shot=async label=>{if(engine==='chromium'){
    await p.evaluate(()=>document.fonts.ready);
    await p.screenshot({path:__dirname+'/screens/'+label+'.png'});
    result.screens.push(label);
  }};
  const note=label=>{result.checks.push(label);console.log(label)};
  await p.goto(base+'test-v3200/');
  await p.waitForSelector('[data-action=career]');
  const id=await call(async({core})=>{
    const d=core.prepare(0);
    await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
    return core.current;
  });
  await go('squad');
  const squad=await call(({team})=>team.roster());
  assert.equal(await p.locator('[data-roster-name]').count(),squad.length);
  const own=squad[0];
  await p.fill('[data-roster-query]',own.name);
  assert.equal(await p.locator('[data-roster-name]:visible').count(),1);
  await p.fill('[data-roster-query]','');
  await choose('group','TW');
  assert.equal(await p.locator('[data-roster-name]:visible').count(),squad.filter(p=>p.pos==='TW').length);
  await choose('group','ALL');
  await choose('sort','rating');
  await act('member:'+encodeURIComponent(own.id));
  assert.equal(await p.textContent('#dialog-title'),own.name);
  await shot('profile');
  await p.locator('#dialog header button').click();
  assert.equal(await p.locator('dialog[open]').count(),0);
  note('Roster, search, group, sort and player profile');
  await go('tactics');
  const tactics=()=>call(({team})=>team.tactics());
  const before=await tactics();
  assert.equal(before.lineup.length,11);
  assert.equal(before.bench.length,10);
  assert.equal(await p.locator('[data-action^="pick-slot:bench:"]').count(),10);
  await act('pick-slot:pitch:1');await act('pick-slot:pitch:2');
  let current=await tactics();
  assert.equal(current.lineup[1],before.lineup[2]);
  assert.equal(current.lineup[2],before.lineup[1]);
  await act('pick-slot:bench:0');await act('pick-slot:stands:');
  assert.equal((await tactics()).bench[0],null);
  await act('pick-slot:stands:'+encodeURIComponent(before.bench[0]));await act('pick-slot:bench:0');
  assert.equal((await tactics()).bench[0],before.bench[0]);
  await p.tap('[data-action="pick-slot:pitch:1"]');await act('cancel-pick');
  assert.equal((await tactics()).lineup[1],before.lineup[2]);
  await choose('tactic:formation','4-3-3');
  await act('formation-edit');
  const initialCoord=(await tactics()).coords[2];
  const node=await p.locator('[data-pitch-slot="2"]').boundingBox();
  await p.mouse.move(node.x+node.width/2,node.y+node.height/2);
  await p.mouse.down();
  await p.mouse.move(node.x+node.width/2+12,node.y+node.height/2-18,{steps:3});
  await p.mouse.up();
  assert.notDeepEqual((await tactics()).coords[2],initialCoord);
  await p.evaluate(()=>{
    const node=document.querySelector('[data-pitch-slot="2"]');
    node.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerId:100,pointerType:'touch'}));
    node.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,isPrimary:true,pointerId:100,pointerType:'touch'}));
  });
  const dragEnd=(await tactics()).coords[2];
  await act('formation-edit');
  assert.deepEqual((await tactics()).coords[2],dragEnd);
  await act('tactic-action:reset');
  await choose('tactic:formation','4-4-2');
  await act('tactic-action:auto');
  current=await tactics();
  assert.equal(new Set([...current.lineup,...current.bench].filter(Boolean)).size,21);
  note('11+10, tap swap, stands, cancellation, custom formation and automatic lineup');
  const injured=await call(({test})=>test.injuries());
  await go('squad');await act('tab:2');
  const afterInjury=await call(({team})=>team.roster());
  assert(injured.every(id=>afterInjury.find(p=>p.id===id).unavailable));
  await go('tactics');
  current=await tactics();
  const free=String(current.bench.indexOf(null)>=0?current.bench.indexOf(null):0);
  const benchBefore=current.bench.slice();
  await act('pick-slot:stands:'+encodeURIComponent(injured[0]));await act('pick-slot:bench:'+free);
  assert.deepEqual((await tactics()).bench,benchBefore);
  note('Injuries and suspensions, invalid nomination rejected');
  await act('tab:1');
  await choose('philosophy','gegenpress');await act('apply-philosophy');
  for(const [key,[,options]] of Object.entries((await tactics()).fields)){
    await p.locator('#content details').first().evaluate(x=>x.open=true);
    const value=Object.keys(options).at(-1);
    await choose('field:'+key,value);
    assert.equal((await tactics()).plan[key],value);
  }
  await act('tactic-action:autoRoles');
  const role=(await tactics()).roles[0];
  await choose('role:'+role.slot,Object.keys(role.options)[0]);
  await choose('duty:'+role.slot,'press');
  await act('preset-save');
  await act('preset-load');
  await act('tab:2');
  await choose('standard:pen',current.lineup.find(Boolean));
  await act('tab:3');
  const captain=current.squad.find(p=>!p.captain&&p.id!==String(current.captain.captainId));
  await choose('captain',captain.id);
  assert.equal(String((await tactics()).captain.captainId),captain.id);
  await act('tab:0');await act('team-layout');await act('team-order:0:1');
  await p.locator('#dialog header button').click();
  assert.match(await p.locator('#content .team-workspace .panel-heading').first().innerText(),/Ersatzbank/);
  await shot('lineup');
  note('Tactics parameters, role, presets, captain, standard and layout');
  await go('training');
  await choose('train:mode','manual');
  await act('train-action:copy');
  await act('train-action:default');
  await choose('unit:1-am','kondition');await choose('unit:1-pm','frische');
  assert.equal((await call(({team})=>team.training())).plan[1].pm,'frische');
  await shot('training-plan');
  await act('tab:2');await shot('training-players');
  const edited=await call(async({test,core})=>{await core.save();return test.state()});
  await go('start');await p.reload();await act('continue');await p.waitForSelector('.club-hero');
  const reopened=await call(({test})=>test.state());
  for(const key of ['tactics','training','players','captain']) assert.deepEqual(reopened[key],edited[key],key);
  await go('tactics');
  assert.match(await p.locator('#content .team-workspace .panel-heading').first().innerText(),/Ersatzbank/);
  note('Training plan, save, reopen, identical team fields, layout persistence');
  await p.setViewportSize({width:320,height:568});
  const long='UnunterbrochenerVereinsUndSpielername'.repeat(65);
  const widths=async()=>p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
  await go('home');
  await call(({test},s)=>test.add(s,s),long);
  assert.deepEqual(await widths(),[320,320]);
  await go('office');
  await call(({test},s)=>{test.add(s+'2',s);test.add(s+'3',s)},long);
  assert.deepEqual(await widths(),[320,320]);
  const count=Number(await p.textContent('.notification sup'));
  await act('message:0');
  assert.equal(Number(await p.textContent('.notification sup')),count-1);
  assert.deepEqual(await widths(),[320,320]);
  assert.equal(await p.locator('.letter').innerText(),long);
  const close=await p.locator('#dialog header button').boundingBox();
  assert(close.y>=0&&close.y+close.height<568);
  const dialog=await p.locator('dialog').evaluate(n=>[n.scrollWidth,n.clientWidth]);
  assert(dialog[0]<=dialog[1]+1);
  await shot('message-long-320');
  await p.locator('#dialog header button').click();
  note('One and multiple live inbox events, long text and dialog at 320px');
  const old=await ctx.newPage();
  await old.goto(base+'test-v2303/start.html');await old.waitForSelector('#btn-new-game');
  await old.evaluate(async(data)=>{
    await saveSlotAtomic('training-reference',JSON.stringify(data),data,{activate:true});
  },edited);
  await old.goto(base+'test-v2303/index.html');
  await old.waitForFunction(()=>window.FCM_APP_LOADED && typeof processTrainingDays==='function');
  const oldTactic=await old.evaluate(data=>{
    GameState=readSavedState(JSON.stringify(data));
    GameState.tactics.formation='4-4-2';
    GameState.tactics.lastStandardFormation='4-4-2';
    applyTacticalPhilosophy('counter');setTacticalField('tempo','fast');autoPickBestLineup(false);
    return JSON.parse(serializeGameState()).tactics;
  },edited);
  const newTactic=await call(({team,test})=>{
    team.tactic('formation','4-4-2');team.tactic('philosophy','counter');team.tactic('field','tempo','fast');team.tactic('auto');
    return test.state().tactics;
  });
  assert.deepEqual(newTactic,oldTactic);
  note('Initial formation, automatic lineup and tactical choices match 2.3.3');
  function rng(){let x=3807;return ()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)}
  const reference=await old.evaluate(({data,seed})=>{
    GameState=readSavedState(JSON.stringify(data));
    Math.random=Function('return ('+seed+')()')();
    processTrainingDays('2026-07-06','2026-07-12');
    return JSON.parse(serializeGameState());
  },{data:{...edited,tactics:oldTactic},seed:String(rng)});
  const tested=await call(({test},seed)=>{
    Math.random=Function('return ('+seed+')()')();
    test.train('2026-07-06','2026-07-12');
    return test.state();
  },String(rng));
  for(const key of ['players','training','chemistry','tactics'])assert.deepEqual(tested[key],reference[key],key);
  assert.notDeepEqual(tested.training,edited.training);
  note('Controlled six-day 2.3.3 training comparison');
  assert.equal(await call(({core})=>core.current),id);
  assert.equal(result.errors.length,0);
}
(async()=>{
  fs.mkdirSync(__dirname+'/screens',{recursive:true});
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try {await execute(browser)} finally {
    fs.writeFileSync(__dirname+'/team-'+engine+'.json',JSON.stringify(result,null,2));
    await browser.close();
  }
})();
