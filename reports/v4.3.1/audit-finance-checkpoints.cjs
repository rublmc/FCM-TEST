const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const candidate = process.env.FCM_CANDIDATE || 'candidates/v4.3.1';
const args = process.argv.slice(2);
assert(args.length, 'Private 4301-Saisonprüfstände als Dateipfade angeben');
const kernel = createHash('sha256').update(fs.readFileSync(path.join(candidate, 'kernel.js'))).digest('hex');

function auditGroup(clubs, rules, fundingSeason) {
  let deficits = 0;
  let settlements = 0;
  let recentPayments = 0;
  let recipients = 0;
  for (const club of clubs) {
    assert(Number.isFinite(club.budget), 'Ungültiges Vereinsbudget');
    if (club.budget < 0) deficits++;
    const paid = club.fanFunding?.paid ?? 0;
    assert(Number.isSafeInteger(paid) && paid >= 0 && paid <= rules.lifetimeLimit, 'Ungültige kumulierte Förderung');
    if (paid > 0) recipients++;

    const history = club.aiFinanceHistory ?? [];
    assert.equal(new Set(history.map(entry => entry.season)).size, history.length, 'Doppelte KI-Saisonabrechnung');
    settlements += history.length;
    for (const entry of history) {
      assert([entry.revenue, entry.costs, entry.net].every(Number.isFinite), 'Ungültige KI-Saisonwerte');
      if (entry.fanFunding === undefined) continue;
      assert(Number.isSafeInteger(entry.fanFunding) && entry.fanFunding > 0 && entry.fanFunding <= rules.maxPerProject,
        'Ungültige KI-Förderzahlung');
      if (Number.isFinite(entry.development)) {
        // The native history stores rounded development costs.
        assert(entry.fanFunding <= (entry.development + 0.5) * rules.maxProjectShare, 'Förderung über dem Projektanteil');
      }
      if (entry.season === fundingSeason) recentPayments++;
    }
  }
  return {vereine:clubs.length, negativ:deficits, abrechnungen:settlements, gefoerdert:recipients, zahlungenLetzteSaison:recentPayments};
}

async function main() {
  const source = fs.readFileSync(path.join(candidate, 'fan-funding.js'));
  const {FUNDING_RULES: rules} = await import('data:text/javascript;base64,' + source.toString('base64'));
  for (const file of args) {
    const checkpoint = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(checkpoint.identity.kernel, kernel, 'Prüfstand stammt von einem anderen Spielcode');
    assert.deepEqual(checkpoint.result.identity, checkpoint.identity);
    assert.equal(checkpoint.result.seasons.length, checkpoint.resume.completed);
    assert.equal(checkpoint.result.finance.length, checkpoint.resume.completed);
    assert.deepEqual(checkpoint.result.exceptions, []);
    const state = JSON.parse(checkpoint.resume.save);
    const season = checkpoint.result.seasons.at(-1).finished;
    const native = Object.values(state.clubs);
    const row = Object.values(state.worldClubs ?? {});
    assert.deepEqual([native.length, row.length], [670, 211]);
    const managerPaid = state.fanFundingManager?.paid ?? 0;
    assert(Number.isSafeInteger(managerPaid) && managerPaid >= 0 && managerPaid <= rules.lifetimeLimit);
    console.log(JSON.stringify({profile:checkpoint.result.profile, seed:checkpoint.identity.seed,
      saisons:checkpoint.resume.completed, native:auditGroup(native, rules, season),
      row:auditGroup(row, rules, season), eigeneAuszahlung:managerPaid > 0}));
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
