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
  if(deployment==='refresh'&&pathname==='/sw.js')bytes=Buffer.from(bytes.toString().replace("CACHE_PREFIX + '2100-","CACHE_PREFIX + '2100-test-update-"));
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
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.accept());
  await page.goto(origin+'/start.html');
  await page.waitForFunction(()=>packSync.done&&!packSync.running&&navigator.serviceWorker.controller,null,{timeout:90000});
  await page.locator('#btn-new-game').click();
  await page.locator('#input-manager-name').fill('PWA Migration');
  await page.locator('#btn-step1-next').click();
  await page.locator('#btn-world-next').click();
  await page.locator('.country-select-btn[data-country="DE"]').click();
  await page.locator('.club-pick-btn[data-club="fcb"]').click();
  const ready=()=>page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId==='fcb'&&document.querySelector('#main-viewport').childElementCount);
  await ready();
  await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:90000});
  await page.evaluate(()=>{autoPickBestLineup(false);return saveGameNow();});
  const before=await page.evaluate(()=>({id:getActiveSlotId(),save:storeGet(slotKey(getActiveSlotId())),lineup:GameState.tactics.lineup,bench:GameState.tactics.bench}));
  const dormant=await page.evaluate(async()=>{
   const saved=storeGet(slotKey(getActiveSlotId()));const id=createSlotId();
   if(!await saveSlotAtomic(id,saved,GameState))throw Error('Inaktiver Slot');
   return {id,saved};
  });
  await page.evaluate(()=>openNavigationItem('settings'));
  await page.locator('#fcm-layout-density').selectOption('compact');
  const layout=await page.evaluate(()=>localStorage.getItem('fcm-manager-layout-v1'));
  await page.locator('[data-fcm-mobile-open]').click();
  deployment='source';
  await page.locator('#fcm-app-update-check').click();
  await page.locator('#fcm-app-update').waitFor({state:'visible',timeout:90000});
  await page.locator('#fcm-app-update').click();
  await page.waitForFunction(()=>typeof GAME_VERSION!=='undefined'&&GAME_VERSION==='2.1.0',null,{timeout:90000});
  await ready();
  let current=await page.evaluate(({id,other})=>({save:storeGet(slotKey(id)),dormant:storeGet(slotKey(other)),database:GameState.meta.databaseId,lineup:GameState.tactics.lineup,bench:GameState.tactics.bench,layout:localStorage.getItem('fcm-manager-layout-v1')}),{id:before.id,other:dormant.id});
  assert.equal(current.dormant,dormant.saved);
  assert.equal(current.database,'legacy-2026-27');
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

  await page.evaluate(()=>openNavigationItem('settings'));
  for(const type of ['database','sound','graphics']){
   await page.locator('[data-package-import="'+type+'"]').setInputFiles(fixture+'/neutral-'+type+'.zip');
   await page.locator('[data-package-export="'+(type==='database'?'database:neutral-database':type)+'"]').waitFor();
  }
  await page.locator('[data-fcm-mobile-open]').click();
  deployment='refresh';
  await page.locator('#fcm-app-update-check').click();
  await page.locator('#fcm-app-update').waitFor({state:'visible',timeout:90000});
  await page.locator('#fcm-app-update').click();
  await page.waitForFunction(async()=> (await caches.keys()).some(key=>key.includes('-2100-test-update-')),null,{timeout:90000});
  await ready();
  await context.setOffline(true);
  await page.reload();
  await ready();
  const local=await page.evaluate(()=>({packages:PackageStore.all().length,club:GameState.activeClubId,bench:GameState.tactics.bench.length,layout:localStorage.getItem('fcm-manager-layout-v1')}));
  assert.deepEqual(local,{packages:3,club:'fcb',bench:10,layout});
  assert.deepEqual(errors,[]);
  await fs.writeFile('reports/v2.1.0/migration.json',JSON.stringify({passed:true,from:'2.0.2',to:'2.1.0',dormantSaveByteIdentical:true,
    activeCareerEquivalent:true,pwaCacheRefreshWithThreePackages:true,offlineAfterUpdate:true,...local},null,2)+'\n');
 } finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
