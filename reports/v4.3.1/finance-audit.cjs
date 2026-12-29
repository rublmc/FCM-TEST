const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const vm=require('node:vm');

function section(source, first, next) {
  const start=source.indexOf('function '+first+'(');
  const end=source.indexOf('function '+next+'(',start+1);
  assert(start>=0&&end>start,first);
  return source.slice(start,end);
}

(async()=>{
  const results=[];
  for(const version of ['4.3.0','4.3.1']){
    const source=await fs.readFile('candidates/v'+version+'/kernel.js','utf8');
    const parts=[
      section(source,'loanBorrowerShare','getUserPayroll'),
      section(source,'aiTransferLiquidity','aiPayrollByClub')
    ];
    if(version==='4.3.1')parts.push('let CLUB_PLAYER_INDEX=null;\n',section(source,'buildClubIndex','withClubIndex'));
    const a={id:'a',budget:10000000,leagueId:'sample'}, b={id:'b',budget:10000000,leagueId:'sample'};
    const loan={id:'p',clubId:'b',loanFrom:'a',loanShare:.6,salary:1000000};
    const players=[loan,{id:'q',clubId:'b',salary:1000000},{id:'r',clubId:'a',salary:1000000}];
    const state={players,leagues:{sample:{tier:2}}};
    const sandbox={GameState:state,rowRosterClubId:id=>id,clampNum:(x,min,max)=>Math.max(min,Math.min(x,max))};
    if(version==='4.3.0')sandbox.getClubPlayers=id=>players.filter(p=>p.clubId===id);
    vm.createContext(sandbox);
    vm.runInContext(parts.join('\n'),sandbox);
    const reserve=c=>sandbox.getAiTransferLiquidity(c).reserve;
    results.push([reserve(a),reserve(b)]);
    if(version==='4.3.1'){
      sandbox.clubIndexMove(loan,'b','a');
      loan.clubId='a';
      sandbox.setLoanOwner(loan,undefined);
      assert.deepEqual([reserve(a),reserve(b)],[200000,100000]);
      sandbox.clubIndexMove(loan,'a','b');
      loan.clubId='b';
      sandbox.setLoanOwner(loan,'a');
      assert.deepEqual([reserve(a),reserve(b)],[140000,160000]);
    }
  }
  assert.deepEqual(results,[[100000,200000],[140000,160000]]);
  console.log('Leihanteile in Transferreserven für beide Vereine sowie Leihende und erneute Leihe bestätigt.');
})().catch(err=>{console.error(err);process.exitCode=1;});
