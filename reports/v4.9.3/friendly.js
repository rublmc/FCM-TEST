console.log(await p.evaluate(()=>{
 const G=g(),date=G.meta.currentDate,d='2026-07-07',plan={am:'training',pm:'frei'};
 G.staff.co={id:'a',name:'A',role:'co',quality:2};
 m.openFriendlyCalendarOffers();
 const b=m.breakCalendar(),[dow,iso]=b.weeks[0].dates[0];
 ok(b.options.friendly.length,'offers');
 const booking={category:'friendly',week:b.weeks[0].week,template:'0',dow};
 ok(m.bookCalendarActivity(booking),'friendly');
 ok(!m.bookCalendarActivity(booking),'duplicate');
 ok(agendaConflict(iso,'ev','sponsor').blocked,'friendly clash');
 const [day,slot]=m.suggest('sponsor','pm');ok(m.addAgenda(day,'sponsor',null,slot),'event');
 const ev=G.agenda.at(-1),cash=club().budget;
 G.intl.user={nat:'DE'};G.intl.windows.push({d:[day,day],fx:[[['ES','DE']],[]]});
 ok(agendaConflict(day,slot,'sponsor',ev.id,plan).blocked,'national');
 processAgenda(date,day);ok(ev.done&&ev.result.includes('Abgesagt')&&club().budget===cash,'cancel');
 const out=[];
 for(const country of ['BR','US']){
  const id='test'+country;G.leagues[id]={country};const matchdays=Array.from({length:34},(_,i)=>({matchday:i+1}));
  G.schedule[id]={matchdays};ensureScheduleDates(id);out.push([country,matchdays[0].date,matchdays.at(-1).date]);
 }
 return [iso,ev.result,out];
}));
