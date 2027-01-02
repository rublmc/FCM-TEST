console.log(await p.evaluate(()=>{
 const G=g(),d=G.meta.currentDate;
 G.staff.co={id:'a',name:'A',role:'co',quality:2};
 for(const [type,slot] of [['press','am'],['sponsor','pm']])m.addAgenda('2026-07-07',type,null,slot);
 const times=[];
 for(let n=0;n<6;n++){
  const t=performance.now();
  for(let i=0;i<10;i++)m.calendar(2026,6);
  if(n)times.push((performance.now()-t)/10);
 }
 return [d,G.agenda.length,times];
}));
