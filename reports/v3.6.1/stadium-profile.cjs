const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');

const engine = process.argv[2] || 'chromium';
(async () => {
  const browser = engine === 'webkit' ? await webkit.launch() :
    await chromium.launch({executablePath: '/usr/bin/chromium'});
  try {
    const context = await browser.newContext({viewport: {width: 390, height: 844}, serviceWorkers: 'block'});
    const page = await context.newPage();
    await page.goto((process.env.BASE || 'http://127.0.0.1:3600/') + 'test-v3601/');
    await page.waitForSelector('[data-action=career]');
    const models = await page.evaluate(async () => {
      const {createStadiumScene} = await import('./stadium-scene.js');
      const canvas = document.createElement('canvas');
      canvas.width = 700;
      canvas.height = 438;
      return [3200, 9000, 24000, 40500, 75000, 80000, 110000].map(capacity => {
        const facilities = {capacity, roof: false, standing: Math.round(capacity * 0.2), vipLevel: 0};
        const stadium = {facilities, project: null, colors: ['#348aac']};
        const draw = createStadiumScene(canvas, stadium);
        draw(0);
        const initial = canvas.toDataURL();
        draw(0, true);
        const roof = canvas.toDataURL() !== initial;
        const variant = createStadiumScene(canvas, {...stadium, facilities: {...facilities, standing: 0, vipLevel: 2},
          project: {title: 'Ausbau'}});
        variant(0);
        const altered = canvas.toDataURL() !== initial;
        const durations = [];
        for (let frame = 0; frame < 60; frame++) {
          const start = performance.now();
          draw(frame / 30);
          durations.push(performance.now() - start);
        }
        durations.sort((a, b) => a - b);
        return {capacity, roof, altered, p50: durations[30], p95: durations[56]};
      });
    });
    assert(models.every(model => model.roof && model.altered));

    await page.evaluate(async () => {
      const {core} = await import('./kernel.js');
      const draft = core.prepare(0);
      await draft.create('Stadionprofil', ['DE'], 'DE', draft.leagues('DE')[0].clubs[0].id);
      location.hash = 'stadium';
    });
    const cdp = engine === 'chromium' ? await context.newCDPSession(page) : null;
    const memory = async () => {
      if (!cdp) return null;
      await cdp.send('HeapProfiler.collectGarbage');
      return {heap: (await cdp.send('Runtime.getHeapUsage')).usedSize,
        nodes: (await cdp.send('Memory.getDOMCounters')).nodes};
    };
    const cycles = async count => {
      for (let i = 0; i < count; i++) {
        await page.locator('[data-action="club:stadium-view:"]').click();
        await page.locator('[data-rotate]').click();
        await page.locator('#dialog header button').click();
      }
    };
    await cycles(5);
    const before = await memory();
    await cycles(50);
    const after = await memory();
    assert.equal(await page.locator('dialog[open]').count(), 0);
    if (cdp) {
      assert(after.heap - before.heap < 4 * 1024 * 1024);
      assert(after.nodes - before.nodes < 150);
    }
    console.log(JSON.stringify({engine, models, cycles: 55, before, after}));
  } finally {
    await browser.close();
  }
})().catch(error => {console.error(error); process.exitCode = 1;});
