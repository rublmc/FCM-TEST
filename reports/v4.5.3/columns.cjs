const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const e=process.argv[2],b=await require('playwright')[e].launch(e==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const p=await b.newPage({serviceWorkers:'block'});
 await p.route('**/match.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(process.env.FCM_CANDIDATE_ROOT+'/match.js','utf8')+'\nexport {fixtureCells,fixtureTable};'}));
 await p.goto(process.env.BASE);await p.waitForSelector('[data-action=career]');
 await p.evaluate(async()=>{
 const {fixtureCells,fixtureTable}=await import('./match.js');
 const image=(w,h)=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><ellipse cx="50%" cy="50%" rx="50%" ry="50%" fill="white"/></svg>');
 const badges=[image(64,64),image(600,60),image(10,300),null];
 const rows=badges.map((src,i)=>fixtureCells({homeName:i?'Sportgemeinschaft Langnamen-Stadt 1904 e. V.':'A',awayName:i?'B':'Fußballvereinigung Hintertupfingen',homeCrest:src,awayCrest:badges[3-i],et:i===1,pens:i===2?{h:11,a:10}:null},i?'0:0':'12:10'));
 document.body.innerHTML='<main style="padding:24px">'+fixtureTable(rows)+'<section class="live-section-content" style="padding:0">'+fixtureTable(rows)+'</section></main>';
 await Promise.all([...document.images].map(img=>img.decode()));
 });
 for(const width of [320,375,390,430,1280]){
 await p.setViewportSize({width,height:844});
 const result=await p.evaluate(()=>{
 const center=node=>{let b=node.getBoundingClientRect();return b.x+b.width/2};
 const all=()=>[...document.querySelectorAll('tbody tr')].map(tr=>[...tr.querySelectorAll('.crest, .cell-value')].map(center));
 const before=all();document.querySelectorAll('.cell-value').forEach(el=>el.textContent='15:11');
 return [before.length,before.every(x=>x.length===3&&x.every((v,i)=>Math.abs(v-before[0][i])<1&&Math.abs(v+ x[2-i]-innerWidth)<2)),JSON.stringify(before)===JSON.stringify(all()),document.documentElement.scrollWidth<=innerWidth,[...document.querySelectorAll('td,th')].every(c=>c.scrollWidth<=c.clientWidth+1),[...document.images].every(i=>getComputedStyle(i).objectFit==='contain'),document.body.innerText.includes('11:10'),document.body.innerText.includes('n. V.')];
 });assert.deepEqual(result,[8,true,true,true,true,true,true,true],e+width+' '+result);
 }
 console.log(e,'OK')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
