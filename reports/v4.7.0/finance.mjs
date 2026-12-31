import assert from 'node:assert/strict';
import {accrue,transact,summary,validWallet} from '../../candidates/v4.7.0/wealth.js';
import {portfolio,quote,plus,terms} from '../../candidates/v4.7.0/personal.js';
import {quickRegistry} from '../../candidates/v4.7.0/routes.js';
assert.deepEqual(Object.keys(quickRegistry({demo:['Probe','shield',{category:'QA'}],secret:['Stop','shield']})),['demo']);
Math.random=()=>{throw Error('Sport-Zufall')};
function setup(date='2026-03-31',cash=3000000,salary=0,rep=40){
 const g={meta:{currentDate:date,season:'2025/26'},career:{},coach:{salary,untilYear:2040},activeClubId:'A',clubs:{A:{budget:71000}}};
 const profile={rep,steps:[{value:1},{value:1.3}],score:(d,y)=>(1+.03*(y-1))/d};
 const step=d=>{accrue(g,d);g.meta.currentDate=d;assert(validWallet(g.career.wallet))};
 step(date);const w=g.career.wallet;w.cash=cash;
 const run=q=>transact(g,q,()=>assert.fail(),profile);
 const buy=(op,index=0,amount=1,years=1,demand=1)=>{
  const q={op,index,amount,years,demand,date:w.cursor,seq:w.seq,clubId:g.activeClubId};
  q.token=JSON.stringify(quote(w,q,profile));const result=run(q);
  if(result)assert.throws(()=>run(q));assert(validWallet(w));return result;
 };
 return {w,p:w.personal,buy,step,g};
}
for(const [i,[months,rate]] of terms.entries()){
 const {p,w,step,buy}=setup('2026-01-31');
 buy('deposit',i,1000000);assert.equal(w.cash,2000000);
 const d=plus(w.cursor,months);step(d);step(d);
 assert.equal(w.cash,3000000+Math.round(1000000*months*rate/1200));
 assert.equal(p.closed.length,1);assert(!p.deposits.length);
 const copy=JSON.parse(JSON.stringify(w));assert(validWallet(copy));
 console.log({months,d,interest:p.interest});
}
{
 const {w,g,p,buy,step}=setup();
 for(const op of ['purchase','sale','deposit','donate'])for(const x of [0,-1,.1,Infinity,NaN,4000000])assert.throws(()=>buy(op,0,x));
 const s=p.stocks[1];s.price=180;s.yearOpen=100;
 buy('purchase',1,10);buy('purchase',1,10);assert.equal(s.cost,3610);
 buy('sale',1,6);assert.equal(s.cost,2527);assert.equal(p.realized,-6);
 step('2026-04-01');assert.equal(s.price,174);assert.equal(p.divs[0].qty,14);
 buy('purchase',1,8);s.price=250;buy('sale',1,22);assert(p.realized>0);assert.throws(()=>buy('sale',1));
 step('2026-04-08');step(w.cursor);assert.equal(p.dividends,84);assert.equal(w.cash,3000000+84+p.realized);
 console.log({dividend:p.dividends,realized:p.realized,fees:p.fees});
 assert(!buy('partner',0,1,1,1.3));buy('decline',8);assert.throws(()=>buy('partner',8));
 for(const i of [0,1,2,0])buy('partner',i);
 assert.throws(()=>buy('partner',0));assert.throws(()=>buy('partner',3));
 buy('donate',1,123);assert.equal(p.donations,123);
 assert.throws(()=>buy('course',7));buy('course');buy('language');assert.throws(()=>buy('course',1));assert.throws(()=>buy('language',1));
 const monthly=p.sponsors.reduce((a,s)=>a+s.amount,0);
 g.activeClubId=null;step('2027-04-08');assert.equal(p.paid,monthly*12);assert.equal(p.sponsors.length,1);
 assert.equal(p.levels[0],1);assert.throws(()=>buy('course'));assert.equal(g.clubs.A.budget,71000);
 g.activeClubId='B';step('2028-04-09');assert.equal(p.sponsors.length,0);
 for(let i=0;i<2;i++){buy('language');step(plus(w.cursor,6))}
 assert.throws(()=>buy('language'));assert.equal(p.levels[0],3);
 assert(!validWallet({...w,personal:{...p,stocks:[]}}));
}
const a=setup(),b=setup();
a.step('2027-05-01');b.step('2026-08-12');b.step('2027-05-01');assert.deepEqual(a.p.stocks,b.p.stocks);
for(const [rep,cash,salary] of [[25,10000,24000],[65,200000,240000],[95,5000000,1200000]]){
 const {w,p,buy,step,g}=setup('2026-07-01',cash,salary,rep);
 buy('course');buy('language');buy('donate',2,100);
 for(let i=0;i<6;i++)buy('purchase',i,Math.floor(cash/30/p.stocks[i].price));
 for(let y=1;y<=10;y++){
  g.meta.season=String(2025+y);step(w.cursor);
  buy('deposit',2,Math.floor(w.cash*.4));buy('partner',0);
  const t=performance.now();step((2026+y)+'-07-01');const ms=performance.now()-t;
  const {depot,cost}=portfolio(p),net=summary(g).net;
  assert.equal(net,cash+y*salary+p.interest+p.dividends+p.paid+depot-cost-1150);
  assert.equal(new Set(w.journal.map(r=>r.id)).size,w.journal.length);
  assert(p.stocks.every(s=>s.history.length<=156));assert.equal(g.clubs.A.budget,71000);
  if([1,5,10].includes(y))console.log(JSON.stringify({rep,y,net,depot,cost,interest:p.interest,dividends:p.dividends,ads:p.paid,bytes:Buffer.byteLength(JSON.stringify(w)),ms:+ms.toFixed(2)}));
 }
}
