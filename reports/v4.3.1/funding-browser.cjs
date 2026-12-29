const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium,webkit}=require('playwright');

const engine=process.argv[2]||'chromium';
const base=process.env.BASE||'http://127.0.0.1:4317/test-v4301/';
const helper=`
export const qa={
  async career(){
    const draft=core.prepare(0);
    await draft.create('Förderprobe',['DE'],'DE',draft.leagues('DE').at(-1).clubs[0].id);
    const club=managedClub(), season=GameState.meta.season;
    ensureNlz().level=1;
    const ledger=ensureFinanceLedger();
    ledger.openingBalance=club.budget=2600000;
    ledger.fundingCashPeak=2600000;
    const measured={income:4000000,expense:3600000,peak:2650000};
    rememberFundingSeason(club,{season:'2024/25',...measured});
    rememberFundingSeason(club,{season:'2025/26',...measured});
    const funding=GameState.fanFundingManager={seed:0};
    for(let i=0;i<1000&&fundingRoll(club,season)>=.07;i++)funding.seed++;
    const roll=fundingRoll(club,season);
    GameState.intl.offerSeed=(GameState.intl.offerSeed||0)+1;
    if(fundingRoll(club,season)!==roll)throw Error('Nationaltrainerangebote verändern den Förderentscheid');
    checkFanFunding(club,GameState.meta.currentDate);
    checkFanFunding(club,GameState.meta.currentDate);
    await core.save();
    return core.current;
  },
  state:()=>({cash:managedClub().budget,offer:managedClub().fanFunding?.offer,
    build:ensureNlz().build,paid:GameState.fanFundingManager?.paid,
    expense:ensureFinanceLedger().expenseItems.youth||0,
    messages:GameState.inbox.filter(m=>m.title==='Angebot eines langjährigen Vereinsfans').length}),
};
`;

const widths=[320,390,430,768,1280,1440];
async function checkWidths(page,selector){
  for(const width of widths){
    await page.setViewportSize({width,height:844});
    const shape=await page.locator(selector).evaluate(node=>{
      const rect=node.getBoundingClientRect();
      return {usable:rect.x>=-1&&rect.right<=innerWidth+1&&rect.width>0&&rect.height>0,
        actionFits:node.scrollWidth<=node.clientWidth+1,
        viewFits:document.documentElement.scrollWidth<=innerWidth+1};
    });
    assert.deepEqual(shape,{usable:true,actionFits:true,viewFits:true},selector+' · '+width+' px');
  }
  await page.setViewportSize({width:390,height:844});
}

(async()=>{
  const code=await fs.readFile('candidates/v4.3.1/kernel.js','utf8');
  const browser=await (engine==='webkit'?webkit.launch():chromium.launch({executablePath:'/usr/bin/chromium'}));
  try{
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
    await context.route('**/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:code+helper}));
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('dialog',dialog=>dialog.type()==='confirm'?dialog.accept():dialog.dismiss());
    await page.goto(base);
    await page.locator('[data-action=career]').waitFor();
    await page.evaluate(async ()=>(await import('./kernel.js')).qa.career());
    const read=()=>page.evaluate(async ()=>(await import('./kernel.js')).qa.state());
    const before=await read();
    assert.equal(before.messages,1);
    assert.equal(before.offer.status,'offered');
    await page.evaluate(()=>location.hash='office/Nachrichten');
    await page.locator('.message-row').filter({hasText:'Angebot eines langjährigen Vereinsfans'}).click();
    const accept='[data-action^="club:fan-funding-accept:"]';
    if(process.argv.includes('--widths'))await checkWidths(page,accept);
    await page.locator(accept).click();
    const accepted=await read();
    assert.equal(accepted.offer.status,'accepted');
    assert.equal(accepted.cash,before.cash);
    if(process.argv.includes('--multiple-windows')){
      await page.evaluate(async ()=>(await import('./kernel.js')).core.save());
      const another=await context.newPage();
      another.on('dialog',dialog=>dialog.type()==='confirm'?dialog.accept():dialog.dismiss());
      await another.goto(base);
      await another.locator('[data-action=continue]').click();
      await another.locator('.club-hero').waitFor();
      const build=tab=>tab.evaluate(async()=>{
        const {clubOps,core}=await import('./kernel.js');
        clubOps.action('nlz','');
        await core.save();
      });
      await build(another);
      await assert.rejects(build(page),/Spielstand wurde in einem anderen Fenster geändert/);
      const restored=await context.newPage();
      await restored.goto(base);
      await restored.locator('[data-action=continue]').click();
      await restored.locator('.club-hero').waitFor();
      const recorded=await restored.evaluate(async ()=>(await import('./kernel.js')).qa.state());
      assert.equal(recorded.offer.status,'paid');
      assert.equal(recorded.cash,before.cash-1420000);
      assert.equal(recorded.expense,before.expense-1420000);
      assert.equal(recorded.paid,80000);
      console.log(JSON.stringify({engine,multipleWindows:true,oneGrant:true,oneCharge:true}));
      return;
    }
    await page.evaluate(()=>location.hash='academy/Übersicht');
    await page.getByText('Fan-Förderung',{exact:true}).waitFor();
    const upgrade='[data-action^="club:nlz:"]';
    if(process.argv.includes('--widths'))await checkWidths(page,upgrade);
    await page.locator(upgrade).click();
    const paid=await read();
    assert.equal(paid.offer.status,'paid');
    assert.equal(paid.build.grossCost,1500000);
    assert.equal(paid.build.fanFunding,80000);
    assert.equal(paid.cash,before.cash-1420000);
    assert.equal(paid.expense-before.expense,-1420000);
    assert.equal(paid.paid,80000);
    await page.evaluate(async()=>{
      const {clubOps,core}=await import('./kernel.js');
      clubOps.action('nlz','');
      await core.save();
    });
    await page.goto(base);
    await page.locator('[data-action=continue]').click();
    await page.locator('.club-hero').waitFor();
    assert.deepEqual(await read(),paid);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine,inbox:true,noCashOnAcceptance:true,projectCost:true,doubleBookingPrevented:true,saveReload:true,
      widths:process.argv.includes('--widths')?widths:undefined}));
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
