import assert from 'node:assert/strict';
import * as p from '../../candidates/v4.7.0/personal.js';
import * as old from '../../candidates/v4.7.0/wealth.js';
import * as w from '../../candidates/v4.7.1/wealth.js';
import * as d from '../../candidates/v4.7.1/development.js';
const g={meta:{season:'2026/27',currentDate:'2026-07-01'},activeClubId:'A',clubs:{A:{budget:240000}},career:{stations:[{games:20}]},coach:{salary:24000,untilYear:2030}};
old.accrue(g,g.meta.currentDate);
const wallet=g.career.wallet;
wallet.cash=500000;
for(const [op,index] of [['course',0],['course',8],['language',2]]){
 const q={op,index,clubId:'A',date:wallet.cursor,seq:wallet.seq};
 q.token=JSON.stringify(p.quote(wallet,q));old.transact(g,q);
 if(index===0){
 const end=wallet.personal.courses[0].due;
 old.accrue(g,end);g.meta.currentDate=end;
 }
}
const a=old.offers(wallet)[0];old.transact(g,{op:'buy',id:a.id,amount:a.price,clubId:'A',date:wallet.cursor,seq:wallet.seq});
const imported=JSON.parse(JSON.stringify(g)),v=imported.career.wallet;
w.accrue(imported,wallet.cursor);assert(w.validWallet(v));assert.equal(v.cash,wallet.cash);
assert.deepEqual(v.personal,wallet.personal);assert.equal(v.assets[0].imageId,w.artwork(a));
assert.deepEqual(d.grades(v.personal),[0,1,0,0]);
const end=v.personal.courses.map(x=>x.due).sort().at(-1);
for(const i of [1,2])w.accrue(imported,end);
old.accrue(g,end);
assert.equal(v.cash,wallet.cash);assert.deepEqual(v.personal.completed,wallet.personal.completed);
assert.deepEqual(d.grades(v.personal),[0,1,0,1]);assert.equal(v.personal.levels[2],1);
console.log('4700 → 4701',end,v.cash,v.assets[0].imageId,v.personal.completed.map(x=>[x.label,x.due]));
