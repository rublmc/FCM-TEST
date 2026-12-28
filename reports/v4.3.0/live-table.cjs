const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('candidates/v4.3.0/kernel.js', 'utf8');
function section(first, next) {
  const start = source.indexOf(first);
  const end = source.indexOf(next, start + first.length);
  assert(start >= 0 && end > start);
  return source.slice(start, end);
}
const teams = ['a','b','c','d'];
const leagues = {bl1: {}, bl2: {}};
const clubs = Object.fromEntries(teams.map(id=>[id,{id,name:id,leagueId:'bl1'}]));
const rows = [{homeId:'b',awayId:'d',homeGoals:4,awayGoals:0,played:true}];
const cup = {type:'euro',teams,rounds:[{stage:'league',matches:rows},{stage:'leg2',matches:[]}]};
const group = {t:teams,m:[['b','d',4,0]]};
const qualGroup = {t:teams,m:[['b','d',4,0,0],['a','c',null,null,1]]};
const game = {
  activeClubId:'a',clubs,leagues,schedule:{bl1:{matchdays:[{matchday:1,played:true,matches:rows},{matchday:2,played:false,matches:[{}]}]}},
  cups:{comps:{cl:cup,national:{type:'national',rounds:[{stage:'single'}]}}},
  intl:{elo:{},tour:{groups:[group]},quali:{groups:[qualGroup]},liveQueue:[{id:'q',c:'Q',wi:0,k:1}]},
};
const sandbox={
  GameState:game,ensureLeagueSchedule(){},getAnyClubName:id=>id,getClub:id=>clubs[id],
  clubCrestSource:c=>c?.name,natCodeOfPid:id=>id.slice(4),natPid:id=>'NAT_'+id,natConf:()=> 'UEFA',natName:id=>id,
};
vm.createContext(sandbox);
vm.runInContext(
  section('function newTableRow(', '// storage.js')+
  section('function computeLeagueStandings(', 'function getLeagueTopScorers(')+
  section('function computeEuroTable(', 'function isDecisiveRound(')+
  section('function natGroupTable(', 'function natShootoutScore(')+
  section('const liveTableCache =', 'function currentLive('),
  sandbox
);

const live = (h,a,homeGoals,awayGoals,ref)=>({homeId:h,awayId:a,homeGoals,awayGoals,ref});
const own = table => table.find(r=>r.own);
const before = structuredClone(game);
const lstate={mode:'league',confKey:'bl1'};
let table=sandbox.liveTableProjection(lstate,[live('a','c',5,0,{md:2,idx:0}),live('b','d',10,0,{md:1,idx:0})]);
assert.equal(own(table).points,3);
assert.equal(own(table).played,1);
assert.equal(table.find(r=>r.name==='b').gd,4);
assert(table.some(r=>r.move!==0));
const cstate={mode:'cup',confKey:'cl',cupCtx:{roundIdx:0}};
assert.equal(own(sandbox.liveTableProjection(cstate,[live('a','c',0,0,{idx:1})])).points,1);
assert.equal(sandbox.liveTableProjection({mode:'cup',confKey:'cl',cupCtx:{roundIdx:1}},[]),null);
assert.equal(sandbox.liveTableProjection({mode:'cup',confKey:'national',cupCtx:{roundIdx:0}},[]),null);
assert.equal(sandbox.liveTableProjection({mode:'friendly',confKey:'friendly'},[]),null);
assert.deepEqual(game,before);

game.activeClubId='NAT_a';
game.natCtx={kind:'tour',stage:'g1',me:'a'};
assert.equal(own(sandbox.liveTableProjection({mode:'intl'},[live('NAT_a','NAT_c',0,1,{})])).played,1);
game.natCtx={kind:'tour',stage:'f',me:'a'};
assert.equal(sandbox.liveTableProjection({mode:'intl'},[]),null);
game.natCtx={kind:'window',entryId:'q',me:'a'};
assert.equal(own(sandbox.liveTableProjection({mode:'intl'},[live('NAT_a','NAT_c',2,1,{})])).points,3);
assert.deepEqual(game.intl,before.intl);
console.log('Liga, Europa-Ligaphase, Nationalteam, Qualifikation und K.-o.-Ausblendung geprüft.');
