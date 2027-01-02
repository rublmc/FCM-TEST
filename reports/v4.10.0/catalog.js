console.log(await p.evaluate(()=>{
 const G=g(),t=ensureTrainingInitialized(),P=players()[0];
 G.staff={};G.sponsors.main={name:'Neutral',untilYear:y()};G.meta.phase='season';
 for(const role of ['co','fitness','scout','fanrep','physio','youth','psych'])G.staff[role]={role,id:role,name:role,quality:2,untilYear:2027};
 G.staffOffers=[{id:'qa',role:'scout',name:'Neutral',quality:2}];
 G.career.wallet.personal.sponsors=[{index:0,start:'2026-07-01',end:'2027-07-01'}];
 t.mode='manual';for(let i=0;i<7;i++)t.plan[i]={am:'technik',pm:'frei'};
 const count=[];
 for(const [key,def] of Object.entries(AGENDA_TYPES)){
  G.agenda=[];
  const id=def.pick==='staff'?'qa':def.pick==='ads'?'0':def.pick==='market'?G.players.find(x=>x.clubId!==G.activeClubId).id:def.pick==='own'?P.id:null;
  const slot=['fan_opentraining','youthTraining','fanday'].includes(key)?'am':'ev';
  const date=key==='fan_seasonparty'?'2027-06-28':key==='fan_xmas'?'2026-12-10':'2026-07-08';
  const selected=calendarAgenda(date,slot,key).types.find(x=>x.key===key);
  ok(!selected.blocked,key+' '+selected.blocked);
  ok(m.addAgenda(date,key,id,slot),key+' booking');
  ok(G.agenda.length===1,key+' length');
  const item=G.agenda[0];
  item.plan={am:'technik',pm:'frei'};
  const wallet=G.career.wallet.cash;
  processAgenda(G.meta.currentDate,date);
  ok(item.done&&item.result&&!item.result.startsWith('Abgesagt'),key+' '+item.result);
  const once=JSON.stringify([club().budget,G.inbox.length,G.sponsors.photoUntil,P.fanForm,item.result]);
  processAgenda(G.meta.currentDate,date);
  ok(G.career.wallet.cash===wallet&&JSON.stringify([club().budget,G.inbox.length,G.sponsors.photoUntil,P.fanForm,item.result])===once,key+' double');
  count.push(key);
 }
 G.agenda=[];
 ok(m.addAgenda('2026-07-08','medical',P.id,'ev'),'medical');
 ok(!m.addAgenda('2026-07-08','contract',P.id,'ev'),'collision');
 const q=G.agenda[0];
 reschedule(q.id,'2026-07-09','all');
 const before=club().budget;removeAgendaItem(q.id);
 ok(!G.agenda.length&&club().budget===before,'cancel');
 return count.length;
}));
