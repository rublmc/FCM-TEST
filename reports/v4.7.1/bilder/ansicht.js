p.setDefaultTimeout(15000);
for(const [tab,kind] of [['Fahrzeuge','fahrzeuge'],['Luxusgegenstände','uhren']]){
 await p.evaluate(t=>location.hash='wealth/'+t,tab);
 const img=p.locator('button[data-action^="club:asset:"] img[src*="/'+kind+'/"]').first();
 await img.waitFor();await img.evaluate(i=>i.scrollIntoView({block:'start'}));
 await p.waitForTimeout(600);
 await p.evaluate(()=>Promise.all(Array.from(document.querySelectorAll('img.object-preview')).filter(i=>i.getBoundingClientRect().top<innerHeight).map(i=>i.decode())));
 if(engine==='chromium')await p.screenshot({path:'reports/v4.7.1/bilder/'+kind+'-markt.jpg',quality:90});
 await img.click();
 const big=p.locator('dialog[open] img.object-preview.large');await big.waitFor();
 await big.evaluate(i=>i.decode());
 for(const width of [320,375,430,1280,390]){
  await p.setViewportSize({width,height:844});assert(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],dialog[open] button')].every(e=>e.scrollWidth<=e.clientWidth+2)),String(width))
 }
 if(engine==='chromium')await p.screenshot({path:'reports/v4.7.1/bilder/'+kind+'-detail.jpg',quality:90});
 await p.locator('dialog[open] button').first().click();await p.waitForTimeout(600);
}
await test(async()=>{
 const ids=new Set();
 for(let i=0;i<60;i++)for(const a of wealth.offers({...g().career.wallet,cursor:new Date(Date.UTC(2026,i,1)).toISOString()}))if(/^fahrzeuge|^uhren/.test(a.imageId))ids.add(a.imageId);
 const times=[];
 for(const id of ids){
  const res=await fetch('./assets/privatleben/'+id+'.webp');const blob=await res.blob();
  const url=URL.createObjectURL(blob),i=new Image(),t=performance.now();i.src=url;await i.decode();times.push(performance.now()-t);
  ok(i.naturalWidth===640&&i.naturalHeight===360,'dimensions');URL.revokeObjectURL(url);
 }
 times.sort((a,b)=>a-b);return [times.length,times[24],times[25],times[47]];
});
