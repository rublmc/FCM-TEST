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
        const contrast = await page.evaluate(() => {
            const css = getComputedStyle(document.documentElement);
            function luminance(value) {
                const components = value.trim().slice(1).match(/../g).map(c=>parseInt(c,16)/255);
                return components.map((v,i)=>(v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4))*[.2126,.7152,.0722][i]).reduce((a,b)=>a+b,0);
            }
            const background = luminance(css.getPropertyValue('--ui-surface'));
            return ['--ui-ink','--ui-muted','--accent-red','--accent-gold','--ic-green2'].map(key=>{
                const fg=luminance(css.getPropertyValue(key));
                return [key,(Math.max(fg,background)+.05)/(Math.min(fg,background)+.05)];
            });
        });
        assert.ok(contrast.every(([,value])=>value>=4.5));
        fs.mkdirSync('reports/v1.58.0/regression-screenshots',{recursive:true});
        const views = ['menu','office','squad','tactics','market','inbox','finance','admin'];
        for (const width of [320,375,390,430,768,1440]) {
            await page.setViewportSize({width,height:width>500?900:844});
            for (const view of views) {
                await page.evaluate(v => v==='market' ? openNavigationItem(v) : v==='squad' ? openNavigationItem(v) : switchToView(v),view);
                const geometry = await page.evaluate(() => ({width:innerWidth, document:document.documentElement.scrollWidth,
                    panel:document.querySelector('#main-viewport').scrollWidth, available:document.querySelector('#main-viewport').clientWidth}));
                assert.ok(geometry.document<=geometry.width+1 && geometry.panel<=geometry.available+1, JSON.stringify({view,...geometry}));
                result.push({view,...geometry});
                if ([320,390,768,1440].includes(width)) await page.screenshot({path:'reports/v1.58.0/regression-screenshots/'+view+'-'+width+'.png'});
            }
        }
        const routes = ['training','deals','youth','scout','contracts','sponsors','stadium','staff','profile','jobs','titles','league','cups','intl','statistics','chronicle','calendar','life'];
        for (const view of routes) await page.evaluate(v=>openNavigationItem(v),view);
        await page.evaluate(() => { switchToView('menu'); openNavigationItem('calendar'); goBack(); });
        assert.equal(await page.evaluate(()=>UI.currentView),'menu');
        await page.evaluate(() => { selectTheme('win31'); switchToView('menu'); });
        assert.equal(await page.locator('html').getAttribute('data-theme'),'win31');
        assert.deepEqual(errors,[]);
        fs.writeFileSync('reports/v1.58.0/baseline-navigation.json',JSON.stringify({passed:true,checks:result,contrast,routes},null,2));
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
