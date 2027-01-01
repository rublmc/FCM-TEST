await test(()=>{
 team.tactic("auto");const initial=structuredClone(g()),out=[];
 for(const [lv,staff] of [[0,0],[1,0],[2,0],[3,0],[3,3]]){
 reset(initial);
 const G=g(),q=G.career.wallet.personal,t=ensureTrainingInitialized();
 q.completed=lv?[0,1,2,3].map(track=>({op:'course',track,level:lv-1,due:'2026-07-01'})):[];
 q.levels={2:lv};
 for(const role of Object.keys(dev.roles))G.staff[role]={role,id:role,name:role,quality:2,education:Array(staff).fill({due:'2026-07-01'})};
 const ai=Object.values(G.clubs).find(a=>a.id!==G.activeClubId&&players(a.id).length>10);
 const avg=(arr,f)=>+(arr.reduce((v,p)=>v+f(p),0)/arr.length).toFixed(5);
 const random=n=>{let seed=n;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296};
 let points=0,diff=0;for(let season=1;season<=5;season++){
 const y=2025+season;G.meta.season=y+'/'+String(y+1).slice(-2);G.meta.phase='season';G.meta.currentDate=y+'-08-03';
 const squad=players(),other=players(ai.id);t.mode='manual';
 for(let i=0;i<7;i++)t.plan[i]={am:i===1?'taktik':i===4?'pressing':'kondition',pm:i%2?'frische':'technik'};
 for(let w=0;w<34;w++){
 random(1000*season+w);
 const start=reminderDate(y+'-08-03',w*7);G.meta.currentDate=start;
 squad.forEach(p=>{p.fit=Math.max(50,(p.fit??100)-25);if(p.injuredMatches>0)p.injuredMatches--});
 processTrainingDays(start,reminderDate(start,7));
 random(50000+season*100+w);
 const opponent=Object.values(G.clubs).filter(a=>a.id!==G.activeClubId&&a.leagueId===club().leagueId)[w%17]||ai;
 const fixture={homeId:w%2?opponent.id:G.activeClubId,awayId:w%2?G.activeClubId:opponent.id};
 simulateSingleMatch(fixture,false);
 const margin=(fixture.homeGoals-fixture.awayGoals)*(w%2?-1:1);
 points+=margin>0?3:margin===0?1:0;diff+=margin;
 if(w%6===0)for(const p of squad)adjustPlayerMotivation(p,conversation(p,1));
 }
 random(y);advanceYouthLeague((y+1)+'-06-30',y+'-08-01');
 const youth=G.youthAcademy.players;
 const train=avg(squad,getTrainingSeasonBonus);
 for(const [i,group] of [squad,other].entries()){
 random(y+i*100);
 for(const p of group){p.seasonApps=24;p.seasonMinutes=1800;const r=evaluatePlayerSeasonDevelopment(p,0,i===0);p.rating=r.newRating;p.base=undefined;p.age++}
 }
 if([3,5].includes(season)){
 const a={season,lv,staff,points,diff,team:t.team.tactics,fit:getTeamFreshness(),train,player:avg(squad,p=>p.rating),ai:avg(other,p=>p.rating),mood:avg(squad,p=>p.motivation),youth:youth.length?avg(youth,p=>p.rating):null,absences:(G.career.coDays||[]).filter(a=>a.season===G.meta.season).length,speech:conversation({nat:'AR'},1),offer:dev.offer(G.career,'ES'),negotiation:privateProfile().score(1,1)};
 out.push(a);console.log('QA',JSON.stringify(a));ok(Number.isFinite(a.fit)&&a.absences<=4&&a.offer<=1.1&&a.speech<=1.1,'caps');
 }
 resetTrainingAfterSeason();
 }
 }
 return out;
});
