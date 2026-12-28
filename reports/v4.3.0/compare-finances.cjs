const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const args = process.argv.slice(2);
const requireComplete = args.includes('--require-complete');
const [baselineDir, candidateDir] = args.filter(arg => arg !== '--require-complete');
if (!baselineDir || (requireComplete && !candidateDir)) {
  throw Error('Verwendung: compare-finances.cjs REFERENZORDNER [KANDIDATENORDNER] [--require-complete]');
}
const fmt = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 0});
const money = value => value == null ? '–' : fmt.format(value);
function load(dir, prefix, profile) {
  const name = path.join(dir, prefix + '-' + profile + '.json');
  if (!fs.existsSync(name)) return null;
  const result = JSON.parse(fs.readFileSync(name, 'utf8'));
  const expected = prefix === 'baseline' ? 3 : ({1:10,4:5,6:5}[profile] || 3);
  if (!result.end || result.exceptions.length) return null;
  if (requireComplete && (result.seasons.length !== expected || result.finance.length !== expected)) return null;
  return result;
}
function compare(before, after) {
  if (!after) return;
  assert.deepEqual(after.profile, before.profile);
  assert.equal(after.seed, before.seed);
  assert.equal(after.engine, before.engine);
  assert.deepEqual(after.finance.slice(0,before.finance.length).map(s => s.season), before.finance.map(s => s.season));
  assert.equal(after.finance[0].club, before.finance[0].club);
  assert.equal(after.finance[0].opening, before.finance[0].opening);
}
const headings = ['Profil', 'Saison', 'Variante', 'Verein', 'Liga', 'Start', 'Schluss', 'Einnahmen', 'Ausgaben',
  'Transfererlöse', 'Transferkosten', 'Gehälter', 'Sponsor', 'Zuschauer', 'Prämien', 'Kaderwert',
  'Ø Gehalt', 'Ø erfasste Ablöse', 'Erfasste Ablösen', 'KI im Minus vor Saisonabschluss'];
console.log('# Finanzmessung – privater Arbeitsbericht\n');
console.log('Beträge in Euro. Erfasste Ablösen beziehen sich auf den vom Spiel vorgehaltenen Transferspeicher.\n');
console.log('| ' + headings.join(' | ') + ' |');
console.log('| ' + headings.map(() => '---').join(' | ') + ' |');
let completed = 0;
let paired = 0;
const missing = [];
for (let profile = 1; profile <= 8; profile++) {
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
      console.log('| ' + row.join(' | ') + ' |');
    }
  }
}
console.log('\nAbgeschlossene Referenzprofile: ' + completed + ' von 8.');
console.log('Vollständige Profilpaare: ' + paired + ' von 8.');
if (requireComplete && missing.length) {
  console.error('Fehlende oder unvollständige Profilpaare: ' + missing.join(', '));
  process.exitCode = 1;
}
