const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('candidates/v4.3.0/kernel.js', 'utf8');
const start = source.indexOf('function liveConferenceMatches(');
const end = source.indexOf('function currentLive(', start);
assert(start >= 0 && end > start);
const sandbox = {};
vm.runInNewContext(source.slice(start, end), sandbox);

const ids = ['bl1', 'bl2', 'de3', 'en1', 'national', 'cl', 'NAT', 'friendly'];
const fixtures = Object.fromEntries(ids.map(id => [id, [
  {id: id + ':own'}, {id: id + ':other'},
]]));
const original = structuredClone(fixtures);
for (const confKey of ids) {
  const [userMatch, other] = fixtures[confKey];
  const state = {confKey, leaguesMatches: fixtures, userMatch};
  assert.deepEqual(Array.from(sandbox.liveConferenceMatches(state)), [other]);
}
assert.deepEqual(fixtures, original);
const state = {confKey: 'bl2', leaguesMatches: fixtures, userMatch: null};
assert.equal(sandbox.liveConferenceMatches(state).length, 2);
const many = Array.from({length: 50}, (_, i) => ({id: i}));
assert.equal(sandbox.liveConferenceMatches({confKey: 'cl', leaguesMatches: {cl: many}, userMatch: null}).length, 50);
console.log('Konferenzprojektion nach Wettbewerbs-ID geprüft. Eingabespiele unverändert.');
