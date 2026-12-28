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
  clubs: {'native-lender': {budget: 5000}},
  players: [
    {clubId: 'native-borrower', loanFrom: 'native-lender', loanShare: 0.6, salary: 1000},
    {clubId: 'row-borrower', loanFrom: 'other-native-lender', loanShare: 0.6, salary: 1000},
  ],
};
const ledger = {items: {}, incomeItems: {}, expenseItems: {}};
const sandbox = {
  GameState,
  FINANCE_CATEGORIES: {tickets: {}, salaries: {}},
  ensureFinanceLedger: () => ledger,
  isWorldClubId: id => id.startsWith('row-'),
  clampNum: (value, min, max) => Math.min(Math.max(value, min), max),
};
vm.createContext(sandbox);
vm.runInContext(
  section('getUserPayroll', 'loanBaseFee') + section('aiPayrollByClub', 'settleAiSeasonFinances') +
    section('bookMoney', 'getAnnualTvMoney'),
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

GameState.activeClubId = 'native-lender';
const club = GameState.clubs[GameState.activeClubId];
const key = 'fixture:bl1:1:0';
assert(sandbox.bookMoney('tickets', 1000, undefined, key));
assert(sandbox.bookMoney('tickets', 1000, undefined, key));
assert(sandbox.bookMoney('salaries', -500, undefined, key));
assert(sandbox.bookMoney('salaries', -500, undefined, key));
assert.equal(club.budget, 5500);
assert.deepEqual(ledger.incomeItems, {tickets: 1000});
assert.deepEqual(ledger.expenseItems, {salaries: -500});
assert.equal(Object.keys(ledger.bookedEvents).length, 2);
console.log('Einmalbuchung pro Kategorie und Spielereignis bestätigt.');
