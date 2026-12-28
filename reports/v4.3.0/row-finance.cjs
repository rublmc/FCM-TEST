const assert = require('node:assert/strict');
const fs = require('node:fs');
const {runInNewContext} = require('node:vm');

const source=fs.readFileSync(new URL('../../candidates/v4.3.0/kernel.js','file://'+__filename),'utf8');
const range=(start,end)=>{
    const from=source.indexOf(start),to=source.indexOf(end,from+1);
    assert(from!==-1&&to>from);
    return source.slice(from,to);
};
const payroll=range('function loanBorrowerShare(','function getUserPayroll(')+
    range('function aiPayrollByClub()','function settleAiSeasonFinances(');
const settlement=range('function settleRowSeasonFinances(','function fillPlayableSquads()');
const owner={id:'row_a',budget:1e6},borrower={id:'row_b',budget:1e6};
const GameState={clubs:{},meta:{rowEnabled:true,season:'2026/27'},players:[
    {clubId:borrower.id,loanFrom:owner.id,salary:100000,loanShare:0.75},
    {clubId:owner.id,salary:200000},
    {clubId:'native_a',loanFrom:owner.id,salary:200000,loanShare:0.5},
    {clubId:borrower.id,loanFrom:'native_a',salary:10000,loanShare:0.75},
    {clubId:'native_a',loanFrom:'native_b',salary:80000,loanShare:0.5}
]};
const checked=runInNewContext(payroll+settlement+`
    const costs=aiPayrollByClub();
    settleRowSeasonFinances(costs);
    settleRowSeasonFinances(costs);
    Object.fromEntries(costs);
`,{
    GameState,participatingRowClubs:()=>[owner,borrower],isWorldClubId:id=>String(id).startsWith('row_'),
    withClubIndex:fn=>fn(),getClubAverageRating:()=>6,clubReputationInitial:()=>50,
    clampNum:(v,min,max)=>Math.min(max,Math.max(min,v)),calculateAiSeasonBalance:()=>({net:50000})
});
assert.deepEqual({...checked},{row_b:82500,row_a:325000,native_a:142500,native_b:40000});
assert.equal(owner.aiFinanceHistory.length,1);
assert.equal(borrower.aiFinanceHistory.length,1);
assert.equal(owner.aiFinanceHistory[0].costs,325000*1.25);
assert.equal(borrower.aiFinanceHistory[0].costs,82500*1.25);
assert.equal(owner.budget,1050000);
console.log('ROW-Jahresabrechnung: getrennte Gehaltsanteile, reguläre Leihverträge und Einmalbuchung PASS');
