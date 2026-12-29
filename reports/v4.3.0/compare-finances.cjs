const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const args = process.argv.slice(2);
const requireComplete = args.includes('--require-complete');
const extended = args.includes('--extended');
const matchedStrategies = extended || args.includes('--matched-strategies');
const extendedSeasons = {1:10,4:5,6:5};
const profiles = extended ? [1,4,6] : [1,2,3,4,5,6,7,8];
const [baselineDir, candidateDir] = args.filter(arg => !arg.startsWith('--'));
if (!baselineDir || (requireComplete && !candidateDir)) {
  throw Error('Verwendung: compare-finances.cjs REFERENZORDNER [KANDIDATENORDNER] [--require-complete] [--matched-strategies | --extended]');
}
const fmt = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 0});
const money = value => value == null ? '–' : fmt.format(value);
function load(dir, prefix, profile) {
  const name = path.join(dir, prefix + '-' + profile + '.json');
  if (!fs.existsSync(name)) return null;
  const result = JSON.parse(fs.readFileSync(name, 'utf8'));
  const expected = extended ? extendedSeasons[profile] : matchedStrategies || prefix === 'baseline' ? 3 : (extendedSeasons[profile] || 3);
  if (!result.end || result.exceptions.length) return null;
  if (result.seasons.length !== result.finance.length) return null;
  if (requireComplete && result.seasons.length !== expected) return null;
  if (extended) assert.deepEqual(result.restartBoundaries, Array.from({length:expected-3}, (_, index) => index+3));
  return result;
}
function compare(before, after) {
  if (!after) return;
  assert.deepEqual(after.profile, before.profile);
  assert.equal(after.seed, before.seed);
  assert.equal(after.engine, before.engine);
  if (matchedStrategies) {
    assert.equal(after.strategy, before.strategy);
    assert.equal(after.identity.database, before.identity.database);
    assert.equal(after.identity.initialNationalSeed, before.identity.initialNationalSeed);
    assert.notEqual(after.identity.kernel, before.identity.kernel);
    assert.deepEqual(after.restartBoundaries, before.restartBoundaries);
  }
  const shared = matchedStrategies ? Math.min(before.finance.length, after.finance.length) : before.finance.length;
  assert.deepEqual(after.finance.slice(0,shared).map(s => s.season), before.finance.slice(0,shared).map(s => s.season));
  assert.equal(after.finance[0].club, before.finance[0].club);
  assert.equal(after.finance[0].opening, before.finance[0].opening);
}
const headings = ['Profil', 'Saison', 'Variante', 'Verein', 'Liga', 'Start', 'Schluss', 'Einnahmen', 'Ausgaben',
  'Transfererlöse', 'Transferkosten', 'Gehälter', 'Sponsor', 'Zuschauer', 'Prämien', 'Kaderwert',
  'Ø Gehalt', 'Ø erfasste Ablöse', 'Erfasste Ablösen', 'KI im Minus vor Saisonabschluss'];
if (matchedStrategies) headings.push('Seed', 'Strategie', 'TV', 'Kreditschuld', 'Fan-Zuschuss Verein',
  'Fan-Zuschüsse native KI kumuliert', 'Fan-Zuschüsse ROW kumuliert', 'Platzierung');
console.log('# Finanzmessung – privater Arbeitsbericht\n');
console.log('Beträge in Euro. Erfasste Ablösen beziehen sich auf den vom Spiel vorgehaltenen Transferspeicher.\n');
console.log('| ' + headings.join(' | ') + ' |');
console.log('| ' + headings.map(() => '---').join(' | ') + ' |');
let completed = 0;
let paired = 0;
const missing = [];
for (const profile of profiles) {
  const before = load(baselineDir, 'baseline', profile);
  const after = candidateDir ? load(candidateDir, 'candidate', profile) : null;
  if (!before || !after) missing.push(profile);
  if (!before) continue;
  completed++;
  if (after) paired++;
  compare(before, after);
  for (const [label, result] of [['Referenz', before], ['Kandidat', after]]) {
    if (!result) continue;
    for (const [index, season] of result.finance.entries()) {
      const income = season.incomes, expense = season.expenses;
      const closing = result.seasons[index]?.closing;
      const row = [profile, season.season, label, season.club, season.league, money(season.opening), money(season.closing),
        money(season.summary.income), money(-season.summary.expense), money(income.transfersIn ?? 0),
        money(-(expense.transfersOut ?? 0)), money(-(expense.salaries ?? 0)), money(income.sponsors ?? 0),
        money(income.tickets ?? 0), money(income.prizes ?? 0), money(season.squadValue), money(season.meanSalary),
        money(season.meanRecordedFee), season.recordedFeeCount, closing?.row?.negative ?? '–'];
      if (matchedStrategies) row.push(result.seed, result.strategy, money(income.tv ?? 0), money(season.debt),
        money(season.grant ?? 0), money(closing?.funding?.nativePaid), money(closing?.funding?.rowPaid), closing?.placement ?? '–');
      console.log('| ' + row.join(' | ') + ' |');
    }
  }
}
console.log('\nAbgeschlossene Referenzprofile: ' + completed + ' von ' + profiles.length + '.');
console.log('Vollständige Profilpaare: ' + paired + ' von ' + profiles.length + '.');
if (requireComplete && missing.length) {
  console.error('Fehlende oder unvollständige Profilpaare: ' + missing.join(', '));
  process.exitCode = 1;
}
