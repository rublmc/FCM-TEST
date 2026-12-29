const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');

const database=process.env.FCM_DATABASE;
const base=process.env.BASE;
if(!database||!base)throw Error('FCM_DATABASE und BASE erforderlich.');

const probe=`
export async function financeSample() {
  await core.install(document.querySelector('#qa-database').files[0],'database');
  const draft=core.prepare(1);
  await draft.create('Finanzstichprobe',['DE'],'DE','fcb');
  const pay=aiPayrollByClub();
  const quantile=(values,q)=>values.slice().sort((a,b)=>a-b)[Math.floor((values.length-1)*q)];
  ensureSalaryCalibration();
  const oldPrice=managedClub().stadium.ticketPrice;
  const tickets=[12,23,29,43,60].map(price=>{
    managedClub().stadium.ticketPrice=price;
    const r=calculateStadiumForecast(managedClub());
    return {price,occupancy:r.occupancyPct,revenue:r.totalMatchRevenue};
  });
  managedClub().stadium.ticketPrice=oldPrice;
  REV_CALIB_RAW=true;
  try {
    const divisions=Object.values(GameState.leagues).map(l=>{
      const clubs=Object.values(GameState.clubs).filter(c=>c.leagueId===l.id);
      const rank=Math.ceil(clubs.length/2);
      return {tier:l.tier||1,country:l.country||getLeagueCountry(l.id),clubs:clubs.map(c=>({
        tv:getAnnualTvMoney(l.id,rank,c.id),rawTv:getRawTvMoney(l.id,rank),
        revenue:estimateClubSeasonRevenue(c,rank),cost:estimateClubSeasonCosts(c,pay.get(c.id)||0),
        payroll:pay.get(c.id)||0,calibration:getRevCalib(c.id)
      }))};
    }).filter(l=>l.clubs.length);
    const players=GameState.players.filter(p=>GameState.clubs[p.clubId]);
    const moneyRange=fn=>{
      const values=players.map(fn);
      return [.5,.9,.99,1].map(q=>quantile(values,q));
    };
    return {divisions,tickets,players:players.length,marketValue:moneyRange(calculateMarketValue),
      salary:moneyRange(calculateExpectedSalary),contractSalary:moneyRange(p=>p.salary||0)};
  } finally {REV_CALIB_RAW=false;}
}
`;

(async()=>{
  const text=await fs.readFile('candidates/v4.3.0/kernel.js','utf8');
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
  try {
    const context=await browser.newContext({serviceWorkers:'block'});
    await context.route('**/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:text+probe}));
    const page=await context.newPage();
    await page.goto(base);
    await page.locator('[data-action=career]').waitFor();
    await page.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input id="qa-database" type="file" hidden>'));
    await page.locator('#qa-database').setInputFiles(database);
    const sample=await page.evaluate(async ()=>(await import('./kernel.js')).financeSample());
    const top=sample.divisions.filter(d=>d.tier===1);
    assert(top.length>8);
    assert(sample.divisions.flatMap(r=>r.clubs).every(c=>Object.values(c).every(Number.isFinite)));
    assert(sample.tickets.every((row,i,rows)=>i===0||rows[i-1].occupancy>=row.occupancy));
    const path=process.env.FCM_SAMPLE_RESULT;
    if(path)await fs.writeFile(path,JSON.stringify(sample),{mode:0o600});
    const median=values=>values.slice().sort((a,b)=>a-b)[Math.floor(values.length/2)];
    const tiers=[...new Set(sample.divisions.map(d=>d.tier))].sort((a,b)=>a-b).map(tier=>{
      const teams=sample.divisions.filter(d=>d.tier===tier).flatMap(d=>d.clubs);
      const kEUR=key=>Math.round(median(teams.map(c=>c[key]))/1000);
      return {tier,teams:teams.length,revenue:kEUR('revenue'),cost:kEUR('cost'),payroll:kEUR('payroll'),tv:kEUR('tv')};
    });
    console.log(JSON.stringify({topDivisions:top.length,teams:top.reduce((n,r)=>n+r.clubs.length,0),
      medianCalibrationByLeague:top.map(r=>[r.country,median(r.clubs.map(c=>c.calibration))]),tiers,
      players:sample.players,marketValue:sample.marketValue,salary:sample.salary,contractSalary:sample.contractSalary,
      ticketOccupancy:sample.tickets.map(r=>r.occupancy),ticketRevenueIndex:sample.tickets.map(r=>Math.round(100*r.revenue/sample.tickets[1].revenue))}));
  }finally{await browser.close();}
})().catch(err=>{console.error(err.message);process.exitCode=1;});
