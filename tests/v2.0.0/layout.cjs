const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium, webkit } = require('playwright');

const base = process.env.FCM_URL || 'http://127.0.0.1:3000/test-v2000';
const report = 'reports/v2.0.0';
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
    const target = await next.evaluate(grip=>grip.closest('[data-layout-section]').dataset.layoutSection);
    const indicator = page.locator(`[data-layout-section="${target}"].fcm-layout-drop-before`);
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
    fs.mkdirSync(report,{recursive:true});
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
        await move('lineup','down').click();
        assert.notDeepEqual(await order('tactics'),initial);
        assert.equal(await snapshot(),originalTactics);
        await button('cancel').click();
        assert.deepEqual(await order('tactics'),initial);
        await button('edit').click();
        await move('lineup','drag').press('ArrowDown');
        const personalized = await order('tactics');
        assert.notDeepEqual(personalized,initial);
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

        await button('edit').click();
        await reorder(page,move('pressing','drag'),move('approach','drag'));
        const dragged=await order('tactics');
        assert.ok(dragged.indexOf('pressing')<dragged.indexOf('approach'));
        await button('cancel').click();
        assert.deepEqual(await order('tactics'),initial);
        if (name==='chromium') {
            await button('edit').click();
            await reorder(page,move('pressing','drag'),move('approach','drag'),true);
            const touchOrder=await order('tactics');
            assert.ok(touchOrder.indexOf('pressing')<touchOrder.indexOf('approach'));
            await button('cancel').click();
        }
        assert.deepEqual(errors,[]);
        fs.writeFileSync(report+'/layout-'+name+'.json',JSON.stringify({passed:true,formation:true,move:true,save:true,cancel:true,reset:true,fold:true,playerSwap:true,mouseDrag:true,touchDrag:name==='chromium'},null,2));
    } finally { await browser.close(); }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
