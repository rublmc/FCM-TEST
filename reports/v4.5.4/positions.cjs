const assert=require('node:assert/strict'),fs=require('fs');
const src=fs.readFileSync('candidates/v4.5.4/kernel.js','utf8');
const helper=fs.readFileSync('reports/v4.3.2/live-presentation.cjs','utf8').split('const helper = `')[1].split('`;')[0];
const code=src.replace('total += calculateSlotEffectiveRating(player, slotPos);','trace.push([player.id,slotPos,calculateSlotEffectiveRating(player,slotPos)]); total += trace.at(-1)[2];')+helper+`
let trace=[];
export function verify(){
 const t=GameState.tactics,player=getClubPlayers().find(p=>p.id===t.lineup[1]);
 player.pos='IV';player.pos2=['RV'];player.posL=[];
 const base=player.rating;
 const check=()=>{
   const view=team.tactics();
   trace=[];calculateLiveClubStrength(GameState.activeClubId,true);
   if(trace.length!==11||trace.some(([id,pos,r],i)=>view.effective[i]!==r||view.positions[i]!==pos||String(id)!==view.lineup[i]))throw Error('Simulation mismatch');
   return view.fit[t.lineup.indexOf(player.id)];
 };
 t.formation='4-4-2';
 const result=[];
 for(const slot of ['IV','RV','ST','TW','IV']){
   const i=t.lineup.indexOf(player.id),j=getFormationSlots().indexOf(slot);
   if(j<0)throw Error(slot);
   [t.lineup[i],t.lineup[j]]=[t.lineup[j],t.lineup[i]];
   result.push(check());
 }
 team.tactic('custom');team.tactic('coordinate',1,{x:20,y:66});check();
 qa.start();check();liveMatchState.phase='HALFTIME';check();
 if(base!==player.rating)throw Error('Grundstärke geändert');
 return result;
}`;
assert(src.indexOf('total += calculateSlotEffectiveRating(player, slotPos);')>src.indexOf('function calculateLiveClubStrength'));
(async()=>{for(const engine of ['chromium','webkit']){
 const b=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const p=await b.newPage({serviceWorkers:'block'});
 await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:code}));
 await p.goto(process.env.BASE);await p.waitForSelector('[data-action=career]');
 const kinds=await p.evaluate(async()=>{
 const {core,qa,verify}=await import('./kernel.js');await core.preference('preTalk',false);await core.preference('sound',false);
 const d=core.prepare(0);await d.create('Neutral',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);qa.prepare(false);return verify()});
 assert.deepEqual(kinds,['main','second','foreign','keeper','main']);console.log(engine,kinds);
 }finally{await b.close()}
}})().catch(err=>{console.error(err);process.exitCode=1});
