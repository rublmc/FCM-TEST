// Exercise original kernel functions. Fixtures isolate form, squad selection and winter credit.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
for(const build of [1,2]){
 const source=fs.readFileSync('candidates/v4.5.'+build+'/kernel.js','utf8');
 function section(name){
  const i=source.indexOf('function '+name+'('); assert(i>=0);
  return source.slice(i,source.indexOf('\n}',i)+2);
 }
 const squad=Array.from({length:20},(_,i)=>({rating:i<15?8:4,base:i<15?7.8:3.8,form:.2}));
 const state={clubs:{A:{}},worldClubs:{R:{}},activeClubId:'M',meta:{season:2030},players:[]};
 const noop=()=>0;
 const ctx=vm.createContext({GameState:state,getClubPlayers:()=>squad,getLeagueCountry:()=>'',calculateExpectedSalary:noop,
  playerById:noop,randomPlayerName:noop,generateBirthday:noop,hasTrait:()=>false,getStaffQuality:noop,getTrainingSeasonBonus:noop,
  clampNum:(v,a,b)=>Math.max(a,Math.min(v,b)),gaussRandom:()=>1.5,aiDevelopPlayers:noop,addInbox:noop});
 vm.runInContext('let generatedPlayerCounter=0; Math.random=()=>.5;\n'+
  ['getClubAverageRating','computeDefaultTalent','createGeneratedPlayer','getBaseRating','setBaseRating','getPotential','ageCurveDelta','getAgePhaseLabel','evaluatePlayerSeasonDevelopment','applyWinterDevelopment'].map(section).join('\n'),ctx);
 for(const club of ['A','R']){
  const avg=ctx.getClubAverageRating(club);
  assert.equal(avg,8);
  assert.equal(ctx.createGeneratedPlayer(club,'TW',avg,2030).rating,build===1?7.9:6.7);
  assert.equal(ctx.createGeneratedPlayer(club,'IV',avg,2030,true).rating,7);
 }
 const player={id:'a',clubId:'A',rating:6,pot:6,age:18,pos:'ST',seasonApps:25,seasonGoals:18};
 state.players=[player];
 const annual=ctx.evaluatePlayerSeasonDevelopment(player,0,false).newRating;
 ctx.applyWinterDevelopment();
 assert.equal(annual,6.1);
 assert.equal(player.rating,build===1?6.2:6.1);
 const first=JSON.stringify(player);
 ctx.applyWinterDevelopment();assert.equal(JSON.stringify(player),first);
 player.clubId='R';
 assert.equal(ctx.evaluatePlayerSeasonDevelopment(player,0,false).newRating,annual);
 assert.equal(ctx.ageCurveDelta(33,'TW'),ctx.ageCurveDelta(30,'IV'));
 assert(ctx.ageCurveDelta(34,'IV')<0);
 console.log('450'+build,'winter',player.rating,'annual',annual,'OK');
}
