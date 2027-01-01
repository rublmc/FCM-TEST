p.on("console",m=>{if(m.text().startsWith("DATES"))console.log(m.text())});
console.log(await p.evaluate(async country=>{
 const draft=core.prepare(0);
 const tier=country.endsWith('2')?1:0;country=country.slice(0,2);const league=draft.leagues(country)[tier];
 await draft.create('QA',[country],country,league.clubs[0].id);
 const G=g(),before=G.meta.currentDate;
 const dates=G.schedule[getUserLeagueId()].matchdays.map(a=>a.date);
 console.log('DATES',country,before,dates[0],dates.at(-1),closeDate());
 ok(new Set(dates).size===dates.length&&dates.every(d=>d>=before&&d<=closeDate()),'dates '+country);
 const rounds=Object.values(G.cups.comps).flatMap(c=>c.rounds.map(r=>r.date));ok(!dates.some(x=>rounds.includes(x)),"cup collision "+country);console.log("DATES cup",rounds.sort().at(-1));
 G.meta.phase='season';finishSeasonAndAdvance();
 ok(Object.keys(G.prevStandings).length>0,'standings');
 const after=G.meta.currentDate;
 ok(after>dates.at(-1)&&after===G.career.wallet.cursor,'calendar '+country);
 await core.save();await core.open(core.current);ok(g().meta.currentDate===after,'reload');
 return [country,before,dates.length,dates[0],dates.at(-1),after];
},process.argv[3]));
