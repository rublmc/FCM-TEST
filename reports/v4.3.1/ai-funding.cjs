const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const vm=require('node:vm');

(async()=>{
  const base='candidates/v4.3.1/';
  const [code,policy]=await Promise.all([fs.readFile(base+'kernel.js','utf8'),fs.readFile(base+'fan-funding.js')]);
  const {rememberFundingSeason,projectContribution}=await import('data:text/javascript;base64,'+policy.toString('base64'));
  const section=(name,next)=>{
    const start=code.indexOf('function '+name+'(');
    const end=code.indexOf('function '+next+'(',start+1);
    assert(start>=0&&end>start);
    return code.slice(start,end);
  };
  const make=id=>({id,leagueId:'sample',budget:2000000,fanFunding:{history:[
    {season:'2025/26',income:6000000,expense:5500000,peak:2300000},
    {season:'2024/25',income:6100000,expense:5500000,peak:2400000}
  ]}});
  const native=make('native'),row=make('row');
  const league={id:'sample',tier:2};
  const state={activeClubId:'other',meta:{season:'2026/27',rowEnabled:true},clubs:{native},
    leagues:{sample:league},prevStandings:{sample:['native']},rowSeason:{table:{}}};
  let balance={net:-100000,capitalInvestment:0,solidarity:0,developmentCosts:500000};
  const sandbox={GameState:state,rememberFundingSeason,projectContribution,fundingRoll:()=>0,
    getClubReputation:()=>54,participatingRowClubs:()=>[row],estimateClubSeasonRevenue:()=>6000000,
    estimateClubSeasonCosts:()=>5500000,calculateAiSeasonBalance:()=>balance,aiPayrollByClub:()=>new Map([['row',4400000]]),
    clubReputationInitial:()=>54,getClubAverageRating:()=>6,clampNum:(n,a,b)=>Math.max(a,Math.min(n,b)),withClubIndex:fn=>fn()};
  vm.createContext(sandbox);
  vm.runInContext(section('aiDevelopmentFunding','postSeasonFinanceReport')+
    section('settleAiSeasonFinances','buildSeasonFinanceSummary')+
    section('settleRowSeasonFinances','fillPlayableSquads'),sandbox);
  sandbox.settleAiSeasonFinances();
  sandbox.settleRowSeasonFinances();
  for(const club of [native,row]){
    assert.equal(club.aiFinanceHistory[0].fanFunding,100000);
    assert.equal(club.budget,2000000);
    assert.equal(club.fanFunding.paid,100000);
    assert.equal(club.fanFunding.history.length,2);
  }
  sandbox.settleAiSeasonFinances();
  sandbox.settleRowSeasonFinances();
  assert.equal(native.budget,2000000);
  assert.equal(row.budget,2000000);
  assert.equal(row.aiFinanceHistory.length,1);
  balance={...balance,developmentCosts:0};
  const eligible=make('unspent');
  assert.equal(sandbox.aiDevelopmentFunding(eligible,{opening:eligible.budget,revenue:6000000,costs:5500000,...balance}),0);
  console.log('Native KI und ROW: Ausgabenzuschuss genau einmal, gleiche Grenze, keine Zahlung ohne Aufwand.');
})().catch(err=>{console.error(err);process.exitCode=1;});
