const assert=require('node:assert/strict');
const fs=require('node:fs/promises');

async function main(){
  const files=process.argv.slice(2);
  assert(files.length,'Private Saisonprüfstände als Dateipfade angeben');
  const code=await fs.readFile('candidates/v4.3.1/fan-funding.js');
  const {FUNDING_RULES,projectContribution}=await import('data:text/javascript;base64,'+code.toString('base64'));
  for(const file of files){
    const snapshot=JSON.parse(await fs.readFile(file,'utf8'));
    assert(snapshot.resume.completed>=2,'Zwei volle Beobachtungssaisons erforderlich');
    const state=JSON.parse(snapshot.resume.save);
    const tiers=new Map();
    for(const club of Object.values(state.clubs)){
      if(club.id===state.activeClubId)continue;
      const history=club.aiFinanceHistory?.slice(0,2)||[];
      if(history.length<2||history.some(h=>![h.opening,h.closing,h.revenue,h.costs,h.net,h.development].every(Number.isFinite)))continue;
      const tier=state.leagues[club.leagueId]?.tier||1;
      if(!tiers.has(tier))tiers.set(tier,{clubs:0,eligible:0,wealthExcluded:0,medianGrant:0,highestGrant:0,grants:[]});
      const row=tiers.get(tier);
      row.clubs++;
      const [last]=history;
      const observed=history.map(h=>({season:h.season,income:h.revenue,expense:h.costs,peak:Math.max(h.opening,h.closing)}));
      const meanIncome=observed.reduce((sum,h)=>sum+h.income,0)/observed.length;
      const currentPeak=Math.max(club.budget,...observed.map(h=>h.peak));
      if(meanIncome>FUNDING_RULES.maxAnnualIncome||currentPeak>Math.min(FUNDING_RULES.maxHistoricCash,meanIncome*FUNDING_RULES.cashToIncome))row.wealthExcluded++;
      // Isolate eligibility from probability. Replay the previous real outlay and annual balance against current cash.
      if(last.solidarity)continue;
      const amount=projectContribution({state:{...club.fanFunding,history:observed},season:state.meta.season,
        cash:club.budget+last.net+last.development,peak:club.budget,obligations:0,mood:70,
        reputation:club.reputation||50,roll:0,project:{cost:last.development}});
      if(amount){row.eligible++;row.grants.push(amount);}
    }
    for(const row of tiers.values()){
      row.grants.sort((a,b)=>a-b);
      row.medianGrant=row.grants[Math.floor(row.grants.length/2)]||0;
      row.highestGrant=row.grants.at(-1)||0;
      delete row.grants;
    }
    console.log(JSON.stringify({profile:snapshot.result.profile,seed:snapshot.identity.seed,strategy:snapshot.identity.strategy,
      seasons:snapshot.resume.completed,tiers:Object.fromEntries(tiers)}));
  }
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
