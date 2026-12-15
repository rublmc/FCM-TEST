const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    try {
        const page = await browser.newPage({ serviceWorkers: 'block' });
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await page.goto('http://127.0.0.1:8765/start.html');
        await page.waitForFunction(() => packSync.done && !packSync.running, null, { timeout: 90000 });
        await page.locator('#btn-new-game').click();
        await page.locator('#input-manager-name').fill('Turnierzyklen');
        await page.locator('#btn-step1-next').click();
        await page.locator('#btn-world-next').click();
        await page.locator('.country-select-btn[data-country="DE"]').click();
        await page.locator('.club-pick-btn[data-club="fcb"]').click();
        await page.waitForFunction(() => window.FCM_APP_LOADED && GameState.activeClubId, null, { timeout: 90000 });
        const result = await page.evaluate(() => {
            Math.random = seededRng(146006);
            const firstBudget = GameState.clubs[GameState.activeClubId].budget;
            const played = [];
            for (let year = 2026; year <= 2029; year++) {
                Object.assign(GameState.meta, { season: year + '/' + String(year + 1).slice(-2), currentDate: year+'-07-01' });
                ensureAllSchedulesInitialized(true);
                ensureIntlSeason(true);
                const ok = intlBeforeSeasonFinish();
                const intl = GameState.intl;
                played.push({ season: GameState.meta.season, done: ok, windows: intl.windows.length,
                    completedWindows: intl.windows.filter(window => window.done).length,
                    tournament: intl.tour?.comp ?? null, tournamentDone: intl.tour?.done ?? null });
            }
            const rows = GameState.intl.history.map(({ year, comp, winner, runnerUp }) => ({ year, comp, winner, runnerUp }));
            return { played, history: rows.sort((a,b) => a.year-b.year), season: GameState.meta.season,
                cashUnchanged: firstBudget === GameState.clubs[GameState.activeClubId].budget };
        });
        assert.ok(result.played.every(row => row.done && row.windows >= 3 && row.windows === row.completedWindows));
        assert.deepEqual(result.history.map(row => [row.year, row.comp]), [[2028, 'EM'], [2030, 'WM']]);
        assert.ok(result.history.every(row => row.winner && row.runnerUp && row.winner !== row.runnerUp));
        assert.ok(result.cashUnchanged);
        assert.deepEqual(errors, []);
        console.log(JSON.stringify({ passed: true, ...result }, null, 2));
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
