const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit}=require('playwright');

const engine=process.argv[2]||'chromium';
const base=process.env.BASE;

(async()=>{
 const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  const context=await browser.newContext({serviceWorkers:'block'});
  for(const [kind,file] of [['sound',process.env.AUDIO_FIXTURE],['graphics',process.env.GRAPHICS_FIXTURE],['database',__dirname+'/../../fixtures/v2.3.0/neutral-database.zip']])
    await context.route('**/update-fixture-'+kind+'.zip',route=>route.fulfill({body:fs.readFileSync(file),contentType:'application/zip'}));
  const page=await context.newPage();
  await page.goto(base+'fcm-live-source/start.html');
  await page.waitForSelector('#btn-new-game');
  const before=await page.evaluate(async()=>{
    if(FCM_TEST_MODE)throw Error('Live-Profil nicht aktiv');
    await storeInit();
    useCareerDatabase(buildFictionalDatabase(),FICTIONAL_DB_ID);
    Object.assign(GameState.meta,{managerName:'Lokale Freigabeprobe',selectedCountry:'DE',playableCountries:null});
    resetCareerFields('fiction-bl1-1');
    const saved=encodeSaveState(GameState);
    if(!await saveSlotAtomic('update-seed',saved,GameState,{activate:true}))throw Error('Speichern fehlgeschlagen');
    for(const kind of ['sound','graphics','database']){
      const bytes=await (await fetch('/update-fixture-'+kind+'.zip')).arrayBuffer();
      await PackageStore.install(new File([bytes],kind+'.zip'),kind);
    }
    const packages=await Promise.all(PackageStore.all().map(async item=>[item.key,[...new Uint8Array(await crypto.subtle.digest('SHA-256',item.archive))]]));
    return {packages};
  });
  await page.goto(base+'fcm-live-source/index.html');
  await page.waitForFunction(()=>window.FCM_APP_LOADED);
  before.saved=await page.evaluate(async()=>{
    await saveGameNow();
    return storeGet(slotKey('update-seed'));
  });
  const candidate=fs.readFileSync('candidates/v4.0.0/kernel.js','utf8');
  assert.match(candidate,/const FCM_TEST_MODE=true, FCM_TEST_BUILD='4000'/);
  // Only serve the rehearsal in this isolated browser context and local origin.
  await context.route('**/test-v4000/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:
    candidate.replace('const FCM_TEST_MODE=true','const FCM_TEST_MODE=false')+
    '\nexport const rehearsal={read:()=>storeGet(slotKey("update-seed")),packages:()=>PackageStore.all()};'}));
  await page.goto(base+'test-v4000/');
  await page.waitForSelector('[data-action=continue]');
  const after=await page.evaluate(async()=>{
    const {core,rehearsal}=await import('./kernel.js');
    const initial=rehearsal.read();
    await core.open('update-seed');
    const packages=await Promise.all(rehearsal.packages().map(async item=>[item.key,[...new Uint8Array(await crypto.subtle.digest('SHA-256',item.archive))]]));
    return {initial,saved:rehearsal.read(),packages};
  });
  assert.equal(after.initial,before.saved);
  const byKey=(a,b)=>a[0].localeCompare(b[0]);
  assert.deepEqual(after.packages.sort(byKey),before.packages.sort(byKey));
  const a=JSON.parse(before.saved),b=JSON.parse(after.saved);
  for(const key of ['players','clubs','leagues','tactics','schedule','captain','training','inbox','intl'])
    if(a[key]!==undefined)assert.deepEqual(b[key],a[key],key);
  assert.equal(b.activeClubId,a.activeClubId);
  assert.equal(b.meta.season,a.meta.season);
  console.log(engine,'synthetic same-origin live rehearsal: existing save opens and all three package archives are byte-identical');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
