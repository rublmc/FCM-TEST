const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
    const context = await browser.newContext({locale:'de-DE', serviceWorkers:'block', viewport:{width:390,height:844}, isMobile:true, hasTouch:true});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', d => d.accept());
    try {
        await page.goto('http://127.0.0.1:8765/start.html');
        await page.waitForFunction(() => packSync.done && !packSync.running);
        assert.equal(await page.evaluate(() => Object.keys(GameState.leagues).length),37);
        await page.locator('#btn-new-game').click();
        await page.locator('#input-manager-name').fill('Testmanager');
        await page.locator('#btn-step1-next').click();
        await page.locator('#btn-world-next').click();
        await page.locator('.country-select-btn[data-country="DE"]').click();
        await page.locator('.club-pick-btn[data-club="fcb"]').click();
        const ready = () => page.waitForFunction(() => window.FCM_APP_LOADED && GameState.activeClubId && document.querySelector('#main-viewport').childElementCount);
        await ready();
        await page.evaluate(() => { selectTheme('modern-dark'); switchToView('menu'); });
        assert.equal(await page.locator('.menu-section').count(),5);
        assert.equal(await page.locator('.menu-section[open]').count(),2);
        await page.locator('[data-menu-group="club"] summary').click();
        await page.locator('[data-mview="staff"]').click();
        assert.equal(await page.evaluate(() => UI.contractsSubTab),'staff');
        await page.evaluate(() => switchToView('menu'));
        assert.equal(await page.locator('[data-menu-group="club"]').getAttribute('open'),'');
        await page.locator('[data-mview="market"]').click();
        await page.locator('#market-name-search').fill('Müller');
        await page.waitForFunction(() => getSetting('marketPreferences')?.marketNameSearch === 'Müller');
        await page.reload();
        await ready();
        await page.evaluate(() => openNavigationItem('market'));
        assert.equal(await page.locator('#market-name-search').inputValue(),'Müller');
        assert.equal(await page.locator('html').getAttribute('data-theme'),'modern-dark');
        const result = [];
        fs.mkdirSync('reports/screenshots',{recursive:true});
        const views = ['menu','office','squad','tactics','market','inbox','finance','admin'];
        for (const width of [320,375,390,430,768,1440]) {
            await page.setViewportSize({width,height:width>500?900:844});
            for (const view of views) {
                await page.evaluate(v => v==='market' ? openNavigationItem(v) : v==='squad' ? openNavigationItem(v) : switchToView(v),view);
                const geometry = await page.evaluate(() => ({width:innerWidth, document:document.documentElement.scrollWidth,
                    panel:document.querySelector('#main-viewport').scrollWidth, available:document.querySelector('#main-viewport').clientWidth}));
                assert.ok(geometry.document<=geometry.width+1, JSON.stringify({view,...geometry}));
                result.push({view,...geometry});
                if ([320,390,768,1440].includes(width)) await page.screenshot({path:'reports/screenshots/'+view+'-'+width+'.png'});
            }
        }
        await page.evaluate(() => { selectTheme('win31'); switchToView('menu'); });
        assert.equal(await page.locator('html').getAttribute('data-theme'),'win31');
        assert.deepEqual(errors,[]);
        fs.writeFileSync('reports/browser.json',JSON.stringify({passed:true,checks:result},null,2));
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
