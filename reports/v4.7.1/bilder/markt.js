p.setDefaultTimeout(10000);
await test(async()=>{
 const w=g().career.wallet;
 const keys=new Set();
 for(let i=0;i<60;i++){
  const offers=wealth.offers({...w,cursor:new Date(Date.UTC(2026,i,1)).toISOString()});
  for(const a of offers){ok(wealth.artwork(a)===a.imageId,'unstable');keys.add(a.imageId)}
 }
 ok(keys.size===140,'coverage '+keys.size);
 w.cash=2000000;
 return keys.size;
});
for(const [tab,kind,count] of [['Fahrzeuge','fahrzeuge',10],['Luxusgegenstände','uhren',1]]){
 await p.evaluate(t=>location.hash='wealth/'+t,tab);
 const imgs=p.locator('button[data-action^="club:asset:"] img[src*="/'+kind+'/"]');
 await imgs.first().waitFor();assert.equal(await imgs.count(),count);
 for(const width of [320,375,430,1280,390]){
  await p.setViewportSize({width,height:844});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 }
 await imgs.first().scrollIntoViewIfNeeded();await imgs.first().evaluate(i=>i.decode());
 if(engine==='chromium')await p.screenshot({path:'reports/v4.7.1/bilder/'+kind+'.jpg',quality:85});
 const src=await imgs.first().getAttribute('src');await imgs.first().click();
 const big=p.locator('dialog[open] img.object-preview.large');await big.waitFor();
 assert.equal(await big.getAttribute('src'),src);await big.evaluate(i=>i.decode());
 await p.click('[data-action^="club:buy"]');await p.waitForFunction(()=>!document.querySelector('dialog[open]'));
}
await test(async()=>{
 const w=g().career.wallet;
 ok(w.assets.length===2,'buy');
 w.assets[0].imageId='';delete w.assets[1].imageId;
 await core.save();await core.open(core.current);
 const v=g().career.wallet;wealth.accrue(g(),v.cursor);
 ok(v.assets.every(a=>a.imageId&&a.imageId===wealth.artwork(a))&&w.cash===v.cash,'migration');
 await core.save();return v.assets.map(a=>a.imageId)
});
const download=p.waitForEvent('download');await p.evaluate(async()=>{window.showSaveFilePicker=undefined;await core.export(core.current,()=>true)});
const raw=fs.readFileSync(await(await download).path(),'utf8');
assert(!raw.includes('data:image/webp'));
await p.evaluate(async raw=>{
 const id=await core.import(new File([raw],'Neutral.json'));await core.open(id);
 const w=g().career.wallet;
 ok(w.assets.length===2&&w.assets.every(a=>a.imageId===wealth.artwork(a)),'import');
 for(const a of [...w.assets])c.privateDeal({op:'sell',id:a.id,amount:a.value,date:w.cursor,seq:w.seq,clubId:g().activeClubId,slot:core.current});
 ok(!w.assets.length,'sell');
},raw);
console.log('OK',engine);
