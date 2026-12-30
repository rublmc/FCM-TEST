const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const version=process.argv[2]||'4.4.0';
const code=fs.readFileSync('candidates/v'+version+'/kernel.js','utf8');
const read=name=>{
  const start=code.indexOf('function '+name+'(');
  assert(start>=0,name);
  return code.slice(start,code.indexOf('\n}',start)+2);
};
const slots='TW LV IV IV RV LM ZM ZM RM ST ST'.split(' ');
const team=[...slots,'TW','TW','IV','LV','LM','ST','RV','ZM','ST','RM','IV','ZM','ST'].map((pos,id)=>({
  id:'p'+id,name:'Tester '+id,pos,rating:id===11?9.5:id===12?9:id<11?7:6.8,clubId:'t'
}));
const state={meta:{tick:0},activeClubId:'other',players:team};
const ctx={GameState:state,FORMATIONS:{basic:slots},aiFormationPick:new Map(),aiStrCache:new Map(),aiStrCacheTick:null,
  getClubPlayers:()=>team,getAiPreferredFormations:()=>['basic'],aiCounterTarget:()=>null,MAX_BENCH_SIZE:10,
  hasSkill:()=>false,SECONDARY_POS_PENALTY:.2,POS_GROUPS:{},getPlayerSkills:()=>[],getNaturalSecondPositions:()=>[],
  MAX_PLAYER_POSITIONS:4,recordStatisticsPlayer:()=>{},shiftAiForm:()=>{},liveMatchState:null,
  fromISODate:s=>new Date(s),POS_GROUP_OF:{TW:'TW',IV:'DEF',LV:'DEF',RV:'DEF',ZM:'MID',LM:'MID',RM:'MID',ST:'FWD'},
  playerById:id=>team.find(p=>p.id===id),isExtClub:()=>false};
vm.createContext(ctx);
const names='isPlayerSuspended isPlayerInjured isPlayerUnavailable getFitness fitnessPenalty aiRotationPenalty getPlayerPositions prepLineupSquad prepSlotRating assignFormationXI pickBestFormation getAiLineup applyAiMatchFatigue creditAiAppearances recoverAiFitness computeSquadNeeds calculateAiRenewalSalary';
if(version!=='4.3.2') vm.runInContext(read('aiMinutes')+'\n'+read('recoverAiPlayer'),ctx);
vm.runInContext(names.split(' ').filter(n=>code.includes('function '+n+'(')).map(read).join('\n'),ctx);
const lineup=()=>{state.meta.tick++;return ctx.getAiLineup('t')};
team[1].injuredMatches=1;team[2].suspendedMatches=2;
const first=lineup();
assert.equal(first.bench.length,10);
assert(![...first.xi.map(x=>x.p),...first.bench].some(p=>[team[1],team[2]].includes(p)));
assert.equal(first.xi.filter(x=>x.p).length,11);
const extraGK=first.bench.filter(p=>p.pos==='TW').length;
team[1].injuredMatches=team[2].suspendedMatches=0;
team[0].rating=3;team[11].rating=3;team[12].rating=3;team[9].rating=10;
const keeper=lineup().xi[0].p.pos;
team[0].rating=7;
team[1].fit=55;assert(!lineup().xi.some(x=>x.p===team[1]));
ctx.recoverAiFitness('2026-08-01','2026-08-03');
assert(team[1].fit>55&&team[1].fit<90);
const second=ctx.prepLineupSquad([{pos:'IV',posL:['LV'],rating:7}],p=>p.rating)[0];
assert(ctx.prepSlotRating(second,'LV')>ctx.prepSlotRating(second,'ST'));
ctx.MAX_SQUAD_SIZE=30;
assert.equal(ctx.computeSquadNeeds(team.filter(p=>p.pos!=='TW')).filter(x=>x==='TW').length,2);
ctx.calculateExpectedSalary=()=>2e6;assert.equal(ctx.calculateAiRenewalSalary({salary:1e6}),1200000);
ctx.creditAiAppearances('t',1,1,()=>.5);
const minutes=team.reduce((n,p)=>n+(p.seasonMinutes||0),0);
console.log({version,keeper,extraGK,minutes});
if(version==='4.3.2'){assert.equal(minutes,1078);assert.notEqual(keeper,'TW');assert.equal(extraGK,2)}
else {assert.equal(minutes,990);assert.equal(keeper,'TW');assert.equal(extraGK,1)}
// Four delayed rounds on four actual Saturdays, no clock changes elsewhere.
ctx.getUserLeagueId=()=>'other';
ctx.getClubPlayers=id=>id==='t'?team:[];
ctx.ensureScheduleDates=()=>{};
ctx.aiStrCache.clear();
team.forEach(p=>{p.fit=100});
state.schedule={test:{matchdays:[1,8,15,22].map(d=>({date:'2027-05-'+String(d).padStart(2,'0'),matches:[{homeId:'t',awayId:'away',homeGoals:null}]}))}};
ctx.simulateSingleMatch=m=>{ctx.creditAiAppearances('t',0,0,()=>.5);m.homeGoals=0};
if(code.includes('function recoverAiPlayer('))vm.runInContext(read('recoverAiPlayer'),ctx);
vm.runInContext(read('flushRemainingLeagueMatchdaysInner'),ctx);
ctx.flushRemainingLeagueMatchdaysInner();
const low=team.filter(p=>p.fit<60).length;
console.log({low});
assert.equal(low,version==='4.3.2'?11:0);
if(version!=='4.3.2') {
  vm.runInContext(read('markAiExit')+'\n'+read('creditCupParticipants'),ctx);
  const a=ctx.getAiLineup('t');
  const live={minute:65,xiCache:{t:a.xi.map(x=>({id:x.p.id,pos:x.pos}))}};
  const out=live.xiCache.t[1], sub=a.bench.find(p=>p.pos!=='TW');
  ctx.markAiExit(live,out);
  live.xiCache.t[1]={id:sub.id,pos:out.pos,subIn:true,subMinute:65};
  const ledger=ctx.aiMinutes('t',90,live);
  assert.equal(ledger.find(x=>x.p.id===out.id).minutes,65);
  assert.equal(ledger.find(x=>x.p===sub).minutes,25);
  assert.equal(ledger.reduce((n,x)=>n+x.minutes,0),990);
  const previous=team.reduce((n,p)=>n+(p.seasonMinutes||0),0);
  ctx.recordStatisticsPlayer=()=>assert.fail('Pokal als Liga verbucht');
  ctx.creditCupParticipants({events:[{type:'goal',scorerId:sub.id}],homeId:'t',awayId:'other',homeGoals:1,awayGoals:0,et:true},live);
  assert.equal(sub.cupGoals,1);
  assert.equal(team.reduce((n,p)=>n+(p.seasonMinutes||0),0)-previous,1320);
  assert.equal(sub.clubGoals,1);
}
