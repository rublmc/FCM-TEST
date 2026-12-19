const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, devices } = require('playwright');

const versions = [
    ['2.2.0', process.env.FCM_BEFORE || 'http://127.0.0.1:3000/test-v2200'],
    ['2.2.1', process.env.FCM_URL || 'http://127.0.0.1:3000/test-v2210'],
];
const target = 'reports/v2.2.1/comparison';

(async () => {
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    const checks = [];
    try {
        for (const [version, url] of versions) {
            const page = await browser.newPage({...devices['iPhone 13']});
            const errors = [];
            page.on('pageerror', error => errors.push(error.message));
            await page.addInitScript(() => {
                let state = 22127;
                Math.random = () => ((state = (Math.imul(state,1664525)+1013904223)>>>0) / 4294967296);
            });
            await page.goto(url+'/start.html');
            await page.locator('#btn-new-game').click();
            await page.locator('[data-career-db="fictional"]').click();
            await page.locator('#input-manager-name').fill('Michi');
            await page.locator('#btn-step1-next').click();
            await page.locator('#btn-world-next').click();
            await page.locator('.country-select-btn[data-country="DE"]').click();
            await page.locator('.club-pick-btn[data-club="fiction-bl1-1"]').click();
            await page.waitForFunction(version => window.FCM_APP_LOADED && GAME_VERSION===version &&
                document.querySelector('#main-viewport').childElementCount, version);
            await page.evaluate(() => {
                setSetting('sound',false);
                setSetting('preTalk',false);
                GameState.meta.phase = 'season';
                ensureAllSchedulesInitialized();
                autoPickBestLineup(false);
                renderHeader();
            });
            await fs.mkdir(target+'/'+version,{recursive:true});
            const capture = async (label, mode, width) => {
                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth >
                    document.documentElement.clientWidth+1), false, label);
                const overflow = await page.locator('#main-viewport').evaluate(el=>el.scrollWidth-el.clientWidth);
                assert.ok(overflow<=1, `${version} ${label} ${mode} ${width}: ${overflow}px Überstand`);
                const invalidImages = await page.locator('#main-viewport img').evaluateAll(nodes =>
                    nodes.filter(node => node.complete && node.naturalWidth===0).map(node=>node.getAttribute('src')));
                assert.deepEqual(invalidImages, []);
                await page.screenshot({path:`${target}/${version}/${label}-${mode}-${width}.png`,scale:'css'});
                checks.push({version,label,mode,width,overflow});
            };
            for (const width of [390,402]) {
                await page.setViewportSize({width,height:844});
                for (const mode of ['light','dark']) {
                    await page.evaluate(mode=>setFreshMode(mode),mode);
                    for (const [label,route] of [['zentrale','today'],['kader','squad'],['taktik','tactics'],
                        ['transfers','market'],['einstellungen','settings']]) {
                        await page.evaluate(route=>openNavigationItem(route),route);
                        await capture(label,mode,width);
                    }
                }
            }
            await page.evaluate(() => {
                const opp = Object.values(GameState.clubs).find(c=>c.id!==GameState.activeClubId&&c.leagueId==='bl1');
                startLiveSession({mode:'friendly',booking:{venue:'home',oppClubId:opp.id},date:getCurrentGameDate(),breakKey:'pre',week:1});
                stopLiveTickerTimer();
            });
            for (const width of [390,402]) {
                await page.setViewportSize({width,height:844});
                for (const mode of ['light','dark']) {
                    await page.evaluate(({mode,version})=>{
                        setFreshMode(mode);
                        Object.assign(liveMatchState,{phase:'FIRST_HALF',minute:12,isPaused:true,activeSubTab:'ticker'});
                        renderView('liveticker');
                        document.getElementById('main-viewport').scrollTop=0;
                    },{mode,version});
                    await capture('live',mode,width);
                    await page.evaluate(version=>{
                        Object.assign(liveMatchState,{phase:'HALFTIME',minute:45,activeSubTab:version==='2.2.1'?'overview':'ticker',teamTalkApplied:false});
                        renderView('liveticker');
                        document.getElementById('main-viewport').scrollTop=0;
                    },version);
                    await capture('halbzeit',mode,width);
                }
            }
            assert.deepEqual(errors,[]);
            await page.close();
        }
        await fs.writeFile(target+'/checks.json',JSON.stringify(checks,null,2)+'\n');
        console.log(checks.length,'vergleichbare Browseraufnahmen');
    } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
