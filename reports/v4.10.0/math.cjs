const fc=require('fast-check'),a=require('node:assert/strict');
(async()=>{
 const k=await import('../../candidates/v4.10.0/kits.js');
 const designs=k.defaults(['#ffff22','#222244']);
 const t=performance.now();
 fc.assert(fc.property(fc.integer({min:0,max:9000000}),fc.integer({min:0,max:46}),fc.integer({min:0,max:60}),fc.integer({min:0,max:2}),(cash,n,days,i)=>{
  const s=k.start('2026/27','2026-07-01'),team=Array.from({length:n},(_,id)=>({id,name:'QA',seasonGoals:id,caps:id*3}));
  const date=new Date(Date.UTC(2026,6,1+days)).toISOString().slice(0,10);
  s.earned=cash;
  const pair=k.choose(designs,designs,false,i);a.equal(pair.j,i);a(pair.ok);
  k.played(s,i,{match:{homeGoals:1,awayGoals:0,isHome:true},grades:[{id:1,grade:2,mins:90}]},team);
  const run=()=>k.settle(s,date,team,1,designs,'QA',true);
  run();const prev=JSON.stringify(s);run();a.equal(JSON.stringify(s),prev);
  a.equal(k.sum(s.net),cash);a.equal(k.sum(s.units)*23,k.sum(s.cost));
  for(let x=0;x<3;x++){
   a.equal(s.units[x],s.plain[x]+k.sum(Object.values(s.players).map(p=>p.units[x])));
   for(const key of ['units','plain','cost','net'])a.equal(s[key][x],k.sum(s.weeks.map(w=>w[key][x])));
  }
 }),{seed:41000,numRuns:1000});
 console.log('1000 cases ms',Math.round(performance.now()-t));
})().catch(err=>{console.error(err);process.exitCode=1});
