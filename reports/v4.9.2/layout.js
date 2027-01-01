await p.setViewportSize({width:320,height:820});
console.log(await p.evaluate(async()=>{
 const {pitch}=await import('./team.js'),s=document.createElement('div');s.style.width='258px';document.body.append(s);
 team.tactic('auto');
 const forms=team.tactics().formations;
 for(const f of forms){
  if(f==='custom')team.tactic('custom');else team.tactic('formation',f);
  const t=team.tactics(),players=new Map(t.squad.map(a=>[a.id,a]));
  for(const a of players.values()){a.short='Musterhausen-Schwarz';a.positions=['IV','DM','LV']}
  for(const availability of [undefined,new Map(t.squad.map(a=>[a.id,{fitness:100,grade:8.5}]))]){
   s.innerHTML=pitch(t,players,{availability});
   const els=[...s.querySelectorAll('.shirt-player')],boxes=els.map(e=>e.getBoundingClientRect());
   for(const [i,a] of boxes.entries()){
    ok(!boxes.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top),'overlap '+f);
    ok([...els[i].querySelectorAll('small')].every(n=>n.scrollWidth<=n.clientWidth+1),'width '+f);
   }
  }
 }
 s.remove();
 team.tactic('formation','4-4-2');
 const t=g().tactics,a=team.tactics().stands[0],old=t.bench[1];
 performPlayerSwap({zone:'stands',playerId:a.id},{zone:'bench',index:1,playerId:old});
 ok(t.bench[1]===a.id&&team.tactics().stands.some(x=>x.id===old),'swap');
 const ids=[...t.lineup,...t.bench];ok(new Set(ids).size===21,'unique');
 await core.save();await core.open(core.current);ok(g().tactics.bench[1]===a.id,'saved');
 return forms;
}));
