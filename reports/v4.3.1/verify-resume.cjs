const assert=require('node:assert/strict');
const fs=require('node:fs');

const [uninterruptedFile,resumedFile]=process.argv.slice(2);
assert(uninterruptedFile&&resumedFile,'Durchgehende und fortgesetzte private Messung angeben');
const reference=JSON.parse(fs.readFileSync(uninterruptedFile,'utf8'));
const uninterrupted=reference.result??reference;
const resumed=JSON.parse(fs.readFileSync(resumedFile,'utf8'));
const seasons=resumed.seasons.length;
assert.deepEqual(uninterrupted.identity,resumed.identity);
assert(resumed.end&&(uninterrupted.end||reference.resume?.completed===uninterrupted.seasons.length)&&
  seasons>1&&seasons<=uninterrupted.seasons.length);
assert.deepEqual(resumed.exceptions,[]);
assert.deepEqual(uninterrupted.exceptions,[]);
assert.deepEqual(resumed.seasons,uninterrupted.seasons.slice(0,seasons));
assert.deepEqual(resumed.finance,uninterrupted.finance.slice(0,seasons));
assert.deepEqual(resumed.matches,uninterrupted.matches.slice(0,resumed.matches.length));
assert.deepEqual(resumed.clubActions,uninterrupted.clubActions.slice(0,resumed.clubActions.length));
assert.deepEqual(resumed.checkpoints,uninterrupted.checkpoints.slice(0,resumed.checkpoints.length));
assert.deepEqual(resumed.reload,uninterrupted.seasons[seasons-1].next);
console.log(JSON.stringify({profile:resumed.profile,seed:resumed.seed,seasons,matches:resumed.matches.length,
  checkpoints:resumed.checkpoints.length,identicalFinanceAndMatches:true}));
