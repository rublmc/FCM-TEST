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
const loanShare = kernel.includes('function loanBorrowerShare(')
  ? section('loanBorrowerShare', 'getUserPayroll') : '';
vm.runInContext(
  loanShare + section('getUserPayroll', 'loanBaseFee') + section('aiPayrollByClub', 'settleAiSeasonFinances') +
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

Object.assign(GameState, {
  meta: {season: '2026/27'},
  leagues: {test: {id: 'test', tier: 1}},
  prevStandings: {test: ['surplus', 'deficit']},
  clubs: {
    surplus: {budget: 420000000},
    deficit: {budget: -44000000},
  },
});
sandbox.estimateClubSeasonRevenue = () => 10000000;
sandbox.estimateClubSeasonCosts = () => 10000000;
sandbox.calculateAiSeasonBalance = budget => ({
  net: budget > 0 ? 5000000 : -5000000,
  capitalInvestment: 0,
  solidarity: 0,
  developmentCosts: 0,
});
vm.runInContext(section('settleAiSeasonFinances', 'buildSeasonFinanceSummary'), sandbox);
sandbox.settleAiSeasonFinances(new Map());
const surplusAdjustment = GameState.clubs.surplus.aiFinanceHistory[0].adjustment;
const deficitAdjustment = GameState.clubs.deficit.aiFinanceHistory[0].adjustment;
if (process.env.FCM_CHECK_CONSERVATION === '1') {
  assert.equal(surplusAdjustment, 0);
  assert.equal(deficitAdjustment, 0);
  const closed = Object.values(GameState.clubs).map(club => club.budget);
  sandbox.settleAiSeasonFinances(new Map());
  assert.deepEqual(Object.values(GameState.clubs).map(club => club.budget), closed);
} else {
  assert.equal(surplusAdjustment, -25000000);
  assert.equal(deficitAdjustment, 4000000);
}
console.log(JSON.stringify({surplusAdjustment, deficitAdjustment}));

Object.assign(sandbox, {
  getIdealTicketPrice: () => 28,
  getFanOccupancyBonus: () => 0,
  getClubAverageRating: () => 7,
  getRevCalib: () => 1,
  getCurrentSeasonEndYear: () => 2027,
});
GameState.leagues.test.tier = 1;
const venue = {id:'surplus',leagueId:'test',stadium:{capacity:20000,standing:7000,ticketPrice:28}};
vm.runInContext(
  section('calculateStadiumForecast', 'gradeLabel')+
  section('calculateMarketValue', 'rawExpectedSalary')+
  section('roundTo', 'bookUserMatchCosts'),
  sandbox
);
const typical = sandbox.calculateStadiumForecast(venue);
venue.stadium.ticketPrice=60;
const expensive = sandbox.calculateStadiumForecast(venue);
assert(typical.totalVisitors<=venue.stadium.capacity);
assert(expensive.totalVisitors<typical.totalVisitors);
assert(expensive.totalMatchRevenue<typical.totalMatchRevenue);
venue.stadium.capacity=0;
const vacant=sandbox.calculateStadiumForecast(venue);
assert.equal(vacant.totalVisitors,0);
assert.equal(vacant.totalMatchRevenue,0);
const player={clubId:'surplus',rating:8,age:25,contractUntil:2030};
const market=sandbox.calculateMarketValue(player);
assert.equal(sandbox.calculateTransferFee(player),market);
assert(sandbox.calculateTransferFee({...player,contractUntil:2027})<market);
assert.equal(sandbox.calculateTransferFee({...player,clubId:'free'}),0);
console.log('Kapazität, Preisnachfrage und ablösefreie bzw. auslaufende Verträge geprüft.');
