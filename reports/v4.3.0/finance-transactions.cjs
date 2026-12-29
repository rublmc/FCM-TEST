const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const {chromium, webkit} = require('playwright');

const engine = process.argv[2] || 'chromium';
const base = process.env.BASE || 'http://127.0.0.1:4301/';
const kernel = (process.env.FCM_CANDIDATE || 'candidates/v4.3.0') + '/kernel.js';
const helper = `
function testDeal(kind, id, fields) {
  clubOps.decide(kind, id);
  const values = Object.fromEntries(dealForm().form.map(field => {
    const value = fields[field.key]?.(field.options.map(option => +option[0])) ?? field.initial;
    return [field.key, String(value)];
  }));
  const deal = activeNegotiation;
  if (deal.extra.rivals) deal.extra.rivals = [];
  clubOps.submit(values);
  if (deal.status !== 'accepted') throw Error(kind + ': ' + JSON.stringify(deal.log));
  return values;
}
function testAccount() {
  const ledger = ensureFinanceLedger(), club = managedClub();
  return {cash:club.budget, expense:ledger.expenseItems.transfersOut || 0,
    income:ledger.incomeItems.transfersIn || 0, agent:ledger.expenseItems.agents || 0};
}
export const qa = {
  async career() {
    let seed=4300;
    Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    const d = core.prepare(0);
    await d.create('Finanzprobe', ['DE'], 'DE', d.leagues('DE')[0].clubs[0].id);
    GameState.meta.currentDate = '2026-07-14';
    managedClub().budget = 200000000;
    await core.save();
    return core.current;
  },
  async transactions() {
    const strong = {'nego-years':()=>2, 'nego-salary':lst=>Math.max(...lst), 'nego-bonus':()=>750000};
    const owned = getClubPlayers();
    const active = managedClub().id;
    const target = GameState.players.find(p=>p.clubId!=='free'&&p.clubId!==active&&GameState.clubs[p.clubId]&&
      p.age<30&&p.rating>4&&p.rating<5&&p.contractUntil>=2027);
    const seller = GameState.clubs[target.clubId];
    const oldSeller = seller.budget;
    const snapshot = testAccount();
    testDeal('buy',target.id,strong);
    const feeStep = dealForm().form[0];
    const factor = Math.max(...feeStep.options.map(x=>+x[0]));
    const fee = feeForStep(activeNegotiation.extra.askingFee, factor);
    const buy = {[feeStep.key]:String(factor)};
    clubOps.submit(buy);clubOps.submit(buy);
    if(target.clubId!==active||seller.budget-oldSeller!==fee)throw Error('Kauf fehlt');
    const bought = testAccount();
    if(bought.expense-snapshot.expense!==-fee-750000||bought.agent-snapshot.agent!==-getAgentFee(fee))throw Error('Kaufbuchung');

    const listing = owned.find(p=>p.age<32);
    const buyer = Object.values(GameState.clubs).find(c=>c.id!==active&&c.budget>3e6&&getClubPlayers(c.id).length<MAX_SQUAD_SIZE);
    GameState.transferOffers.push({id:'neutral-angebot',playerId:listing.id,clubId:buyer.id,
      fee:750000,maxFee:850000,status:'open',expiresTick:99});
    const oldBuyer = buyer.budget;
    const sale = testDeal('sale','neutral-angebot',{'nego-sale-demand':lst=>Math.min(...lst)});
    clubOps.submit(sale);
    const sold = testAccount();
    const paid = Math.round(750000*Number(sale['nego-sale-demand'])/50000)*50000;
    if(listing.clubId!==buyer.id||oldBuyer-buyer.budget!==paid||sold.income-bought.income!==paid)throw Error('Verkaufsbuchung');

    const extension=owned.find(p=>p.clubId===active&&p.age<30);
    extension.contractUntil=getCurrentSeasonEndYear();
    const oldUntil=extension.contractUntil;
    const renew=testDeal('contract',extension.id,strong);
    clubOps.submit(renew);
    const renewed=testAccount();
    if(extension.contractUntil<=oldUntil||renewed.expense-sold.expense!==-750000)throw Error('Vertragsbuchung');

    const borrower=GameState.players.find(p=>p.clubId!==active&&p.clubId!=='free'&&p.age<29&&
      p.rating>4&&p.rating<5&&p.contractUntil>=2027&&GameState.clubs[p.clubId]&&playerAcceptsLoanMove(p));
    const lender=GameState.clubs[borrower.clubId];
    const oldLender=lender.budget;
    const startingPayroll=getUserPayroll(getClubPlayers());
    const loanTerms=testDeal('loan',borrower.id,{'nego-loanp-raise':lst=>Math.max(...lst),'nego-loanp-bonus':lst=>Math.max(...lst)});
    const terms=Object.fromEntries(dealForm().form.map(field=>[field.key,String(
      field.key==='nego-loan-fee'?Math.max(...field.options.map(o=>+o[0])):
      field.key==='nego-loan-share'?(field.options.find(o=>+o[0]===0.6)?.[0]??1):field.initial)]));
    const loanFee=loanFeeForStep(activeNegotiation.extra.baseFee,+terms['nego-loan-fee']);
    clubOps.submit(terms);clubOps.submit(terms);
    const loaned=testAccount();
    if(borrower.clubId!==active||borrower.loanFrom!==lender.id||borrower.loanShare!==+terms['nego-loan-share'])throw Error('Leihe fehlt');
    if(lender.budget-oldLender!==loanFee||loaned.expense-renewed.expense!==-loanFee-Number(loanTerms['nego-loanp-bonus']))throw Error('Leihbuchung');
    if(Math.abs(getUserPayroll(getClubPlayers())-startingPayroll-borrower.salary*borrower.loanShare)>1)throw Error('Leihgehalt');
    if(loaned.cash!==snapshot.cash+(loaned.expense-snapshot.expense)+(loaned.income-snapshot.income)+(loaned.agent-snapshot.agent))throw Error('Saldenabgleich');
    await core.save();
    return {account:loaned,ids:[target.id,listing.id,extension.id,borrower.id]};
  },
  async renewInWindow(index) {
    const player=getClubPlayers().filter(p=>p.age<30)[index];
    player.contractUntil=getCurrentSeasonEndYear();
    const before=testAccount();
    testDeal('contract',player.id,{'nego-years':()=>2,'nego-salary':lst=>Math.max(...lst),'nego-bonus':()=>750000});
    await core.save();
    return {player:player.id,until:player.contractUntil,expense:before.expense-750000};
  },
  state:ids=>({account:testAccount(), players:ids.map(id=>{
    const p=playerById(id);return [p.clubId,p.contractUntil,p.loanFrom||null,p.loanShare||0];
  })})
};
`;

(async()=>{
  const browser = await (engine === 'webkit' ? webkit.launch() : chromium.launch({executablePath:'/usr/bin/chromium'}));
  try {
    const context = await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
    const source = await fs.readFile(kernel,'utf8');
    await context.route('**/kernel.js', route=>route.fulfill({contentType:'application/javascript',body:source+helper}));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error=>errors.push(error.message));
    page.on('dialog', dialog=>dialog.accept());
    await page.goto(base);
    await page.locator('[data-action=career]').waitFor();
    const read = ids=>page.evaluate(async ids=>(await import('./kernel.js')).qa.state(ids),ids);
    await page.evaluate(async ()=>(await import('./kernel.js')).qa.career());
    if (process.argv.includes('--multiple-windows')) {
      const other = await context.newPage();
      other.on('dialog', dialog=>dialog.accept());
      await other.goto(base);
      await other.locator('[data-action=continue]').click();
      await other.locator('.club-hero').waitFor();
      const renew = (p,index)=>p.evaluate(async i=>(await import('./kernel.js')).qa.renewInWindow(i), index);
      const first=await renew(other,0);
      await assert.rejects(renew(page,1),/Spielstand wurde in einem anderen Fenster geändert/);
      const reopened=await context.newPage();
      await reopened.goto(base);
      await reopened.locator('[data-action=continue]').click();
      await reopened.locator('.club-hero').waitFor();
      const saved=await reopened.evaluate(async id=>(await import('./kernel.js')).qa.state([id]),first.player);
      assert.equal(saved.players[0][1],first.until,'Der gesicherte Vertrag darf nicht überschrieben werden.');
      assert.equal(saved.account.expense,first.expense,'Das Handgeld wurde genau einmal verbucht.');
      const second=await renew(reopened,1);
      const recovered=await reopened.evaluate(async ids=>(await import('./kernel.js')).qa.state(ids),[first.player,second.player]);
      assert.deepEqual(recovered.players.map(row=>row[1]),[first.until,second.until]);
      assert.equal(recovered.account.expense,first.expense-750000);
      console.log(JSON.stringify({engine,multipleWindows:true,staleWriteRejected:true,retryAfterReload:true}));
      return;
    }
    const result = await page.evaluate(async ()=>(await import('./kernel.js')).qa.transactions());
    const before = await read(result.ids);
    assert.deepEqual(before.account,result.account);
    await page.reload();
    await page.locator('[data-action=continue]').click();
    await page.locator('.club-hero').waitFor();
    assert.deepEqual(await read(result.ids),before);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine,purchase:true,sale:true,extension:true,loan:true,doubleSubmit:true,reload:true}));
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
