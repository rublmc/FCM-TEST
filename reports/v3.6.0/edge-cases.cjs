const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium, webkit } = require('playwright');

const engine = process.argv[2] || 'chromium';
const fixture = `
export const edge = {
  async start() {
    let seed = 3602;
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    await core.preference('sound', false);
    await core.preference('preTalk', false);
    const draft = core.prepare(0);
    await draft.create('Test 3602', ['DE'], 'DE', draft.leagues('DE')[0].clubs[0].id);
  },
  prepareCosts() {
    const year = getCurrentSeasonEndYear();
    GameState.sponsors.main = {name:'Testsponsor', perMatch:100000, untilYear:year + 1};
    GameState.staff.co = {name:'Testtrainer', quality:3, salary:400000, untilYear:year + 1};
    return { sponsor: getSponsorTerminationPenalty('main'), staff: getStaffSeverance(GameState.staff.co) };
  },
  costState() {
    return { budget:GameState.clubs[GameState.activeClubId].budget, sponsor:GameState.sponsors.main?.name,
      staff:GameState.staff.co?.name, offers:GameState.staffOffers.filter(o=>o.role==='co').length };
  },
  rivals() {
    const target = GameState.players.find(p => p.clubId !== GameState.activeClubId && GameState.clubs[p.clubId] && p.pos !== 'TW');
    const asking = 500000;
    const valid = Object.values(GameState.clubs).map(club => ({clubId:club.id, fee:25000, salary:100000}))
      .find(bid => isEligibleTransferRival(target, bid, asking));
    if (!valid) throw Error('Kein geeigneter Konkurrenzverein');
    const insolvent = {...valid, fee:1000000000};
    const seller = {...valid, clubId:target.clubId};
    return getEligibleTransferRivals(target,[valid,insolvent,seller],asking).map(bid=>bid.fee);
  },
  prepareTransfer() {
    const club = GameState.clubs[GameState.activeClubId];
    const player = GameState.players.find(p => p.clubId !== club.id && GameState.clubs[p.clubId] && p.pos !== 'TW');
    const fee = 500000, bonus = 50000;
    GameState.meta.currentDate = '2027-06-30';
    club.budget = getSigningTotalCost(fee, bonus) - 1;
    const state = finalizeUserSigning(player, fee, player.salary, 2, bonus);
    executePendingTransfers();
    return { state, id: player.id, seller: player.clubId, buyer: club.id, due: getPendingFor(player.id)?.executeFrom, budget: club.budget };
  },
  executeTransfer(id, funds) {
    const club = GameState.clubs[GameState.activeClubId];
    const player = GameState.players.find(p => p.id === id);
    if (funds) {
      club.budget = 10000000;
      GameState.meta.currentDate = '2027-06-30';
      finalizeUserSigning(player, 500000, player.salary, 2, 50000);
    }
    GameState.meta.currentDate = '2027-07-01';
    const before = club.budget;
    executePendingTransfers();
    executePendingTransfers();
    return { club: player.clubId, spent: before - club.budget, pending: Boolean(player.pendingMove || getPendingFor(id)) };
  },
  credit() {
    const club = GameState.clubs[GameState.activeClubId];
    const before = club.budget;
    const opened = takeCredit(100000, 1);
    const duplicate = takeCredit(100000, 1);
    const installment = ensureCredit().active.inst;
    processCredit('2027-07-31', '2027-08-01');
    processCredit('2027-07-31', '2027-08-01');
    const { paidMonths, remaining, interestPaid } = ensureCredit().active;
    const repaid = repayCreditEarly();
    return { opened, duplicate, paidMonths, repaid, active: ensureCredit().active, interestPaid,
      delta: before - club.budget, expected: installment + remaining + Math.round(remaining * 0.01) - 100000 };
  },
  prepareFinal() {
    GameState.meta.currentDate = '2028-07-01';
    GameState.meta.phase = 'preseason';
    GameState.intl.offers.push({nat:'DE',until:'2028-08-01'});
    if (!intlAcceptOffer('DE')) throw Error('Nationaltrainerangebot abgelehnt');
    const t = GameState.intl;
    t.tour = { comp:'EM', year:2028, short:'EM 2028', name:'Europameisterschaft 2028', hosts:[],
      teams:['DE','FR'], groups:[], stages:['g1','f'], stage:1,
      res:{g1:[{h:'DE',a:'FR',hg:2,ag:1}]}, ko:{f:[['DE','FR']]},
      squads:null, done:false, winner:null, elim:{}, scorers:{} };
    return this.finalState();
  },
  finalState() {
    const {tour, history} = GameState.intl;
    return { club:GameState.activeClubId, captain:GameState.captain?.captainId,
      context:GameState.natCtx?.kind, stage:tour?.stage, final:tour?.res.f?.map(r=>[r.h,r.a,r.hg,r.ag,r.w]),
      history:history.filter(row=>row.comp==='EM'&&row.year===2028) };
  },
  finish() {
    for (let i = 0; i < 30 && liveMatchState; i++) {
      const match = liveMatchState;
      match.autoPause = false;
      if (match.etBreak) matchOps.control('toggle');
      else if (match.phase === 'HALFTIME') { matchOps.control('half', 'none'); matchOps.control('toggle'); }
      else if (match.phase === 'FULLTIME') matchOps.control('toggle');
      else matchOps.control('skip');
    }
    if (liveMatchState) throw Error('Finale nicht beendet');
  }
};`;

(async () => {
  const browser = engine === 'webkit' ? await webkit.launch() :
    await chromium.launch({ executablePath: '/usr/bin/chromium' });
  try {
    const context = await browser.newContext({ serviceWorkers: 'block', viewport: {width: 390, height: 844} });
    const kernel = fs.readFileSync(__dirname + '/../../candidates/v3.6.0/kernel.js', 'utf8');
    await context.route('**/test-v3600/kernel.js', route => route.fulfill({
      contentType: 'application/javascript', body: kernel + fixture
    }));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('dialog', dialog => dialog.accept());
    await page.goto((process.env.BASE || 'http://127.0.0.1:3600/') + 'test-v3600/');
    await page.waitForSelector('[data-action=career]');
    const call = (method, ...args) => page.evaluate(async ({method, args}) =>
      (await import('./kernel.js')).edge[method](...args), {method, args});
    await call('start');

    const action = id => page.locator(`[data-action="${id}"]`).first().click();
    if (process.argv[3] === 'club-costs') {
      const expected = await call('prepareCosts');
      assert.ok(expected.sponsor > 0 && expected.staff > 0);
      assert.deepEqual(await call('rivals'), [25000]);
      const before = await call('costState');
      await page.evaluate(() => location.hash = 'sponsor');
      await action('club:sponsor-end:main');
      assert.equal((await call('costState')).budget, before.budget - expected.sponsor);
      assert.equal((await call('costState')).sponsor, undefined);
      await page.evaluate(() => location.hash = 'market');
      await action('tab:5');
      await action('club:staff-fire:co');
      const after = await call('costState');
      assert.equal(after.budget, before.budget - expected.sponsor - expected.staff);
      assert.equal(after.staff, undefined);
      assert.ok(after.offers > 0);
      assert.deepEqual(errors, []);
      console.log(engine, JSON.stringify({expected, after}));
      return;
    }

    const transfer = await call('prepareTransfer');
    assert.equal(transfer.state, 'pending');
    assert.equal(transfer.due, '2027-07-01');
    assert.equal(transfer.budget, 599999);
    assert.deepEqual(await call('executeTransfer', transfer.id, false), {club: transfer.seller, spent: 0, pending: false});
    assert.deepEqual(await call('executeTransfer', transfer.id, true), {club: transfer.buyer, spent: 600000, pending: false});

    const credit = await call('credit');
    assert.equal(credit.opened, true);
    assert.equal(credit.duplicate, false);
    assert.equal(credit.paidMonths, 1);
    assert.equal(credit.repaid, true);
    assert.equal(credit.active, null);
    assert.ok(credit.interestPaid > 0);
    assert.equal(credit.delta, credit.expected);

    const before = await call('prepareFinal');
    await page.evaluate(() => location.hash = 'league');
    await action('tab:4');
    await page.getByText('2:1', {exact: true}).first().waitFor();
    await action('match-tournament:play');
    assert.equal((await call('finalState')).context, 'tour');
    await action('tactic-action:auto');
    await action('match-go:normal');
    await page.waitForSelector('[data-route=live] .scoreboard');
    await call('finish');
    const final = await call('finalState');
    assert.equal(final.club, before.club);
    assert.equal(final.captain, before.captain);
    assert.equal(final.context, undefined);
    assert.equal(final.stage, 2);
    assert.equal(final.final.length, 1);
    assert.equal(final.history.length, 1);
    assert.equal(final.history[0].winner, final.final[0][4]);
    await page.evaluate(async () => (await import('./kernel.js')).core.save());
    await page.evaluate(() => location.hash = 'start');
    await page.reload();
    await action('continue');
    assert.deepEqual(await call('finalState'), final);
    assert.deepEqual(errors, []);
    console.log(engine, JSON.stringify({transfer, credit, final}));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
