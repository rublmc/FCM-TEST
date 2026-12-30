"""Instrument a private copy of the previous Playwright runner."""
from pathlib import Path
import sys
s=Path('reports/v4.5.0/season.cjs').read_text()
s=s.replace('assert.equal(sportsStart.identity.seed,seed);','').replace('assert.equal(sportsStart.resume.completed,3);','assert([1,3,10,20].includes(sportsStart.resume.completed));').replace('rng:sportsStart.resume.rng','rng:seed')
s=s.replace('let qaFinance=[];', '''let qaFinance=[],renewed=0,managed=0;
function audit(){
 const wages=aiPayrollByClub();
 const clubs={...GameState.clubs,...GameState.worldClubs};
 const squads=new Map();
 for(const p of GameState.players){
  if(!clubs[p.clubId])continue;
  if(!squads.has(p.clubId))squads.set(p.clubId,[]);
  squads.get(p.clubId).push(p)
 }
 const rows=Object.entries(clubs).map(([id,c])=>{
  const players=squads.get(id)||[], h=c.aiFinanceHistory?.[0]||{};
  if(!Number.isFinite(c.budget)||players.length<11||!players.some(p=>p.pos==='TW'))throw Error('Kader oder Kasse');
  if(new Set(c.aiFinanceHistory?.map(x=>x.season)).size!==c.aiFinanceHistory?.length && c.aiFinanceHistory)throw Error('Doppelte Saison');
  return [id,GameState.leagues[c.leagueId]?.tier||0,c.budget,wages.get(id)||0,h.revenue,h.costs,h.fanFunding||0,players.map(p=>[p.id,p.rating,p.age,p.pot,p.isRegen?1:0,p.pos,p.salary,calculateMarketValue(p),p.contractUntil,p.talent])]
 });
 return {rows,renewed,managed,user:GameState.activeClubId}
}''')
s=s.replace("await core.preference('coLineup',true);","await core.preference('coLineup',true);await window.seasonLog('audit',audit());")
s=s.replace("await window.seasonLog('finance',qaFinance.splice(0));","qaFinance[0].audit=audit();await window.seasonLog('finance',qaFinance.splice(0));")
s=s.replace("console.log(kind,JSON.stringify(data));","if(kind==='audit'){result.initial??=data;return} console.log(kind,data.finished||data.date||'');")
s=s.replace('qa_renewals++;p.salary','renewed++;qa_renewals++;p.salary')
s=s.replace("        clubOps.action('ticket'", """        for(const p of getClubPlayers().filter(p=>p.contractUntil<=getCurrentSeasonEndYear()&&!p.loanFrom&&!p.pendingMove&&!contractExtensionBlockReason(p)).sort((a,b)=>b.rating-a.rating).slice(0,4)){
          const until=p.contractUntil;
          clubOps.decide('contract',p.id);
          const deal=clubOps.negotiation();
          if(deal?.status==='open'){
           const values=Object.fromEntries(deal.form.map(f=>[f.key,String(f.key==='nego-salary'?Math.max(...f.options.map(x=>+x[0])):f.initial)]));
           clubOps.submit(values);
           if(p.contractUntil>until)managed++;
          }
          if(activeNegotiation)clubOps.decide('cancel');
        }
        clubOps.action('ticket'""")
s=s.replace(".replace('GameState.transferNews.unshift(entry);'",".replace('p.contractUntil=seasonEnd+years;', 'renewed++;p.contractUntil=seasonEnd+years;').replace('GameState.transferNews.unshift(entry);'")
Path(sys.argv[1]).write_text(s)
