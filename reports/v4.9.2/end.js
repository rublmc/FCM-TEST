console.log(await p.evaluate(async()=>{
 const D=core.prepare(0);
 await D.create('Neutral',['US'],'US',D.leagues('US')[0].clubs[0].id);
 const G=g(),before=G.meta.season,end=y(),lid=getUserLeagueId();
 const uid=G.activeClubId;
 ok(closeDate()===end+'-12-31','cutoff');
 G.staff.co={id:'season-test',name:'QA',role:'co',salary:10000,quality:2,untilYear:end};
 const money=()=>[G.clubs[uid].budget,G.career.wallet.cash,G.career.wallet.booking,G.meta.season];
 G.meta.phase='season';finishSeasonAndAdvance();
 ok(!G.staff.co&&G.meta.season!==before,'expiry');
 ok(G.prevStandings[lid].length===15&&G.clubs[uid].leagueId===lid,'division');
 const ids=['cl','el','ecl'].flatMap(id=>G.cups.comps[id].teams);
 ok(new Set(ids).size===ids.length&&!ids.includes(uid),'qualification');
 const booked=money();
 ok(!finishSeasonAndAdvance()&&JSON.stringify(money())===JSON.stringify(booked),'double rollover');
 await core.save();await core.open(core.current);ok(g().clubs[uid].budget===booked[0]&&g().career.wallet.cash===booked[1],'finance');
 return [G.meta.currentDate,ids.length,G.prevStandings[lid].length];
}));
