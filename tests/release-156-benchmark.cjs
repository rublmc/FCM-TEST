const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    const output = {};
    try {
        for (let sample = 0; sample < Number(process.env.FCM_SAMPLES || 3); sample++) {
            const urls = process.argv.slice(2);
            if (sample % 2) urls.reverse();
            for (const base of urls) {
                const context = await browser.newContext({ serviceWorkers: 'block' });
                try {
                    const page = await context.newPage();
                    const errors = [];
                    page.on('pageerror', e => errors.push(e.message));
                    page.on('console', message => { if (message.type() === 'error') console.error(message.text()); });
                    page.on('dialog', async dialog => { console.error(dialog.message()); await dialog.dismiss(); });
                    await page.addInitScript(() => {
                        let seed = 146001;
                        Math.random = () => {
                            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
                            return seed / 4294967296;
                        };
                        Date.now = () => 1783296000000;
                    });
                    const ready = () => page.waitForFunction(() => window.FCM_APP_LOADED && GameState.activeClubId && document.querySelector('#main-viewport').childElementCount, null, { timeout: 90000 });
                    await page.goto(base + '/start.html');
                    await page.waitForFunction(() => packSync.done && !packSync.running, null, { timeout: 90000 });
                    const startMs = await page.evaluate(() => performance.now());
                    await page.locator('#btn-new-game').click();
                    await page.locator('#input-manager-name').fill('Benchmark');
                    await page.locator('#btn-step1-next').click();
                    await page.locator('#btn-world-next').click();
                    await page.locator('.country-select-btn[data-country="DE"]').click();
                    const begin = Date.now();
                    await page.locator('.club-pick-btn[data-club="fcb"]').click();
                    await ready();
                    const newGameMs = Date.now() - begin;
                    const first = await page.evaluate(async () => ({
                        ok: await saveGameNow(), version: GAME_VERSION, mode: FCMStore.mode,
                        id: getActiveSlotId(), slotCount: getSlotIndex().length
                    }));
                    assert.ok(first.ok, JSON.stringify(first));
                    const reloadStart = Date.now();
                    await page.reload();
                    await ready();
                    const loadMs = Date.now() - reloadStart;
                    const cdp = await context.newCDPSession(page);
                    await cdp.send('HeapProfiler.collectGarbage');
                    const heapBytes = (await cdp.send('Runtime.getHeapUsage')).usedSize;
                    const metrics = await page.evaluate(async () => {
                        const t = (fn) => { const start = performance.now(); const value = fn(); return [performance.now() - start, value]; };
                        const median = a => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
                        const sample = fn => median(Array.from({ length: 7 }, () => t(fn)[0]));
                        const [firstSerializeMs, save] = t(serializeGameState);
                        const serializeMs = sample(serializeGameState);
                        const validateMs = sample(() => { if (validateSaveObject(JSON.parse(save))) throw Error('Invalid save'); });
                        GameState.meta.phase = 'season';
                        const days = Object.values(GameState.schedule).map(s => s.matchdays[0]).filter(Boolean);
                        const [matchdayMs] = t(() => withClubIndex(() => {
                            for (const day of days) {
                                for (const match of day.matches) simulateSingleMatch(match);
                                day.played = true;
                            }
                        }));
                        ensureCareerSeasonExpectation();
                        flushRemainingLeagueMatchdays();
                        GameState.meta.matchday = getLeagueTotalMatchdays(getUserLeagueId()) + 1;
                        const [seasonMs] = t(finishSeasonAndAdvance);
                        const statisticsMs = sample(() => switchToView('statistics'));
                        return { version: GAME_VERSION, leagues: Object.keys(GameState.leagues).length,
                            clubs: Object.keys(GameState.clubs).length, players: GameState.players.length,
                            bytes: new TextEncoder().encode(save).length, firstSerializeMs, serializeMs, validateMs,
                            matchdayMs, matchesFirstDay: days.reduce((sum, day) => sum + day.matches.length, 0), seasonMs, statisticsMs,
                            archiveSeasons: Object.keys(ensureStatistics().seasons).length };
                    });
                    assert.equal(metrics.leagues, 37);
                    assert.equal(metrics.archiveSeasons, 1);
                    assert.deepEqual(errors, []);
                    (output[metrics.version] ||= []).push({ ...metrics, startMs, newGameMs, loadMs, heapBytes });
                    console.log(JSON.stringify(output[metrics.version].at(-1)));
                } finally {
                    await context.close();
                }
            }
        }
        fs.writeFileSync(process.env.FCM_BENCHMARK_OUT || 'reports/benchmark.json', JSON.stringify(output, null, 2));
    } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
