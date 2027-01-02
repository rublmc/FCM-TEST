const fc=require('fast-check'),assert=require('node:assert/strict');
(async()=>{
 const {gameTime,slots,overlaps,slotCheck,byPeriod,slotOrder}=await import('../../candidates/v4.9.3/development.js');
 const check=prop=>fc.assert(prop,{seed:4903,numRuns:500});
 check(fc.property(fc.integer({min:0,max:1439}),fc.constantFrom(120,150),(n,len)=>{
  const t=gameTime(Math.floor(n/60)+':'+String(n%60).padStart(2,'0'),len);
  const expected=new Set();
  for(let m=n;m<n+len;m++)if(m>=480&&m<1320)expected.add(m<720?'am':m<1080?'pm':'ev');
  assert.deepEqual(t.slots,[...expected]);
  for(const s of slots)assert.equal(overlaps(t,s),expected.has(s));
 }));
 for(const t of ['?',undefined,'25:00','12:70'])assert.deepEqual(gameTime(t).slots,slots);
 check(fc.property(fc.array(fc.constantFrom(...slots)),a=>{
  const copy=JSON.parse(JSON.stringify(a.map(slot=>({slot}))));
  assert.deepEqual(copy.map(t=>t.slot),a);
  assert.deepEqual(copy.sort(byPeriod).map(t=>t.slot),slots.flatMap(k=>a.filter(x=>x===k)));
  for(const x of a)assert.equal(new Set(slotOrder(x)).size,3);
 }));
 check(fc.property(fc.boolean(),fc.boolean(),fc.boolean(),fc.boolean(),fc.boolean(),(game,training,co,away,fitness)=>{
  const cover=[co&&'co',fitness&&'fitness'].filter(Boolean);
  const blocked=slotCheck({game,training,cover,people:['boss'],away});
  assert.equal(!!blocked,game||(training&&!fitness&&(!co||away)));
 }));
 console.log('4903 · 3 × 500 OK');
})();
