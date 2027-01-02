console.log(await p.evaluate(()=>{
 const G=g(),date=G.meta.currentDate,d='2026-07-07',plan={am:'training',pm:'frei'};
 const check=(day,s,type='press',p=plan)=>agendaConflict(day,s,type,null,p);
 G.staff={};
 ok(check(d,'am').blocked&&!check(d,'ev').blocked,'training');
 G.staff.co={id:'a',name:'A',role:'co',quality:2};
 ok(check(d,'am').sub,'sub');
 G.staff.co.missed=[{iso:d,i:1}];
 ok(check(d,'am').blocked,'away');
 G.staff.fitness={id:'b',name:'B',role:'fitness',quality:2};
 ok(check(d,'am').sub,'fitness');
 G.staff.scout={id:'s',name:'Scout',role:'scout',quality:2};
 ok(visitSlot('boss',date,'ev').iso===d,'visit');
 const md=G.schedule[getUserLeagueId()].matchdays[0],game=md.matches.find(m=>[m.homeId,m.awayId].includes(G.activeClubId));
 const clash=()=>['am','pm','ev'].map(s=>!!check(md.date,s).blocked).join();
 for(const [kick,expected] of [[undefined,'true,true,true'],['10:30','true,true,false'],['15:30','false,true,false'],['17:00','false,true,true'],['18:00','false,false,true'],['20:30','false,false,true']]){
  game.kickoffTime=kick;ok(clash()===expected,'kick '+kick+' '+clash());
 }
 ok(!check(md.date,'ev','scouting').blocked,'independent');
 const before=club().budget;
 ok(m.addAgenda(md.date,'special',null,'pm'),'before shift');
 const a=G.agenda.at(-1);
 game.kickoffTime='17:30';processAgenda(date,md.date);ok(a.done&&a.result.includes('Abgesagt')&&club().budget===before,'recheck');
 const iso='2026-12-31';G.meta.currentDate='2026-12-30';
 ok(m.addAgenda(iso,'special',null,'ev'),'year');
 processAgenda('2026-12-30','2027-01-01');processAgenda('2026-12-30','2027-01-01');
 ok(club().budget===before-15000,'once');
 return 'training, substitute, absence, kickoffs, parallel, reschedule, year, cost OK';
}));
