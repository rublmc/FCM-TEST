console.log(await p.evaluate(async()=>{
 const {clubOps}=await import('./kernel.js'),G=g();
 const role='scout';G.staff[role]={id:'test',name:'QA',role,quality:2,untilYear:2030,salary:5000};
 const q=clubOps.staff().find(x=>x.id===role).course;
 const start=G.meta.currentDate,d='2026-07-07',cash=G.career.wallet.cash,funds=club().budget;
 G.preseason.camps=[{id:'qa',days:3,title:'Test',startISO:d,endISO:'2026-07-09',status:'booked',focus:'kondition',intensity:'normal'}];
 for(const iso of [d,'2026-07-08','2026-07-09'])for(const time of ['am','pm','ev']){
  ok(agendaConflict(iso,time,'press').blocked,'camp');
  ok(!agendaConflict(iso,time,'scouting').blocked,'scout');
 }
 const v=clubOps.visit(role,'ev');ok(v.iso===d,'visit');
 clubOps.staffEnroll(role,q.token,v.iso,v.slot);
 let twice=false;try{clubOps.staffEnroll(role,q.token,v.iso,v.slot)}catch{twice=true}
 ok(twice&&G.staff.scout.workshop.visit.slot==='ev'&&club().budget===funds-q.cost&&cash===G.career.wallet.cash,'accounts');
 ok(agendaConflict(d,'ev','scouting').blocked,'reserved');
 ok(!agendaConflict(d,'am','scouting').blocked,'different');
 attend(d);ok(G.staff.scout.workshop.visit.done,'attended');
 return 'camp + scout evening, 1× '+q.cost;
}));
