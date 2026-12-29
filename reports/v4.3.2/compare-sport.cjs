const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const args = process.argv.slice(2);
const selected = args.filter(arg=>arg.startsWith('--profile='));
const [dir,passiveDir] = args.filter(arg=>!arg.startsWith('--profile='));
assert(dir, 'Privaten Sport-Ergebnisordner angeben');
const allProfiles = [1,4,6];
const profiles = selected.length ? [...new Set(selected.map(arg=>Number(arg.slice('--profile='.length))))] : allProfiles;
assert(profiles.every(profile=>allProfiles.includes(profile)), 'Erlaubte Profile: 1, 4 und 6');
const mean = (sum,count) => count ? Math.round(sum/count*1000)/1000 : null;

function load(variant,profile,root=dir) {
  const file=path.join(root,`${variant}-${profile}.json`);
  const result=JSON.parse(fs.readFileSync(file,'utf8'));
  assert(result.end && result.identity.sportsAudit);
  assert.deepEqual(result.exceptions,[]);
  assert.equal(result.finance.length,2);
  assert.equal(result.seasons.length,2);
  assert.deepEqual(result.restartBoundaries,[1]);
  return result;
}
function seasons(result) {
  return result.finance.map(({season,league,club,sports})=>{
    const {matches,goals,draws,rankedDecisions,outsiderWins,ratings,ages,potentialByAge,generatedYouth,
      squadSizes,reputation,table,recentTransfers,academy,cups}=sports;
    assert(matches>0 && goals>=0 && draws<=matches && outsiderWins<=rankedDecisions);
    assert.equal(new Set(squadSizes.map(([club])=>club)).size,squadSizes.length);
    const playerCounts=Object.values(ages).reduce((a,b)=>a+b,0);
    const squadCounts=squadSizes.reduce((sum,[,count])=>sum+count,0);
    assert.equal(playerCounts,squadCounts);
    assert(Object.values(reputation).every(Number.isFinite));
    const standings=table[league];
    assert(Array.isArray(standings), 'Abschlusstabelle der betreuten Liga fehlt');
    const rank=standings.findIndex(([clubId])=>clubId===club);
    assert(rank>=0, 'Betreuter Verein fehlt in der Abschlusstabelle');
    const sizes=squadSizes.map(([,size])=>size);
    return {season,league,matches,goalsPerMatch:mean(goals,matches),drawShare:mean(draws,matches),
      outsiderShare:mean(outsiderWins,rankedDecisions),players:playerCounts,avgAge:mean(Object.entries(ages)
        .reduce((sum,[age,count])=>sum+age*count,0),playerCounts),ratingAtLeast9:Object.entries(ratings)
        .reduce((sum,[rating,count])=>sum+(Number(rating)>=90?count:0),0),generatedYouth,
      measuredYouthPotential:Object.values(potentialByAge).reduce((a,b)=>a+b,0),academySize:academy.length,
      minSquad:Math.min(...sizes),maxSquad:Math.max(...sizes),avgReputation:mean(Object.values(reputation)
        .reduce((a,b)=>a+b,0),Object.keys(reputation).length),managedRank:rank+1,managedPoints:standings[rank][1],
      reportedTransfers:recentTransfers.length,rankedLeagues:Object.keys(table).length,
      cupWinners:cups.filter(([,winner])=>winner).length,promoted:sports.promoted,relegated:sports.relegated};
  });
}
if(passiveDir){
  const sustainable=load('candidate',4), passive=load('candidate',4,passiveDir);
  assert.equal(sustainable.strategy,'sustainable');
  assert.equal(passive.strategy,'passive');
  assert.deepEqual({...sustainable.identity,strategy:'passive'},passive.identity);
  assert.equal(passive.finance[0].club,sustainable.finance[0].club);
  assert.equal(passive.finance[0].opening,sustainable.finance[0].opening);
  console.log(JSON.stringify({profile:4,seed:passive.seed,sustainable:seasons(sustainable),passive:seasons(passive)}));
}
for(const profile of profiles) {
  const [before,after]=['baseline','candidate'].map(variant=>load(variant,profile));
  for(const key of ['profile','engine','seed','strategy','database','initialNationalSeed','sportsAudit','sportsStart'])
    assert.deepEqual(after.identity[key],before.identity[key],`Abweichende Paar-Identität: ${key}`);
  assert.notEqual(after.identity.kernel,before.identity.kernel);
  assert.deepEqual(after.finance.map(s=>s.season),before.finance.map(s=>s.season));
  assert.equal(after.finance[0].club,before.finance[0].club);
  assert.equal(after.finance[0].opening,before.finance[0].opening);
  console.log(JSON.stringify({profile,seed:before.seed,strategy:before.strategy,baseline:seasons(before),candidate:seasons(after)}));
}
