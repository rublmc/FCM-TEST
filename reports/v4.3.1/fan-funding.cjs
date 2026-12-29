const assert=require('node:assert/strict');
const fs=require('node:fs/promises');

(async()=>{
  const text=await fs.readFile('candidates/v4.3.1/fan-funding.js');
  const {projectContribution,acceptedContribution,rememberFundingSeason}=await import('data:text/javascript;base64,'+text.toString('base64'));
  const club={id:'small'};
  const finances={income:4000000,expense:3600000,peak:2650000};
  rememberFundingSeason(club,{season:'2025/26',...finances});
  rememberFundingSeason(club,{season:'2024/25',...finances});
  rememberFundingSeason(club,{season:'2024/25',income:1});
  assert.equal(club.fanFunding.history.length,2);
  const input={state:club.fanFunding,career:{},season:'2026/27',cash:2600000,peak:2690000,obligations:0,
    mood:72,reputation:52,roll:.01,project:{key:'nlz-2',cost:1500000}};
  const amount=projectContribution(input);
  assert.equal(amount,80000);
  assert.equal(projectContribution({...input,roll:.89}),0);
  assert.equal(projectContribution({...input,mood:45}),0);
  assert.equal(projectContribution({...input,cash:10000,peak:20e6}),0);
  assert.equal(projectContribution({...input,cash:2600000,peak:3200000}),0);
  assert.equal(projectContribution({...input,obligations:1700000}),0);
  assert.equal(projectContribution({...input,state:{...input.state,lastOffer:'2025/26'}}),0);
  assert.equal(projectContribution({...input,career:{lastOffer:'2025/26'}}),0);
  assert.equal(projectContribution({...input,career:{paid:1450000}}),50000);
  assert.equal(projectContribution({...input,career:{paid:1500000}}),0);
  assert.equal(projectContribution({...input,state:{history:[input.state.history[0]]}}),0);
  const rich={history:input.state.history.map(r=>({...r,income:60000000,peak:25000000}))};
  assert.equal(projectContribution({...input,state:rich}),0);

  const offer={status:'accepted',season:input.season,project:input.project.key,cost:input.project.cost,
    amount,expires:'2027-01-30',reserve:300000};
  const day={season:input.season,today:'2026-07-14',cash:input.cash,obligations:0};
  assert.equal(acceptedContribution(offer,input.project,day),amount);
  assert.equal(acceptedContribution({...offer,status:'offered'},input.project,day),0);
  assert.equal(acceptedContribution({...offer,status:'paid'},input.project,day),0);
  assert.equal(acceptedContribution({...offer,status:'declined'},input.project,day),0);
  assert.equal(acceptedContribution(offer,{...input.project,key:'nlz-3'},day),0);
  assert.equal(acceptedContribution(offer,input.project,{...day,today:'2027-01-31'}),0);
  assert.equal(acceptedContribution(offer,input.project,{...day,season:'2027/28'}),0);
  assert.equal(acceptedContribution(offer,input.project,{...day,cash:1400000}),0);
  assert.equal(acceptedContribution({...offer,amount:400000},input.project,day),0);
  console.log('Fördergrenzen, Forderungen, historische Liquidität, Karriere- und Vereinssperre sowie Projektbindung geprüft.');
})().catch(err=>{console.error(err);process.exitCode=1;});
