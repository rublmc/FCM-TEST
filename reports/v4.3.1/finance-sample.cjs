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
  REV_CALIB_RAW=true;
  try {
    return Object.values(GameState.leagues).filter(l=>l.tier===1).map(l=>{
      const clubs=Object.values(GameState.clubs).filter(c=>c.leagueId===l.id);
      const rank=Math.ceil(clubs.length/2);
      return {country:l.country||getLeagueCountry(l.id),clubs:clubs.map(c=>({
        tv:getAnnualTvMoney(l.id,rank,c.id),rawTv:getRawTvMoney(l.id,rank),
        revenue:estimateClubSeasonRevenue(c,rank),cost:estimateClubSeasonCosts(c,pay.get(c.id)||0),
        payroll:pay.get(c.id)||0,calibration:getRevCalib(c.id)
      }))};
    });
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
    const rows=await page.evaluate(async ()=>(await import('./kernel.js')).financeSample());
    assert(rows.length>8);
    assert(rows.flatMap(r=>r.clubs).every(c=>Object.values(c).every(Number.isFinite)));
    const path=process.env.FCM_SAMPLE_RESULT;
    if(path)await fs.writeFile(path,JSON.stringify(rows),{mode:0o600});
    const median=values=>values.slice().sort((a,b)=>a-b)[Math.floor(values.length/2)];
    console.log(JSON.stringify({topDivisions:rows.length,teams:rows.reduce((n,r)=>n+r.clubs.length,0),
      medianCalibrationByLeague:rows.map(r=>[r.country,median(r.clubs.map(c=>c.calibration))])}));
  }finally{await browser.close();}
})().catch(err=>{console.error(err.message);process.exitCode=1;});
