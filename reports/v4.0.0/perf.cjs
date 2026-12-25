const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const target=process.argv[2]||'3500';
(async()=>{
  const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const page=await b.newPage({serviceWorkers:'block'});
    await page.goto((process.env.BASE||'http://127.0.0.1:3000/')+'test-v'+target+'/');
    await page.waitForSelector('[data-action=career]');
    const result=await page.evaluate(async()=>{
      let seed=552;
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      Date.now=()=>1783339200000;
      const {core,clubOps,matchOps}=await import('./kernel.js');
      const d=core.prepare(0);
      const start=performance.now();
      await d.create('Michi',d.countries.map(c=>c.id??c[0]),'DE',d.leagues('DE')[0].clubs[0].id);
      const create=performance.now()-start;
      const measurements={};
      await core.preference('sound',false);
      const nav=await import('./club.js');
      for(const [key,mode] of [['contracts','Verträge'],['market','Spielersuche']]){
        const runs=[];
        for(let i=0;i<12;i++){
          const begin=performance.now();
          const data=nav.clubPage('market',mode);
          if(!data.length)throw Error('Missing squad');
          runs.push(performance.now()-begin);
        }
        const sorted=runs.slice(2).sort((a,b)=>a-b);
        measurements[key]=Number(sorted[5].toFixed(2));
      }
      return {playersInSquad:core.snapshot().count,create:Number(create.toFixed(2)),...measurements};
    });
    assert.ok(result.playersInSquad);
    console.log(JSON.stringify({version:target,ms:result}));
  }finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
