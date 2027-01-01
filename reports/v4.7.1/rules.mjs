import assert from 'node:assert/strict';
import * as d from '../../candidates/v4.7.1/development.js';
import * as p from '../../candidates/v4.7.1/personal.js';
import * as w from '../../candidates/v4.7.1/wealth.js';
const g={meta:{season:'2026/27',currentDate:'2026-07-01'},activeClubId:'A',clubs:{A:{budget:240000}},career:{stations:[{games:250}]},coach:{salary:24000,untilYear:2030}};
const step=date=>{w.accrue(g,date);g.meta.currentDate=date;assert(w.validWallet(g.career.wallet))};
step(g.meta.currentDate);
const wallet=g.career.wallet,x=wallet.personal;
wallet.cash=120000;
const action=(op,index)=>{
 const q={op,index,clubId:'A',date:wallet.cursor,seq:wallet.seq};
 q.token=JSON.stringify(p.quote(wallet,q));w.transact(g,q);assert.throws(()=>w.transact(g,q));
};
const messages=[];
for(let i=0;i<3;i++)for(let j=0;j<4;j++){
 action('course',j);assert.throws(()=>action('course',j));
 if(!j)action('language',2);
 const due=x.courses.find(c=>c.op==='course').due;
 step(due);step(due);
 for(let k=0;k<2;k++)d.certify(g,(...args)=>messages.push(args));
 assert.equal(d.grades(x)[j],i+1);
}
assert.equal(messages.length,3);assert.equal(x.license.index,3);assert.throws(()=>action('course',0));
assert.equal(wallet.cash,120000-120000-3000+wallet.salary);
assert.deepEqual(d.grades({completed:Array.from({length:9},(_,index)=>({index,op:'course',due:'2026-01-01'}))}),[1,1,1,1]);
for(const nat of ['ES','AR','UY'])assert.equal(d.languageBonus(x,{nat}),5);
assert.equal(d.languageBonus(x,{nat:'ES',languages:['de']}),0);
assert.equal(d.languageBonus(x,{name:'Díaz'}),0);
assert.equal(d.languageBonus({levels:{0:1,3:3}},{nat:'CH'}),5);
assert.equal(d.offer(g.career,'ES'),1.1);
for(const [a,b] of [[0,0],[1,0],[2,0],[3,0],[3,3]])console.log(a,b,d.boost(a,b));
const boss={people:['boss'],training:true,cover:['co']};
for(const [data,blocked] of [[boss,false],[{...boss,away:true},true],[{...boss,away:true,cover:['co','fitness']},false],[{...boss,game:true},true],[{...boss,camp:true},true],[{...boss,occupied:['boss']},true],[{...boss,people:['scout']},false],[{...boss,occupied:['scout']},false],[{...boss,cover:[]},true]])assert.equal(!!d.slotCheck(data),blocked);
const t={lineup:[1,2],bench:[3,4]},pool=new Set([1,2,3,4]),rows=[{slot:0,outId:1,inId:2},{slot:1,outId:2,inId:1}];
assert(!d.rotate(t,rows.slice(0,1),pool));assert.deepEqual(d.rotate(t,rows,pool).lineup,[2,1]);assert(!d.rotate(t,[rows[0],rows[0]],pool));
console.log('OK',x.license,messages.length,wallet.cash);
