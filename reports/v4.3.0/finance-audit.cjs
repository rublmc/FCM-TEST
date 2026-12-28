const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const candidate = process.env.FCM_CANDIDATE || 'candidates/v4.2.3';
const kernel = fs.readFileSync(path.join(candidate, 'kernel.js'), 'utf8');
function section(first, next) {
  const start = kernel.indexOf('function ' + first + '(');
  const end = kernel.indexOf('function ' + next + '(', start + 1);
  assert(start >= 0 && end > start, first);
  return kernel.slice(start, end);
}
const GameState = {
  activeClubId: 'native-lender',
  players: [
    {clubId: 'native-borrower', loanFrom: 'native-lender', loanShare: 0.6, salary: 1000},
    {clubId: 'row-borrower', loanFrom: 'other-native-lender', loanShare: 0.6, salary: 1000},
  ],
};
const sandbox = {
  GameState,
  isWorldClubId: id => id.startsWith('row-'),
  clampNum: (value, min, max) => Math.min(Math.max(value, min), max),
};
vm.createContext(sandbox);
vm.runInContext(
  section('getUserPayroll', 'loanBaseFee') + section('aiPayrollByClub', 'settleAiSeasonFinances'),
  sandbox
);
function charges(activeClubId) {
  GameState.activeClubId = activeClubId;
  return {own: sandbox.getUserPayroll(), ai: Object.fromEntries(sandbox.aiPayrollByClub())};
}
const native = charges('native-lender');
const crossWorld = charges('other-native-lender');
const documented = {
  native: native.own + native.ai['native-borrower'],
  crossWorld: crossWorld.own + crossWorld.ai['row-borrower'],
};
if (process.env.FCM_CHECK_CONSERVATION === '1') {
  assert.deepEqual(documented, {native: 1000, crossWorld: 1000}, 'Anteile müssen das volle Gehalt ergeben');
} else {
  assert.deepEqual(documented, {native: 1400, crossWorld: 1000}, 'Referenzbefund 4.2.3');
}
console.log(JSON.stringify({candidate, contractualSalary: 1000, ...documented}));
