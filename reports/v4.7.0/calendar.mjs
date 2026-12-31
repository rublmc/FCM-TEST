import assert from 'node:assert/strict';
for(const v of ['4.6.0','4.7.0']){
 const {accrue}=await import('../../candidates/v'+v+'/wealth.js');
 const fresh=()=>({meta:{season:'2026/27',currentDate:'2026-07-01'},activeClubId:'A',coach:{salary:240000,untilYear:2030},career:{}});
 const t={month:[],season:[]};
 for(let i=0;i<101;i++){
  const g=fresh();accrue(g,g.meta.currentDate);
  const a=performance.now();accrue(g,'2026-08-01');const b=performance.now();
  g.meta.season='2027/28';accrue(g,'2027-07-01');const c=performance.now();
  assert.equal(g.career.wallet.cash,240000);
  if(i){t.month.push(b-a);t.season.push(c-b)}
  else console.log(v,Buffer.byteLength(JSON.stringify(g.career.wallet)));
 }
 for(const [k,v] of Object.entries(t))console.log(k,v.sort((a,b)=>a-b)[49].toFixed(3),'ms');
}
