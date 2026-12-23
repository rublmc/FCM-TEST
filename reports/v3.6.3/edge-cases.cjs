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
  prepareStatistics() {
    const id = GameState.activeClubId;
    const league = GameState.clubs[id].leagueId;
    const player = getClubPlayers()[0];
    const stats = ensureStatistics();
    stats.seasons['2025/26'] = {leagues:{[league]:{rows:[[id,3,1,1,7,3,10]], champion:id,
      scorers:[[player.id,player.name,4,5,id]], appearances:[[player.id,player.name,4,5,id]]}},
      trophies:[[id,'Testpokal']]};
    stats.seasons['2026/27'] = {leagues:{[league]:{rows:[[id,4,2,1,9,4,14]], champion:id}},trophies:[]};
    stats.clubs[id] = {bestWins:4, bestUnbeaten:6};
    stats.tactical = {'2026/27':{[id]:{played:7,gf:9,ga:4,poss:32760,minutes:630,
      plans:{},formations:{custom:[7,4,2,1]}}}};
    return player.id;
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
  calendarAndYouth() {
    const club = GameState.clubs[GameState.activeClubId];
    const today = GameState.meta.currentDate;
    const day = offset => toISODate(addDaysDate(fromISODate(today),offset));
    const future = Array.from({length:42},(_,index)=>day(index+1));
    const date = future.find(iso=>!agendaDayBlockReason(iso));
    const late = matchOps.calendarAgenda(day(43)).blocked;
    const past = matchOps.calendarAgenda(today).blocked;
    const xmas = matchOps.calendarAgenda(date).types.find(type=>type.key==='fan_xmas').blocked;
    const added = matchOps.addAgenda(date,'teamevent');
    const duplicate = matchOps.addAgenda(date,'staffmeet');
    const scheduled = ensureAgenda().find(item=>item.iso===date);
    const originalBudget = club.budget;
    club.budget = 29999;
    processAgenda(today,date);
    const cancelled = scheduled.result;
    const afterAgenda = club.budget;
    club.budget = originalBudget;

    const facility = clubOps.academy().facility;
    const investment = facility.next.cost;
    clubOps.action('nlz','');
    clubOps.action('nlz','');
    const {build} = ensureNlz();
    const beforeCompletion = club.budget;
    processNlz(today,build.doneISO);
    const monthly = getNlzInfo().monthly;
    const months = acMonthsBetween(today,build.doneISO).length;
    return {late,past,xmas,added,duplicate,cancelled,afterAgenda,investment,
      spent:originalBudget-beforeCompletion, newLevel:ensureNlz().level, previousLevel:facility.level,
      build:ensureNlz().build, monthlySpent:beforeCompletion-club.budget, monthlyDue:monthly*months};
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
  prepareTournament(comp) {
    GameState.meta.phase = 'preseason';
    const year = comp === 'EM' ? 2028 : 2030;
    GameState.meta.currentDate = year + '-07-01';
    const t = GameState.intl;
    t.quali = drawQualification(comp, year);
    for (const group of t.quali.groups) {
      for (const match of group.m) {
        match[2] = t.elo[match[0]] > t.elo[match[1]] ? 2 : 0;
        match[3] = 2 - match[2];
      }
    }
    natCheckQualiComplete(false);
    return { groups:t.tour.groups.map(group=>group.t), teams:t.tour.teams };
  },
  tournamentSummary() {
    const {tour, history} = GameState.intl;
    return {winner:tour.winner, done:tour.done, results:tour.stages.map(stage=>tour.res[stage].length),
      draws:tour.stages.flatMap(stage=>tour.res[stage]).filter(row=>row.w&&row.hg===row.ag)
        .map(row=>Boolean(row.pens&&row.ps)),
      archive:history.filter(row=>row.year===tour.year&&row.comp===tour.comp).length};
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
    const kernel = fs.readFileSync(__dirname + '/../../candidates/v3.6.3/kernel.js', 'utf8');
    await context.route('**/test-v3603/kernel.js', route => route.fulfill({
      contentType: 'application/javascript', body: kernel + fixture
    }));
    const page = await context.newPage();
    page.setDefaultTimeout(90000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('dialog', dialog => dialog.accept());
    await page.goto((process.env.BASE || 'http://127.0.0.1:3600/') + 'test-v3603/');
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

    if (process.argv[3] === 'tournaments') {
      for (const [comp, expected] of [['EM', [12,12,12,8,4,2,1]], ['WM', [24,24,24,16,8,4,2,1]]]) {
        const {groups, teams} = await call('prepareTournament', comp);
        assert.equal(groups.length, expected[0] / 2);
        assert.ok(groups.every(group => group.length === 4 && group.every(Boolean)));
        assert.equal(teams.length, groups.length * 4);
        assert.equal(new Set(groups.flat()).size, teams.length);
        await page.evaluate(() => location.hash = 'league');
        await action('tab:4');
        await action('match-tournament:simulate');
        const summary = await call('tournamentSummary');
        assert.equal(summary.done, true);
        assert.equal(summary.archive, 1);
        assert.ok(teams.includes(summary.winner));
        assert.deepEqual(summary.results, expected);
        assert.ok(summary.draws.every(Boolean));
        for (const [width, height] of [[320,568],[375,667],[390,844],[430,932],[480,960],[1280,720],[1440,900],[1920,1080]]) {
          await page.setViewportSize({width, height});
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        }
        await page.evaluate(() => location.hash = 'home');
        await page.waitForSelector('[data-route=home]');
        console.log(engine, comp, JSON.stringify(summary));
      }
      assert.deepEqual(errors, []);
      return;
    }

    if (process.argv[3] === 'calendar-youth') {
      const result = await call('calendarAndYouth');
      assert.match(result.late, /6 Wochen/);
      assert.match(result.past, /kommende Tage/);
      assert.match(result.xmas, /Dezember oder Januar/);
      assert.equal(result.added, true);
      assert.equal(result.duplicate, false);
      assert.match(result.cancelled, /Budget/);
      assert.equal(result.afterAgenda, 29999);
      assert.equal(result.spent, result.investment);
      assert.equal(result.newLevel, result.previousLevel + 1);
      assert.equal(result.build, null);
      assert.equal(result.monthlySpent, result.monthlyDue);
      assert.deepEqual(errors, []);
      console.log(engine, JSON.stringify(result));
      return;
    }

    if (process.argv[3] === 'packages') {
      await page.evaluate(() => location.hash = 'settings');
      await action('import');
      const list = page.locator('#dialog-body [data-action^="zip:"]');
      const install = (kind, file) => page.locator(`[data-import="${kind}"]`).setInputFiles(file);
      await install('database', {name:'invalid.zip',mimeType:'application/zip',buffer:Buffer.from('invalid')});
      await page.getByRole('heading', {name:'Vorgang abgebrochen'}).waitFor();
      assert.equal(await list.count(), 0);
      await page.locator('#dialog header button').click();
      await action('import');
      for (const [index, kind] of ['database','graphics','sound'].entries()) {
        await install(kind, __dirname + '/../../fixtures/v2.3.0/neutral-' + kind + '.zip');
        await page.waitForFunction(count =>
          document.querySelectorAll('#dialog-body [data-action^="zip:"]').length === count, index + 1);
      }
      const state = () => page.evaluate(async () => {
        const {core} = await import('./kernel.js');
        return {packages: core.packages().map(p=>p.name), club: core.snapshot().name};
      });
      const before = await state();
      assert.equal(before.packages.length, 3);
      await page.evaluate(async () => {
        const {core} = await import('./kernel.js');
        await core.save();
        location.hash = 'start';
      });
      await page.reload();
      await action('continue');
      await page.waitForSelector('[data-route=home] .club-hero');
      assert.deepEqual(await state(), before);
      assert.deepEqual(errors, []);
      console.log(engine, JSON.stringify(before));
      return;
    }

    if (process.argv[3] === 'statistics') {
      const player = await call('prepareStatistics');
      await page.evaluate(() => location.hash = 'statistics');
      const content = page.locator('#content');
      await content.getByText('24', {exact:true}).waitFor();
      await content.locator('[data-statistics=from]').selectOption('2026/27');
      await content.getByText('14', {exact:true}).waitFor();
      await action('tab:1');
      await content.locator('[data-statistics=season]').selectOption('2025/26');
      await content.getByText('Testpokal', {exact:true}).waitFor();
      await action('tab:3');
      await content.locator('[data-statistics=player0]').selectOption(player);
      await content.getByText('Marktwert', {exact:true}).waitFor();
      await action('tab:6');
      await content.getByText('Eigene Formation', {exact:true}).waitFor();
      for (const [width, height] of [[320,568],[375,667],[390,844],[430,932],[480,960],[1280,720],[1440,900],[1920,1080]]) {
        await page.setViewportSize({width, height});
        for (let tab = 0; tab < 7; tab++) {
          await action('tab:' + tab);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, 'Statistikreiter '+tab+' bei '+width);
        }
      }
      assert.deepEqual(errors, []);
      console.log(engine, 'Sieben Statistikansichten und acht Zielgrößen ohne horizontalen Seitenüberlauf');
      return;
    }

    if (process.argv[3] === 'screens') {
      await call('prepareStatistics');
      await page.evaluate(() => location.hash = 'statistics');
      await action('tab:1');
      await page.locator('[data-statistics=season]').selectOption('2025/26');
      for (const [width,height] of [[390,844],[1440,900]]) {
        await page.setViewportSize({width,height});
        await page.screenshot({path:__dirname + '/screens/statistik-' + engine + '-' + width + '.png'});
      }
      await page.setViewportSize({width:390,height:844});
      await page.evaluate(() => location.hash = 'home');
      await page.getByText('Vorbereitung fortsetzen',{exact:true}).waitFor();
      await page.screenshot({path:__dirname + '/screens/zentrale-freigabestand-' + engine + '.png'});
      await page.evaluate(() => location.hash = 'stadium');
      await page.getByRole('heading',{name:'Einnahmen',exact:true}).waitFor();
      await page.screenshot({path:__dirname + '/screens/stadion-kachel-' + engine + '.png'});
      assert.deepEqual(errors, []);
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
    await page.locator('[data-route=home]').waitFor();
    assert.deepEqual(await call('finalState'), final);
    assert.deepEqual(errors, []);
    console.log(engine, JSON.stringify({transfer, credit, final}));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
