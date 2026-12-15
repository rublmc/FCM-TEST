const { createServer } = require('node:https');
const { readFile, mkdir, writeFile } = require('node:fs/promises');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
(async () => {
    const mime = { '.js': 'application/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json' };
    const root = path.resolve('source');
    const server = createServer({ key: await readFile('tmp-tls/key.pem'), cert: await readFile('tmp-tls/cert.pem') }, async (request, response) => {
        const name = path.resolve(root, '.' + new URL(request.url, 'https://127.0.0.1').pathname);
        if (!name.startsWith(root + path.sep)) return response.writeHead(404).end();
        try { const body = await readFile(name); response.writeHead(200, { 'Content-Type': mime[path.extname(name)] || 'application/octet-stream' }).end(body); }
        catch { response.writeHead(404).end(); }
    });
    try {
        await new Promise(resolve => server.listen(8775, '127.0.0.1', resolve));
        const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--ignore-certificate-errors'] });
        try {
            const context = await browser.newContext({ ignoreHTTPSErrors: true });
            const page = await context.newPage();
            await page.addInitScript(async () => { if (!sessionStorage.getItem('old-cache-seeded')) { sessionStorage.setItem('old-cache-seeded','true'); await caches.open('fcm-shell-'+location.origin+'/-1550'); } });
            await page.goto('https://127.0.0.1:8775/start.html');
            await page.waitForFunction(() => navigator.serviceWorker.controller);
            const states = await page.evaluate(async () => {
                const keys = await caches.keys();
                const current = keys.find(key => key.endsWith('-1560'));
                const cache = current && await caches.open(current);
                return { keys, assets: cache ? (await cache.keys()).map(request => new URL(request.url).pathname+new URL(request.url).search) : [] };
            });
            assert.ok(states.keys.every(key => !key.endsWith('-1550')));
            assert.ok(['/start.html','/index.html','/setup.js?v=59.0','/engine.js?v=59.0','/appearance.js?v=59.0','/style.css?v=59.0','/interface.css?v=59.0'].every(file => states.assets.includes(file)));
            await page.waitForFunction(() => packSync.done && !packSync.running, null, { timeout: 90000 });
            await page.locator('#btn-new-game').click();
            await page.locator('#input-manager-name').fill('Offlineprüfung');
            await page.locator('#btn-step1-next').click();
            await page.locator('#btn-world-next').click();
            await page.locator('.country-select-btn[data-country="DE"]').click();
            await page.locator('.club-pick-btn[data-club="fcb"]').click();
            const ready = () => page.waitForFunction(() => window.FCM_APP_LOADED && GameState.activeClubId && document.querySelector('#main-viewport').childElementCount, null, { timeout: 90000 });
            await ready();
            assert.ok(await page.evaluate(() => saveGameNow()));
            await context.setOffline(true);
            await page.reload();
            await ready();
            assert.equal(await page.evaluate(() => GameState.meta.managerName), 'Offlineprüfung');
            await page.goto('https://127.0.0.1:8775/start.html');
            await page.waitForFunction(() => document.getElementById('setup-version')?.textContent === 'v1.56.0');
            await mkdir('report', { recursive: true });
            await writeFile('report/sw-check.json', JSON.stringify({ passed: true, secureContext: true, installed: true,
                offlineReload: true, savedCareerLoaded: true, ...states }, null, 2));

        } finally { await browser.close(); }
    } finally { server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
