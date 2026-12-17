const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const {startCareer}=require('./fixtures.cjs');
const base=process.env.FCM_URL || 'http://127.0.0.1:3000/test-v2000';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',locale:'de-DE'});
  await page.goto(base+'/start.html');
  await page.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:90000});
  fs.mkdirSync('reports/v2.0.0/screenshots',{recursive:true});
  for (const mode of ['light','dark']) {
   if(await page.locator('html').getAttribute('data-color-mode')!==mode) await page.locator('#fresh-setup-mode').click();
   for(const width of [390,1440]){
    await page.setViewportSize({width,height:900});
    await page.screenshot({path:`reports/v2.0.0/screenshots/start-${mode}-${width}.png`});
   }
  }
  await page.setViewportSize({width:390,height:844});
  await startCareer(page,base,'Fresh Kontrasttest');
  const results={};
  for(const mode of ['light','dark']){
   results[mode]=await page.evaluate(mode=>{
    setFreshMode(mode);
    const root=getComputedStyle(document.documentElement);
    const hex=key=>{
        const raw=root.getPropertyValue(key).trim().slice(1);
        const full=raw.length===3?[...raw].map(char=>char+char).join(''):raw;
        return full.match(/../g).map(value=>parseInt(value,16));
    };
    const rgb=value=>value.match(/[\d.]+/g).slice(0,3).map(Number);
    const luminance=channels=>channels.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
     .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
    const ratio=(a,b)=>{const vals=[luminance(a),luminance(b)].sort((x,y)=>y-x);return (vals[0]+.05)/(vals[1]+.05);};
    const nav=getComputedStyle(document.querySelector('.bmh-nav button.active'));
    const control=document.querySelector('[data-standard-view="search"]').getBoundingClientRect();
    return {text:ratio(hex('--fresh-ink'),hex('--fresh-surface')),muted:ratio(hex('--fresh-muted'),hex('--fresh-surface')),
     activeNav:ratio(rgb(nav.color),rgb(nav.backgroundColor)),searchTarget:[control.width,control.height]};
   },mode);
   assert.ok(results[mode].text>=4.5 && results[mode].muted>=4.5 && results[mode].activeNav>=4.5,JSON.stringify(results));
   assert.ok(results[mode].searchTarget.every(v=>v>=44));
  }
  fs.writeFileSync('reports/v2.0.0/oberflaechen-chromium.json',JSON.stringify({passed:true,results},null,2));
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
