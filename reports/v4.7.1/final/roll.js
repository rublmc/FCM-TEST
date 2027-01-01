await test(async()=>{
 const result=[];
 for(const country of ['DE','BR','US']){
 const draft=core.prepare(0);
 const league=draft.leagues(country)[0];
 if(!league){result.push(country+' missing');continue}
 await draft.create('QA',[country],country,league.clubs[0].id);
 const G=g(),before=G.meta.currentDate;
 const dates=G.schedule[getUserLeagueId()].matchdays.map(a=>a.date);
 ok(new Set(dates).size===dates.length&&dates.every(d=>d>=before&&d<=closeDate()),'dates '+country);
 G.meta.phase='season';finishSeasonAndAdvance();
 const after=G.meta.currentDate;
 console.log('QA',country,before,after,dates[0],dates.at(-1),G.career.wallet.cursor);
 ok(after>dates.at(-1)&&after===G.career.wallet.cursor,'calendar '+country);
 await core.save();await core.open(core.current);ok(g().meta.currentDate===after,'reload');
 result.push([country,before,after]);
 }
 return result
});
