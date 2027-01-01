console.log(await p.evaluate(async()=>{
 const {pitch}=await import('./team.js');team.tactic('auto');
 const t=team.tactics(),map=new Map(t.squad.map(p=>[p.id,p]));
 const availability=new Map(t.squad.map(p=>[p.id,{fitness:85,grade:7}]));
 const node=document.createElement('div');node.style.width='330px';document.body.append(node);
 const times=[];
 for(let i=0;i<6;i++){
  const start=performance.now();
  for(let n=0;n<40;n++){node.innerHTML=pitch(t,map,{availability});void node.offsetHeight}
  if(i)times.push((performance.now()-start)/40);
 }
 return times;
}));
