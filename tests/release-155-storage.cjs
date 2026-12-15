const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    const report = {};
    try {
        const context = await browser.newContext({ acceptDownloads: true, serviceWorkers: 'block' });
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('dialog', dialog => dialog.dismiss());
        await page.goto('http://127.0.0.1:8765/start.html');
        await page.waitForFunction(() => packSync.done && !packSync.running, null, { timeout: 90000 });
        await page.locator('#btn-new-game').click();
        await page.locator('#input-manager-name').fill('Spielstandsprüfung');
        await page.locator('#btn-step1-next').click();
        await page.locator('#btn-world-next').click();
        await page.locator('.country-select-btn[data-country="DE"]').click();
        await page.locator('.club-pick-btn[data-club="fcb"]').evaluate(button => { button.click(); button.click(); });
        const ready = p => p.waitForFunction(() => window.FCM_APP_LOADED && GameState.activeClubId && document.querySelector('#main-viewport').childElementCount, null, { timeout: 90000 });
        await ready(page);
        assert.equal(await page.evaluate(() => getSlotIndex().length), 1);
        assert.ok(await page.evaluate(() => saveGameNow()));
        report.initial = await page.evaluate(() => ({ active: getActiveSlotId(), season: GameState.meta.season,
            bytes: new TextEncoder().encode(storeGet(slotKey(getActiveSlotId()))).length, players: GameState.players.length }));
        const aborted = await page.evaluate(async () => {
            const db = FCMStore.db;
            const transaction = db.transaction.bind(db);
            let fail = true;
            db.transaction = (...args) => {
                const tx = transaction(...args);
                if (args[1] === 'readwrite' && fail) {
                    fail = false;
                    tx.abort();
                }
                return tx;
            };
            const id = getActiveSlotId();
            const saved = storeGet(slotKey(id));
            try {
                const failed = saveSlotAtomic('test-aborted', saved, GameState);
                const followup = saveSlotAtomic('test-success', saved, GameState);
                const results = await Promise.all([failed, followup]);
                const flushed = await storeFlush();
                return { results, flushed, original: storeGet(slotKey(id)) === saved, active: getActiveSlotId(),
                    failedMissing: storeGet(slotKey('test-aborted')) === null && !getSlotIndex().some(s => s.id === 'test-aborted'),
                    successPresent: storeGet(slotKey('test-success')) === saved && getSlotIndex().some(s => s.id === 'test-success') };
            } finally { db.transaction = transaction; }
        });
        assert.deepEqual(aborted, { results: [false, true], flushed: false, original: true,
            active: report.initial.active, failedMissing: true, successPresent: true });
        report.atomicAbort = aborted;
        const corrupt = await page.evaluate(async () => {
            const id = getActiveSlotId();
            const before = storeGet(slotKey(id));
            const state = JSON.parse(before);
            const count = getSlotIndex().length;
            const expected = [];
            expected.push(await importSlotBackup('{"broken"'));
            expected.push(await importSlotBackup(JSON.stringify({ fcmBackup: 999, save: before })));
            const original = state.players[0];
            state.players[0] = state.players[1];
            expected.push(await importSlotBackup(JSON.stringify(state)));
            state.players[0] = original;
            state.statistics.seasons = null;
            expected.push(await importSlotBackup(JSON.stringify(state)));
            return { expected, unchanged: before === storeGet(slotKey(id)) && count === getSlotIndex().length && id === getActiveSlotId() };
        });
        assert.deepEqual(corrupt, { expected: [null, null, null, null], unchanged: true });
        report.invalidImports = corrupt;
        const following = await page.evaluate(async () => {
            const db = FCMStore.db;
            const tx = db.transaction.bind(db);
            db.transaction = (...args) => {
                const transaction = tx(...args);
                if (args[1] === 'readwrite') transaction.abort();
                return transaction;
            };
            GameState.meta.managerName = 'Unveröffentlichter Fortschritt';
            try {
                const saved = await saveGameNow();
                return [saved, JSON.parse(FCMStore.committed[slotKey(getActiveSlotId())]).meta.managerName];
            } finally { db.transaction = tx; }
        });
        assert.deepEqual(following, [false, 'Spielstandsprüfung']);
        const downloadPromise = page.waitForEvent('download');
        await page.evaluate(() => exportCurrentBackup());
        const download = await downloadPromise;
        const file = await download.path();
        const exported = fs.readFileSync(file, 'utf8');
        assert.equal(JSON.parse(exported).fcmBackup, 2);

        const backupContext = await browser.newContext({ serviceWorkers: 'block' });
        const restored = await backupContext.newPage();
        restored.on('pageerror', error => errors.push(error.message));
        // Recreate a blank browser store from the downloaded backup, without populating it from the server.
        await restored.route('**/Data/packs.json*', route => route.fulfill({ json: { packs: [] } }));
        await restored.goto('http://127.0.0.1:8765/start.html');
        await restored.waitForFunction(() => packSync.done && !packSync.running);
        const imported = await restored.evaluate(async text => {
            const id = await importSlotBackup(text);
            return { id, activated: !!id && await setActiveSlotId(id), db: !!storeGet(DB_KEY_NAME) };
        }, exported);
        assert.ok(imported.id && imported.activated && imported.db);
        await restored.goto('http://127.0.0.1:8765/index.html');
        await ready(restored);
        assert.deepEqual(await restored.evaluate(() => [GameState.meta.managerName, GameState.meta.season, GameState.players.length]),
            ['Unveröffentlichter Fortschritt', report.initial.season, report.initial.players]);
        report.exportRestore = { backupBytes: Buffer.byteLength(exported), afterWriteFailure: true, ...imported };
        await page.evaluate(async () => {
            GameState.meta.managerName = 'Spielstandsprüfung';
            await saveGameNow();
            await storeFlush();
        });
        await backupContext.close();

        const fallback = await page.evaluate(async () => {
            const oldMode = FCMStore.mode;
            FCMStore.mode = 'ls';
            const original = Storage.prototype.setItem;
            try {
                localStorage.setItem('test-save', 'letzter gültiger Stand');
                localStorage.setItem('test-index', 'letzter gültiger Index');
                Storage.prototype.setItem = function (key, value) {
                    if (key === 'test-index' && value === 'neuer Index') throw new DOMException('Quota', 'QuotaExceededError');
                    return original.call(this, key, value);
                };
                const result = await storeSetMany([['test-save', 'neuer Stand'], ['test-index', 'neuer Index']]);
                return [result, localStorage.getItem('test-save'), localStorage.getItem('test-index')];
            } finally {
                Storage.prototype.setItem = original;
                localStorage.removeItem('test-save');
                localStorage.removeItem('test-index');
                FCMStore.mode = oldMode;
            }
        });
        assert.deepEqual(fallback, [false, 'letzter gültiger Stand', 'letzter gültiger Index']);
        report.fallbackQuota = fallback;

        await page.evaluate(async () => {
            const id = getActiveSlotId();
            const original = storeGet(slotKey(id));
            await storeSet('fcm155-original-test', original);
            await storeSet(slotKey(id), '{"invalid":');
            await storeFlush();
        });
        await page.reload();
        await page.waitForURL('**/start.html');
        await page.waitForFunction(() => packSync.done && !packSync.running);
        assert.ok(await page.evaluate(() => storeGet(slotKey(getActiveSlotId())) === '{"invalid":'));
        const restoredSlot = await page.evaluate(async () => {
            const id = getActiveSlotId();
            return storeSet(slotKey(id), storeGet('fcm155-original-test'));
        });
        assert.equal(restoredSlot, true);
        await page.goto('http://127.0.0.1:8765/index.html');
        await ready(page);
        assert.equal(await page.evaluate(() => GameState.meta.managerName), 'Spielstandsprüfung');
        report.corruptReloadAndRecovery = true;
        assert.deepEqual(errors, []);
        report.passed = true;
    } finally {
        fs.mkdirSync('report', { recursive: true });
        fs.writeFileSync('report/storage.json', JSON.stringify(report, null, 2));
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
