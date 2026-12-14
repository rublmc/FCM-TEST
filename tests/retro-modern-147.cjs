const { chromium, devices } = require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const patch=fs.readFileSync('candidates/v1.47.0-a/retro-modern.css','utf8');
(async()=>{
  fs.mkdirSync('report/screenshots',{recursive:true});
  const browser=await chromium.launch();
  const report={source:'8cecd344ad656543eeffa704a85c5459854cd070',scope:'UI-only CSS preview; classic palette is a CSS fallback, not an available theme setting',views:[]};
  const screens=[{width:320,height:700},{width:390,height:844},{width:1024,height:850}];
  const views=['menu','office','finance','calendar','training','squad','tactics','contracts','sponsors','stadium','league','cups','trainer','intl','chronicle','admin'];
  try{
    const page=await browser.newPage({...devices['iPhone 13'],locale:'de-DE'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('dialog',d=>{console.log('Dialog:',d.message());return d.dismiss();});
    await page.route('**/Data/packs.json*',async route=>{
      const response=await route.fetch(),manifest=await response.json();
      manifest.packs=manifest.packs.filter(p=>p.file==='update_de_bl1_bl2_bl3.json');
      await route.fulfill({response,json:manifest});
    });
    await page.goto('http://127.0.0.1:8765/start.html');
    await page.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:120000});
    await page.locator('#btn-new-game').click();
    await page.locator('#input-manager-name').fill('Retro UI Test');
    await page.locator('#btn-step1-next').click();
    await page.locator('#btn-world-next').click();
    await page.locator('.country-select-btn[data-country="DE"]').click();
    await page.locator('.club-pick-btn[data-club="fcb"]').click();
    await page.waitForURL('**/index.html',{timeout:120000});
    await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:120000});
    const snapshot=()=>page.evaluate(()=>({season:GameState.meta.season,club:GameState.activeClubId,manager:GameState.meta.managerName,players:GameState.players.length,budget:GameState.clubs[GameState.activeClubId].budget}));
    const before=await snapshot();
    const inspect=()=>page.evaluate(()=>{
      const vp=document.getElementById('main-viewport');
      const cards=[...vp.querySelectorAll('.menu-tile,.bmh-box,.kpi-card,.dash-card,.sponsor-card,.calendar-week-card,.career-station,.player-card')].filter(el=>el.getClientRects().length);
      return {viewport:vp.clientWidth,scrollWidth:vp.scrollWidth,overflow:Math.max(0,vp.scrollWidth-vp.clientWidth),bodyOverflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),cards:cards.length,rounded:cards.filter(el=>getComputedStyle(el).borderTopLeftRadius==='5px').length,buttons:vp.querySelectorAll('button').length};
    });
    for(const theme of ['win31','classic']){
      for(const size of screens){
        await page.setViewportSize(size);
        await page.evaluate(t=>document.documentElement.setAttribute('data-theme',t),theme);
        for(const view of views){
          await page.evaluate(v=>switchToView(v),view);
          if(view==='menu')await page.locator('.retro-more').evaluate(el=>el.open=true);
          const baseline=await inspect();
          const style=await page.addStyleTag({content:patch});
          const candidate=await inspect();
          assert.ok(candidate.buttons===baseline.buttons,'Control count changed: '+view);
          assert.ok(candidate.bodyOverflow<=baseline.bodyOverflow+2,'New page overflow: '+theme+' '+size.width+' '+view);
          assert.ok(candidate.overflow<=baseline.overflow+2,'New panel overflow: '+theme+' '+size.width+' '+view);
          assert.equal(candidate.rounded,candidate.cards,'Tile radius inconsistent: '+theme+' '+size.width+' '+view);
          report.views.push({theme,width:size.width,view,baseline,candidate});
          if(size.width===390&&theme==='win31')await page.screenshot({path:'report/screenshots/'+view+'.png',animations:'disabled'});
          await style.evaluate(el=>el.remove());
        }
      }
    }
    await page.setViewportSize(screens[1]);
    await page.evaluate(()=>document.documentElement.setAttribute('data-theme','win31'));
    await page.addStyleTag({content:patch});
    await page.evaluate(()=>switchToView('menu'));
    await page.locator('.retro-quick .menu-tile[data-mview="squad"]').click();
    assert.equal(await page.evaluate(()=>UI.currentView),'squad');
    await page.evaluate(()=>switchToView('menu'));
    await page.locator('.retro-quick .menu-tile[data-mview="deals"]').click();
    assert.equal(await page.evaluate(()=>UI.squadSubTab),'deals');
    assert.deepEqual(await snapshot(),before);
    assert.ok(await page.evaluate(()=>saveGameNow()));
    assert.deepEqual(errors,[]);
    report.passed=true;
    console.log('Passed '+report.views.length+' view/theme/width comparisons, actual menu clicks and unchanged game data.');
  }finally{
    fs.writeFileSync('report/ui-report.json',JSON.stringify(report,null,2));
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
