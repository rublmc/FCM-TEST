const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    const report = {};
    try {
        const page = await browser.newPage({ ...devices['iPhone 13'], locale: 'de-DE', serviceWorkers: 'block' });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.route('**/Data/packs.json*', async route => {
            const response = await route.fetch();
            const manifest = await response.json();
            manifest.packs = manifest.packs.filter(pack => pack.id === 'DE');
            await route.fulfill({ json: manifest });
        });
        await page.goto('http://127.0.0.1:8765/start.html');
        await page.waitForFunction(() => packSync.done && !packSync.running);
        await page.locator('#btn-new-game').click();
        await page.locator('#input-manager-name').fill('Übergänge');
        await page.locator('#btn-step1-next').click();
        await page.locator('#btn-world-next').click();
        await page.locator('.country-select-btn[data-country="DE"]').click();
        await page.locator('.club-pick-btn[data-club="fcb"]').click();
        const ready = () => page.waitForFunction(() => window.FCM_APP_LOADED && GameState.activeClubId && document.querySelector('#main-viewport').childElementCount);
        await ready();
        const initial = await page.evaluate(async () => {
            GameState.meta.phase = 'season';
            const lid = getUserLeagueId();
            const day = GameState.schedule[lid].matchdays[0];
            const index = day.matches.findIndex(m => m.homeId !== GameState.activeClubId && m.awayId !== GameState.activeClubId);
            const first = postponeMatch(lid, day.matchday, index, 'snow');
            const second = postponeMatch(lid, day.matchday, index, 'snow');
            return { same: first === second, pending: GameState.catchUps.length,
                slot: first.slot, saved: await saveGameNow() };
        });
        assert.ok(initial.same && initial.pending === 1 && initial.slot >= 3 && initial.saved);
        await page.reload();
        await ready();
        const catchup = await page.evaluate(async () => {
            const pending = GameState.catchUps[0];
            const budget = GameState.clubs[GameState.activeClubId].budget;
            const played = resolveCatchUpSilently(pending);
            const history = JSON.stringify(ensureStatistics());
            const score = [played.homeGoals, played.awayGoals];
            const repeated = resolveCatchUpSilently(pending);
            const wasPostponed = played.wasPostponed && !played.postponed;
            const rescheduled = postponeMatch(pending.leagueId, pending.md, pending.idx, 'snow');
            return { score, wasPostponed, saved: await saveGameNow(), repeated,
                rescheduled, pending: GameState.catchUps.length, statsPreserved: history === JSON.stringify(ensureStatistics()),
                budgetPreserved: budget === GameState.clubs[GameState.activeClubId].budget };
        });
        assert.ok(catchup.score.every(Number.isInteger) && catchup.wasPostponed && catchup.saved);
        assert.equal(catchup.repeated, null);
        assert.equal(catchup.rescheduled, null);
        assert.ok(catchup.pending === 0 && catchup.statsPreserved && catchup.budgetPreserved);
        report.catchup = catchup;
        await page.reload();
        await ready();
        assert.equal(await page.evaluate(() => GameState.catchUps.length), 0);
        const national = await page.evaluate(async () => {
            const record = getCurrentStation();
            const balance = GameState.clubs[GameState.activeClubId].budget;
            GameState.intl.offers = [{ nat: 'DE', until: '2030-07-01', wage: 0 }];
            const accepted = intlAcceptOffer('DE');
            if (!accepted) return { accepted };
            intlUserLeaves('resign');
            const snapshot = GameState.career.national.at(-1);
            intlUserLeaves('resign');
            return { accepted, saved: await saveGameNow(), closed: !GameState.intl.user && GameState.intl.userSquad.length === 0,
                station: snapshot.nat, end: snapshot.to, seasonsMatch: snapshot.to === GameState.meta.season,
                clubCareerUnchanged: record === getCurrentStation(), cashUnchanged: balance === GameState.clubs[GameState.activeClubId].budget };
        });
        assert.ok(national.accepted && national.saved && national.closed && national.seasonsMatch &&
            national.clubCareerUnchanged && national.cashUnchanged);
        await page.reload();
        await ready();
        assert.ok(await page.evaluate(() => !GameState.intl.user && GameState.career.national.at(-1).to === GameState.meta.season));
        report.national = national;
        assert.deepEqual(errors, []);
        report.passed = true;
    } finally {
        fs.mkdirSync('report', { recursive: true });
        fs.writeFileSync('report/transitions.json', JSON.stringify(report, null, 2));
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
