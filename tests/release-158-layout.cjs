const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium, webkit } = require('playwright');

const base = process.env.FCM_URL || 'http://127.0.0.1:8765';
const report = 'reports/v1.58.0';
const engine = process.env.FCM_BROWSER === 'webkit' ? webkit : chromium;
const root = name => `[data-layout-region="${name}"]`;
const section = name => `[data-layout-section="${name}"]`;
const command = name => `[data-layout-command="${name}"]`;

async function ready(page) {
    await page.waitForFunction(() => window.FCM_APP_LOADED && GameState.activeClubId && document.querySelector('#main-viewport').childElementCount);
}

async function newCareer(page) {
    await page.goto(base+'/start.html');
    await page.waitForFunction(() => packSync.done && !packSync.running, null, {timeout: 90000});
    assert.equal(await page.evaluate(() => Object.keys(GameState.leagues).length),37);
    await page.locator('#btn-new-game').click();
    await page.locator('#input-manager-name').fill('Layout-Prüfung');
    await page.locator('#btn-step1-next').click();
    await page.locator('#btn-world-next').click();
    await page.locator('.country-select-btn[data-country="DE"]').click();
    await page.locator('.club-pick-btn[data-club="fcb"]').click();
    await ready(page);
}

async function reorder(page, first, next, touch = false) {
    await first.scrollIntoViewIfNeeded();
    await next.evaluate(grip=>{
        const viewport=document.querySelector('#main-viewport');
        const toolbar=document.querySelector('.fcm-layout-editing-toolbar');
        viewport.scrollTop+=grip.getBoundingClientRect().top-viewport.getBoundingClientRect().top-toolbar.offsetHeight-44;
    });
    const from = await first.boundingBox();
    const to = await next.boundingBox();
    assert.ok(from && to);
    const start = {x:Math.round(from.x+from.width/2),y:Math.round(from.y+from.height/2)};
    const end = {x:start.x,y:Math.round(to.y+to.height/2)};
    const target = await next.evaluate(grip=>grip.closest('[data-layout-tile]').dataset.layoutTile);
    const indicator = page.locator(`[data-layout-tile="${target}"].fcm-layout-drop-before`);
    if (touch) {
        const cdp = await page.context().newCDPSession(page);
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});
        for (const step of [.25,.5,.75,1]) {
            await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:end.x,y:Math.round(start.y+(end.y-start.y)*step)}]});
        }
        await indicator.waitFor({state:'visible',timeout:5000});
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await cdp.detach();
    } else {
        await page.mouse.move(start.x,start.y);
        await page.mouse.down();
        await page.mouse.move(end.x,end.y,{steps:10});
        await indicator.waitFor({state:'visible',timeout:5000});
        await page.mouse.up();
    }
}

async function main() {
    const name = engine.name();
    fs.mkdirSync(report+'/screenshots',{recursive:true});
    const browser = await engine.launch(name==='chromium' ? {executablePath:process.env.CHROMIUM_PATH} : {});
    try {
        const context = await browser.newContext({locale:'de-DE',viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
        const page = await context.newPage();
        page.setDefaultTimeout(20000);
        const errors = [];
        page.on('pageerror',error=>errors.push(error.message));
        page.on('dialog',dialog=>dialog.accept());
        const go = route=>page.evaluate(route=>route==='office' ? openOfficeTab('office') : openNavigationItem(route),route);
        const order = region=>page.locator(root(region)+' > [data-layout-section]').evaluateAll(nodes=>nodes.map(node=>node.dataset.layoutSection));
        const button = action=>page.locator('.fcm-layout-toolbar '+command(action));
        const move = (id,action)=>page.locator(section(id)+' > .fcm-layout-handlebar '+command(action));
        await newCareer(page);
        await go('tactics');
        const initial = await order('tactics');
        assert.ok(initial.includes('lineup') && initial.includes('pressing') && initial.includes('philosophy'),JSON.stringify(initial));
        const lineup = page.locator(section('lineup'));
        assert.equal(await lineup.locator('.pitch-board').count(),1);
        assert.ok(await lineup.locator('[data-zone="bench"]').count()>0);
        assert.ok(await lineup.locator('[data-zone="stands"]').count()>0);
        const snapshot = () => page.evaluate(() => JSON.stringify(GameState.tactics));
        const originalTactics = await snapshot();
        assert.equal(await page.locator('.fcm-layout-handlebar').count(),0);
        await button('edit').click();
        assert.equal(await lineup.locator('.fcm-layout-content').evaluate(node=>node.inert),true);
        await move('lineup','up').click();
        assert.notDeepEqual(await order('tactics'),initial);
        assert.equal(await snapshot(),originalTactics);
        await button('cancel').click();
        assert.deepEqual(await order('tactics'),initial);
        await button('edit').click();
        await move('lineup','drag').press('ArrowUp');
        const personalized = await order('tactics');
        assert.notDeepEqual(personalized,initial);
        if (name==='chromium') await page.screenshot({path:report+'/screenshots/taktik-bearbeitung-retro-390.png'});
        await button('save').click();
        assert.equal(await snapshot(),originalTactics);
        assert.equal(await lineup.locator('.fcm-layout-content').evaluate(node=>node.inert),false);
        await go('office');
        await go('tactics');
        assert.deepEqual(await order('tactics'),personalized);
        const chemistry = page.locator(section('chemistry')+' '+command('fold'));
        await chemistry.click();
        assert.equal(await chemistry.getAttribute('aria-expanded'),'false');
        await page.reload();
        await ready(page);
        await go('tactics');
        assert.deepEqual(await order('tactics'),personalized);
        assert.equal(await chemistry.getAttribute('aria-expanded'),'false');
        await chemistry.click();
        assert.equal(await chemistry.getAttribute('aria-expanded'),'true');
        await button('edit').click();
        await button('reset').click();
        assert.deepEqual(await order('tactics'),initial);
        await button('save').click();
        await go('office');
        await go('tactics');
        assert.deepEqual(await order('tactics'),initial);
        const firstPlayer = lineup.locator('[data-zone="pitch"][data-index="1"]');
        const secondPlayer = lineup.locator('[data-zone="pitch"][data-index="2"]');
        const firstId = await firstPlayer.getAttribute('data-playerid');
        const secondId = await secondPlayer.getAttribute('data-playerid');
        assert.ok(firstId && secondId && firstId!==secondId);
        await firstPlayer.tap();
        await secondPlayer.tap();
        assert.equal(await firstPlayer.getAttribute('data-playerid'),secondId);
        assert.equal(await secondPlayer.getAttribute('data-playerid'),firstId);
        await firstPlayer.tap();
        await secondPlayer.tap();
        assert.equal(await snapshot(),originalTactics);
        await page.locator('#btn-edit-formation').click();
        assert.equal(await button('edit').isDisabled(),true);
        await page.locator('#btn-edit-formation').click();

        await page.evaluate(()=>selectTheme('modern-dark'));
        await go('menu');
        const defaultMenu = await order('menu');
        const menuItems = page.locator('[data-layout-tile]');
        const defaultItems = await menuItems.count();
        await button('edit').click();
        const firstGrip = move('team','drag');
        await firstGrip.scrollIntoViewIfNeeded();
        // Move at the viewport edge to exercise pointer capture and auto-scroll.
        const gripBox = await firstGrip.boundingBox();
        const viewport = page.locator('#main-viewport');
        const viewportBox = await viewport.boundingBox();
        const beforeScroll = await viewport.evaluate(el=>el.scrollTop);
        await page.mouse.move(gripBox.x+20,gripBox.y+20);
        await page.mouse.down();
        await page.mouse.move(gripBox.x+20,viewportBox.y+viewportBox.height-3,{steps:8});
        await page.waitForFunction(before=>document.querySelector('#main-viewport').scrollTop>before+10,beforeScroll);
        await page.locator('.fcm-layout-drop-before,.fcm-layout-drop-after').waitFor({state:'visible'});
        await page.mouse.up();
        await button('cancel').click();
        assert.deepEqual(await order('menu'),defaultMenu);
        await button('edit').click();
        if (name==='chromium') await page.screenshot({path:report+'/screenshots/menue-bearbeitung-dark-390.png'});
        await move('planning','up').click();
        const tile = page.locator('[data-layout-tile="market"]');
        const planning = page.locator('[data-menu-group="planning"] .menu-grid');
        // Two adjacent tiles exercise pointer dragging without depending on the viewport edge.
        const a = planning.locator('[data-layout-tile]').nth(1);
        const b = planning.locator('[data-layout-tile]').nth(0);
        const drag = item=>item.locator('.fcm-layout-handlebar '+command('drag'));
        const bId = await b.getAttribute('data-layout-tile');
        await reorder(page,drag(a),drag(b),name==='chromium');
        assert.notEqual(await planning.locator('[data-layout-tile]').first().getAttribute('data-layout-tile'),bId);
        await tile.locator('select').selectOption('team');
        assert.equal(await tile.evaluate(node=>node.closest('[data-menu-group]').dataset.menuGroup),'team');
        await button('save').click();
        await go('office');
        await go('menu');
        assert.equal((await order('menu'))[0],'planning');
        assert.equal(await tile.evaluate(node=>node.closest('[data-menu-group]').dataset.menuGroup),'team');
        assert.equal(await menuItems.count(),defaultItems);
        await tile.locator('button').click();
        assert.equal(await page.evaluate(()=>UI.squadSubTab),'market');

        await go('settings');
        const density = page.locator('#fcm-layout-density');
        await density.selectOption('compact');
        const shortcuts = () => page.locator('.bmh-nav button').evaluateAll(nodes=>nodes.map(node=>node.dataset.view));
        const initialDock = await shortcuts();
        await page.locator('[data-shortcut-move="0:1"]').click();
        assert.deepEqual((await shortcuts()).slice(0,4),['menu','office',initialDock[3],initialDock[2]]);
        await page.locator('[data-shortcut-position="2"]').selectOption('finance');
        assert.equal((await shortcuts())[4],'finance');
        const changedDock = await shortcuts();
        await page.evaluate(async () => { if (!await saveGameNow()) throw Error('Speicherung fehlgeschlagen'); });
        await page.reload();
        await ready(page);
        assert.deepEqual(await shortcuts(),changedDock);
        assert.equal(await page.locator('html').getAttribute('data-layout-density'),'compact');
        await go('settings');
        await page.locator('#fcm-layout-view').selectOption('menu');
        await page.locator('#fcm-layout-reset-view').click();
        await go('menu');
        assert.deepEqual(await order('menu'),defaultMenu);
        assert.equal(await tile.evaluate(node=>node.closest('[data-menu-group]').dataset.menuGroup),'planning');
        await go('settings');
        await page.locator('#fcm-layout-reset-all').click();
        assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('fcm-manager-layout-v1')).views),{});
        assert.deepEqual(await shortcuts(),initialDock);
        const merged = await page.evaluate(()=>ManagerLayout.layoutOrder(['first','new','last'],['last','gone','first','last','@invalid']));
        assert.deepEqual(merged,['new','last','first']);
        await page.evaluate(()=>localStorage.setItem('fcm-manager-layout-v1','{corrupt'));
        await page.reload();
        await ready(page);
        assert.equal(await page.locator('html').getAttribute('data-layout-density'),'normal');

        const geometry = [];
        const coverage = {menu:'menu',office:'office',tactics:'tactics',squad:'roster',market:'market',deals:'deals',training:'training',finance:'finance',stadium:'stadium',settings:'administration',statistics:'statistics',youth:'youth'};
        for (const theme of ['win31','modern-dark']) {
            for (const size of ['normal','compact']) {
                await page.evaluate(theme=>selectTheme(theme),theme);
                await go('settings');
                await density.selectOption(size);
                for (const [width,height] of [[320,720],[375,812],[390,844],[430,932],[844,390],[768,1024],[1440,900]]) {
                    await page.setViewportSize({width,height});
                    for (const [route,region] of Object.entries(coverage)) {
                        await go(route);
                        const measured = await page.evaluate(region=>{
                            const panel=document.querySelector('#main-viewport');
                            const grid=panel.querySelector(`[data-layout-region="${region}"]`);
                            if (!grid) return {missing:region, current:UI.currentView};
                            const blocks=[...grid.querySelectorAll(':scope > [data-layout-section]')];
                            return {outer:document.documentElement.scrollWidth,inner:innerWidth,panel:panel.scrollWidth,available:panel.clientWidth,
                                blocks:blocks.map(block=>block.dataset.layoutSection),columns:getComputedStyle(grid).gridTemplateColumns,
                                clipped:blocks.filter(block=>block.clientWidth && block.scrollWidth>block.clientWidth+1).map(block=>block.dataset.layoutSection)};
                        },region);
                        assert.ok(measured.blocks?.length>=2 && measured.outer<=width+1 && measured.panel<=measured.available+1 && measured.clipped.length===0,
                            JSON.stringify({theme,size,width,height,route,...measured}));
                        assert.equal(new Set(measured.blocks).size,measured.blocks.length);
                        geometry.push({theme,size,width,height,route,...measured});
                        if (name==='chromium' && (width===390 || width===1440) && ['menu','office','tactics','finance','settings'].includes(route))
                            await page.screenshot({path:`${report}/screenshots/${route}-${theme}-${size}-${width}.png`,animations:'disabled'});
                    }
                }
            }
        }
        assert.deepEqual(errors,[]);
        fs.writeFileSync(`${report}/layout-${name}.json`,JSON.stringify({passed:true,geometry,mouse:true,touch:name==='chromium',keyboard:true,edgeScroll:true,playerSwap:true,saveCancelReset:true,foldAfterReload:true,menuAcrossGroups:true,dockAfterReload:true,corruptPreferences:true},null,2));
    } finally { await browser.close(); }
}

main().catch(error=>{console.error(error);process.exitCode=1;});
