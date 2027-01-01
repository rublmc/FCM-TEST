await p.setViewportSize({width:320,height:800});
await p.evaluate(()=>{team.tactic('auto');location.hash='tactics/Aufstellung'});
await p.waitForSelector('.team-pitch');
for(const count of [0,1,7,14]){
 await p.evaluate(count=>{
  const G=g(),t=team.tactics(),ids=new Set(t.stands.map(x=>x.id));
  const example=players().find(x=>ids.has(x.id))||players()[0];
  G.players=G.players.filter(x=>!ids.has(x.id));
  for(let i=0;i<count;i++)G.players.push({...structuredClone(example),id:'qa-reserve-'+i,name:'Hans Musterhausen-Schwarz',fit:[49,50,74,75,89,90][i%6],posL:['RM','DM','LV']});
  window.dispatchEvent(new HashChangeEvent('hashchange'));
 },count);
 await p.waitForFunction(count=>document.querySelectorAll('[data-action^="pick-slot:stands:"]').length===count,count,{timeout:5000});
 console.log(await p.evaluate(()=>{
  const [bank,stands]=document.querySelectorAll('.bench-table');
  ok(bank.children.length===10&&document.documentElement.scrollWidth<=320,'width or bank');
  for(const row of stands.children){
   ok(getComputedStyle(row).gridTemplateColumns===getComputedStyle(bank.firstChild).gridTemplateColumns,'columns');
   const c=row.querySelector('.condition'),n=parseInt(c.textContent);
   ok(c.dataset.level===(n<50?'critical':n<75?'low':n<90?'medium':'high'),'level');
  }
  return stands.children.length;
 }));
}
