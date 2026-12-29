const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const baseline = fs.readFileSync('candidates/v4.3.1/kernel.js', 'utf8');
const candidate = fs.readFileSync('candidates/v4.3.2/kernel.js', 'utf8');
const observedRanges = [
  ['seededRng','clampNum'], ['getGoalRates','matchMentalityFactors'], ['ageCurveDelta','getAgePhaseLabel'],
  ['clubReputationSeasonDelta','reviewClubReputations']
];
function body(source,[name,next]) {
  const start=source.indexOf(`function ${name}(`), end=source.indexOf(`function ${next}(`, start+1);
  assert(start>=0 && end>start);
  return source.slice(start,end);
}
const observed = observedRanges.map(range=>{
  const selected=body(candidate,range);
  assert.equal(selected,body(baseline,range),`Geänderte Grundformel: ${range[0]}`);
  return selected;
});
const context=vm.createContext({aiCareerClamp:(v,min,max)=>Math.max(min,Math.min(max,v))});
vm.runInContext(observed.join('\n'),context);
const results=[];
for(const seed of [4301,4319,4327]) {
  const rows=[];
  for(const gap of [-1.4,0,1.4]) {
    const {lh,la}=context.getGoalRates(gap);
    const random=context.seededRng(seed);
    let home=0,away=0;
    for(let i=0;i<2000;i++){
      const a=context.poissonSample(lh,8,random),b=context.poissonSample(la,8,random);
      if(a>b)home++;
      if(b>a)away++;
    }
    rows.push({gap,home,away,draw:2000-home-away});
  }
  assert(rows[0].away>rows[0].home && rows[2].home>rows[2].away);
  assert(rows[0].home>0 && rows[2].away>0);
  assert(rows[0].home<rows[1].home && rows[1].home<rows[2].home);
  results.push({seed,rows});
}
assert(context.ageCurveDelta(18,'ST')>0);
assert(context.ageCurveDelta(36,'ST')<0);
assert(context.ageCurveDelta(32,'TW')>context.ageCurveDelta(32,'ST'));
assert(context.clubReputationSeasonDelta(1,18,8,2,true,false,true)>0);
assert(context.clubReputationSeasonDelta(18,18,8,1,false,true,false)<0);
console.log(JSON.stringify({scenarios:results,ageCurve:true,reputationDirection:true}));
