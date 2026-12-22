const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const engine=process.argv[2]||'chromium';
(async()=>{
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const page=await browser.newPage({viewport:{width:320,height:680}});
    await page.goto((process.env.BASE||'http://127.0.0.1:3600/')+'test-v3601/');
    await page.waitForSelector('[data-action=career]');
    const test=await page.evaluate(async()=>{
      const {core}=await import('./kernel.js');
      const {compactEuro}=await import('./ui.js');
      const {contractTerm}=await import('./contracts-display.js');
      const d=core.prepare(0);
      await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
      return {
        currency:[750000,3799000,394740000,1179400000,-999500].map(compactEuro),
        contracts:[[2030,'2027-04-04'],[2027,'2027-06-02'],[2027,'2027-06-30'],[2027,'2027-07-01'],
          [2028,'2028-02-29'],[2028,'2028-05-30']].map(([year,day])=>contractTerm(year,day).text)
      };
    });
    assert.deepEqual(test.currency,['750 Tsd. €','3,80 Mio. €','394,74 Mio. €','1,18 Mrd. €','-1 Mio. €']);
    assert.deepEqual(test.contracts,['3 J. 2 M.','28 Tage','Läuft heute aus','Abgelaufen','4 Monate','1 Monat']);
    const go=async route=>{await page.evaluate(r=>location.hash=r,route);await page.waitForSelector(`[data-route="${route}"] #content>*`);};
    const overflow=async()=>{
      const over=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('.panel,.data-table,.data-table td')]
        .filter(n=>n.clientWidth&&n.scrollWidth-n.clientWidth>2).map(n=>n.className||n.tagName));
      assert.deepEqual(over,[]);
    };
    await go('home');
    assert(await page.locator('.standings-crest [role=img][aria-label]').count());
    assert.equal((await page.locator('.standings-crest').first().innerText()).trim(),'');
    await go('squad');
    assert(await page.locator('.table-roster .nat-flag').count());
    assert(await page.locator('.table-roster tbody tr').first().evaluate(r=>r.getBoundingClientRect().height<70));
    await overflow();
    await page.locator('[data-action="tab:1"]').click();
    assert(await page.locator('.contract-term[title^="Vertragsende"]').count());
    await overflow();
    await go('training');
    await page.locator('[data-action="tab:2"]').click();
    assert(await page.locator('.table-training .nat-flag').count());
    assert.equal(await page.locator('.table-training tbody tr:first-child td').count(),9);
    await overflow();
    await go('tactics');
    assert.equal(await page.locator('text=Standardformation').count(),0);
    await page.locator('[data-action="tab:1"]').click();
    assert.equal(await page.locator('text=Taktikvorlagen').count(),0);
    console.log(engine,'Geld, Kalendergrenzen, Wappen, Kader, Verträge, Trainingswerte und Taktikoberfläche geprüft');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
