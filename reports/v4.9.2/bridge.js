console.log(await p.evaluate(async()=>{
 const result=[];
 for(const [from,to] of [['DE','BR'],['BR','DE'],['EN','US'],['US','EN'],['DE','NO']]){
  const d=core.prepare(0);
  await d.create('QA',[from,to],from,d.leagues(from)[0].clubs[0].id);
  const old=g(),date=old.meta.currentDate,balance=old.career.wallet.cash;
  const target=d.leagues(to)[0].clubs[0].id;
  getCurrentStation().seasons.push({season:'2025/26',league:'QA',rank:1,size:18});
  old.career.dismissal={clubId:old.activeClubId};
  const res=await invite(target);ok(res.ok,res.error);
  const G=g(),dates=G.schedule[getUserLeagueId()].matchdays.map(md=>md.date);
  ok(G.meta.currentDate===date&&G.career.wallet.cash===balance&&dates[0]>=date&&G.activeClubId===target,'switch '+to);
  ok(G.career.stations.length===2&&dates.every((x,i)=>!i||x>dates[i-1]),'records');
  await core.open(core.current);ok(g().activeClubId===target&&g().meta.currentDate===date,'reload');
  const before=closeDate();g().meta.phase="season";finishSeasonAndAdvance();
  const after=g().meta.currentDate;
  ok(after>before && after>dates.at(-1) && after===g().career.wallet.cursor,'bridge '+from);
  ok(g().schedule[getUserLeagueId()].matchdays.every(m=>m.date>=after&&m.date<=closeDate()),'new dates');
  await core.save();await core.open(core.current);ok(g().meta.currentDate===after,'bridge reload');
  result.push([from,to,date,dates.at(-1),before,g().meta.currentDate,g().career.wallet.cursor]);
 }
 return result;
}));
