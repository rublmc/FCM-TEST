console.log(await p.evaluate(async tier=>{
 const d=core.prepare(0),leagues=d.leagues('DE');
 if(tier)await d.create('Neutral',['DE'],'DE',leagues[tier].clubs[0].id);
 const log=[];
 const sum=v=>v.reduce((a,b)=>a+b,0);
 for(let season=0;season<(tier?3:5);season++){
  const G=g(),id=G.activeClubId,seasonId=G.meta.season,lid=getUserLeagueId(),n=getLeagueTotalMatchdays(lid);
  const old=kitLedger(),s=old.sales,sets=c.uniforms().sets.map((x,j)=>({...x,pattern:(season+1+j)%6}));
  c.saveKits(id,sets,true);
  let cash=0;
  for(let i=1;i<=n;i++){
   const first=bookLeagueMatchdayIncome(lid,n,i);
   cash+=first.merch;
   const before=club().budget;
   ok(!bookLeagueMatchdayIncome(lid,n,i).merch&&club().budget===before,'duplicate');
   const end=new Date(+new Date(s.cursor)+604800000).toISOString().slice(0,10);
   kitClock(end,s.cursor);
   kitClock(end,end);
   ok(sum(s.net)===cash&&s.weeks.length===i&&club().budget===before,'weekly '+[season,i,cash,sum(s.net),s.weeks.length,s.cursor,before-club().budget]);
  }
  ok(G.finance.incomeItems.merch===cash,'ledger '+G.finance.incomeItems.merch+' '+cash);
  const time=performance.now();
  G.meta.phase='season';finishSeasonAndAdvance();
  const ms=Math.round(performance.now()-time);
  const w=g().clubs[id].outfits,h=w.history[0];
  ok(g().meta.season!==seasonId&&h.season===seasonId&&sum(h.net)===cash,'archive');
  ok(c.uniforms().sets[0].pattern===season+1,'next');
  for(let i=0;i<3;i++)ok(h.plain[i]+sum(Object.values(h.players).map(p=>p.units[i]))===h.units[i],'pieces');
  log.push([tier,seasonId,lid,n,cash,h.units,sum(h.cost),JSON.stringify(w).length,ms]);
 }
 await core.save();const before=JSON.stringify(c.uniforms().history);await core.open(core.current);
 ok(before===JSON.stringify(c.uniforms().history),'save');
 return log;
},Number(process.argv[3])));
