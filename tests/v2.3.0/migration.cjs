const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {chromium,devices}=require('playwright');
const fixture=process.env.FCM_FIXTURES || 'fixtures-neutral';
let deployment='baseline';
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.mp3':'audio/mpeg'};
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://127.0.0.1').pathname;
  const root=path.resolve(deployment==='refresh'?'source':deployment);
  const route=path.resolve(root,'.'+pathname);
  if(!route.startsWith(root+path.sep))throw Error();
  let bytes=await fs.readFile(route);
  if(deployment==='refresh'&&pathname==='/sw.js')bytes=Buffer.from(bytes.toString().replace("CACHE_PREFIX + '2300-","CACHE_PREFIX + '2300-test-update-"));
  res.writeHead(200,{'Content-Type':mime[path.extname(route)]||'application/octet-stream','Cache-Control':'no-store'}).end(bytes);
 }catch(e){res.writeHead(404).end();}
});

async function main(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const context=await browser.newContext({...devices['iPhone 13']});
  const page=await context.newPage();
  const errors=[];
  if(process.env.DEBUG_MIGRATION) {
    page.on('console',m=>console.log(m.text().slice(0,200)));
    page.on('requestfailed',r=>console.log('FAIL',r.url()));
    page.on('framenavigated',f=>console.log('NAV',f.url()));
    page.on('pageerror',e=>console.log('ERR',e.message));
  }
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.accept());
  await page.goto(origin+'/start.html');
  await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:90000});
  await page.locator('#btn-new-game').click();
  await page.locator('[data-career-db="fictional"]').click();
  await page.locator('#input-manager-name').fill('PWA Migration');
  await page.locator('#btn-step1-next').click();
  await page.locator('#btn-world-next').click();
  await page.locator('.country-select-btn[data-country="DE"]').click();
  await page.locator('.club-pick-btn[data-club="fiction-bl1-1"]').click();
  const ready=()=>page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId==='fiction-bl1-1'&&document.querySelector('#main-viewport').childElementCount);
  await ready();
  await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:90000});
  await page.evaluate(()=>{autoPickBestLineup(false);return saveGameNow();});
  const before=await page.evaluate(()=>({id:getActiveSlotId(),save:storeGet(slotKey(getActiveSlotId())),lineup:GameState.tactics.lineup,bench:GameState.tactics.bench}));
  const dormant=await page.evaluate(async()=>{
   const saved=storeGet(slotKey(getActiveSlotId()));const id=createSlotId();
   if(!await saveSlotAtomic(id,saved,GameState))throw Error('Inaktiver Slot');
   return {id,saved};
  });
  if(process.env.FCM_COLD){
    // Exercise the previously broken startup with a saved slot, using an isolated origin.
    const fault=page.waitForEvent('pageerror',{predicate:err=>err.message.includes('describeSlotProgress')});
    await page.goto(origin+'/start.html');
    const baselineError=(await fault).message;
    assert.equal(await page.locator('#btn-continue-game').count(),0);
    assert.deepEqual(errors,[baselineError]);
    deployment='source';
    await page.evaluate(async()=>{await (await navigator.serviceWorker.ready).update();});
    await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting,null,{timeout:90000});
    const next=await context.newPage();
    const client=await context.newCDPSession(next);
    // No original window may remain open while the old worker is in control.
    // Wait for the browser to actually activate the downloaded revision.
    const events=[];
    const activation=new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('Worker did not activate: '+JSON.stringify(events))),30000);
      let waiting;
      client.on('ServiceWorker.workerVersionUpdated',({versions})=>{
        for(const v of versions){
          if(v.scriptURL!==origin+'/sw.js')continue;
          events.push([v.versionId,v.status]);
          if(v.status==='installed')waiting=v.versionId;
          if(v.versionId===waiting && v.status==='activated'){clearTimeout(timer);resolve();}
        }
      });
    });
    await client.send('ServiceWorker.enable');
    const start=Date.now();
    await page.close();
    await activation;
    const activationMs=Date.now()-start;
    await client.detach();
    const newErrors=[];
    next.on('pageerror',err=>newErrors.push(err.message));
    await next.goto(origin+'/start.html');
    if (process.env.DEBUG_MIGRATION) {
      console.log(events,newErrors,await next.evaluate(async()=>[typeof GAME_VERSION==='undefined'?'?':GAME_VERSION,await caches.keys(),(await navigator.serviceWorker.getRegistration())?.waiting?.state,document.body.innerText.slice(0,200)]));
    }
    await next.waitForFunction(()=>window.FCM_START_READY);
    const status=await next.evaluate(({id,other})=>({version:GAME_VERSION,active:storeGet(slotKey(id)),
      dormant:storeGet(slotKey(other)),slots:getSlotIndex().length}),{id:before.id,other:dormant.id});
    assert.equal(status.version,'2.3.0');
    assert.equal(status.slots,2);
    assert.equal(status.active,before.save);
    assert.equal(status.dormant,dormant.saved);
    await next.locator('#btn-continue-game').tap();
    await next.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId==='fiction-bl1-1');
    assert.equal(await next.evaluate(()=>saveGameNow()),true);
    assert.deepEqual(newErrors,[]);
    await fs.writeFile('reports/v2.3.0/cold-update.json',JSON.stringify({baselineError,from:'2.2.1',to:'2.3.0',
      passed:true,versionCheckRequested:true,oldTabClosed:true,activationMs,events,slotsBeforeContinueByteIdentical:status.slots,
      continuedAndSaved:true,newErrors},null,2));
    return;
  }
  await page.evaluate(()=>openNavigationItem('settings'));
  await page.locator('#fcm-layout-density').selectOption('compact');
  const layout=await page.evaluate(()=>localStorage.getItem('fcm-manager-layout-v1'));
  for(const type of ['database','sound','graphics']){
   await page.locator('[data-package-import="'+type+'"]').setInputFiles(fixture+'/neutral-'+type+'.zip');
   await page.locator('[data-package-export="'+(type==='database'?'database:neutral-database':type)+'"]').waitFor();
  }
  await page.evaluate(async()=>{
    const bytes=PackageStore.get('graphics').files['graphics/clubs/neutral.png'].bytes;
    const uri='data:image/png;base64,'+btoa(String.fromCharCode(...bytes));
    if(!await storeSet('fcm_crests_v1',JSON.stringify({'fiction-bl1-1':uri})))throw Error('Legacy crest');
  });
  await page.locator('[data-fcm-mobile-open]').click();
  deployment='source';
  await page.locator('#fcm-app-update-check').click();
  await page.locator('#fcm-app-update').waitFor({state:'visible',timeout:90000});
  await Promise.all([page.waitForEvent('framenavigated',{predicate:f=>f===page.mainFrame()}),page.locator('#fcm-app-update').click()]);
  await page.waitForFunction(()=>typeof GAME_VERSION!=='undefined'&&GAME_VERSION==='2.3.0',null,{timeout:90000});
  await ready();
  let current=await page.evaluate(({id,other})=>({save:storeGet(slotKey(id)),dormant:storeGet(slotKey(other)),database:GameState.meta.databaseId,lineup:GameState.tactics.lineup,bench:GameState.tactics.bench,layout:localStorage.getItem('fcm-manager-layout-v1')}),{id:before.id,other:dormant.id});
  assert.equal(current.dormant,dormant.saved);
  assert.equal(current.database,'fcm-fictional-2026-27');
  assert.equal(current.layout,layout);
  assert.deepEqual(current.lineup,before.lineup);
  assert.deepEqual(current.bench,before.bench);
  function comparable(raw){
   const data=JSON.parse(raw);
   delete data.meta.databaseId;
   delete data.meta.coreVersion;
   return data;
  }
  assert.deepEqual(comparable(current.save),comparable(before.save));

  await page.waitForFunction(()=>PackageStore.get('graphics:legacy-crests') && !storeGet('fcm_crests_v1'));
  assert.equal(await page.evaluate(()=>PackageStore.all().length),4);
  assert.equal(await page.evaluate(()=>PackageStore.image('clubs','fiction-bl1-1').startsWith('blob:')),true);
  await page.evaluate(()=>openNavigationItem('settings'));
  await page.locator('[data-fcm-mobile-open]').click();
  deployment='refresh';
  await page.locator('#fcm-app-update-check').click();
  await page.locator('#fcm-app-update').waitFor({state:'visible',timeout:90000});
  await Promise.all([page.waitForEvent('framenavigated',{predicate:f=>f===page.mainFrame()}),page.locator('#fcm-app-update').click()]);
  await page.waitForFunction(async()=> (await caches.keys()).some(key=>key.includes('-2300-test-update-')),null,{timeout:90000});
  await ready();
  await context.setOffline(true);
  await page.reload();
  if(process.env.DEBUG_MIGRATION){
    await page.waitForTimeout(1200);
    console.log(await page.evaluate(async()=>[location.href,document.body.innerText.slice(0,240),await caches.keys(),window.FCM_APP_LOADED]));
  }
  await ready();
  const local=await page.evaluate(()=>({packages:PackageStore.all().length,club:GameState.activeClubId,bench:GameState.tactics.bench.length,layout:localStorage.getItem('fcm-manager-layout-v1')}));
  assert.deepEqual(local,{packages:4,club:'fiction-bl1-1',bench:10,layout});
  assert.deepEqual(errors,[]);
  await fs.writeFile('reports/v2.3.0/migration.json',JSON.stringify({passed:true,from:'2.2.1',to:'2.3.0',dormantSaveByteIdentical:true,
    activeCareerEquivalent:true,pwaCacheRefreshWithThreePackages:true,legacyCrestMigrated:true,offlineAfterUpdate:true,...local},null,2)+'\n');
 } finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
