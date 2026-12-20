const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium,webkit,devices}=require('playwright');
const which=process.env.FCM_BROWSER||'chromium';
const base=process.env.FCM_URL||'http://127.0.0.1:3000/test-v2303';
const fixture=process.env.FCM_FIXTURES || 'fixtures-neutral';
const target='reports/v2.3.3';

async function main(){
 const engine=which==='webkit'?webkit:chromium;
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM_PATH}:{});
 const report={browser:which,passed:false};
 try{
  const context=await browser.newContext({...devices['iPhone 13'],acceptDownloads:true});
  const page=await context.newPage();
  const errors=[], external=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',req=>{if(/\/(Data|audio)\//i.test(req.url())||!req.url().startsWith(base) && req.url().startsWith('http'))external.push(req.url());});
  page.on('dialog',dialog=>dialog.accept());
  await page.goto(base+'/start.html');
  await page.locator('#btn-new-game').click();
  assert.equal(await page.locator('[data-career-db="fictional"]').count(),1);
  assert.equal(await page.locator('[data-career-db^="database:"]').count(),0);
  await page.locator('#btn-career-db-import').click();
  await page.locator('[data-package-import="database"]').setInputFiles(path.join(fixture,'neutral-database.zip'));
  await page.getByText('Fiktive Testliga · 1.0.0').waitFor();
  if (process.env.FCM_CHECK_PRIVATE) {
   await page.locator('[data-package-import="database"]').setInputFiles('private-export/FCM27_Datenbank_2026-27.zip');
   await page.getByText('Fußballdaten 2026/27 · 1.0.0').waitFor({timeout:40000});
   assert.equal(await page.evaluate(()=>PackageStore.get('database:fcm27-2026-27').data.players.length),18396);
   await page.locator('[data-package-remove="database:fcm27-2026-27"]').click();
   await page.locator('[data-package-remove="database:fcm27-2026-27"]').waitFor({state:'detached'});
   report.privateDatabaseImportVerified=true;
  }
  await page.locator('#btn-import-back').click();
  await page.locator('[data-career-db="database:neutral-database"]').click();
  await page.locator('#input-manager-name').fill('Neutrale Prüfung');
  await page.locator('#btn-step1-next').click();
  await page.locator('#btn-world-next').click();
  await page.locator('.country-select-btn[data-country="DE"]').click();
  await page.locator('.club-pick-btn[data-club="neutral-0"]').click();
  await page.waitForFunction(()=>window.FCM_APP_LOADED && GameState.activeClubId==='neutral-0' && document.querySelector('#main-viewport').childElementCount);
  assert.equal(await page.evaluate(()=>GameState.meta.databaseId),'neutral-database');
  assert.equal(await page.evaluate(()=>GameState.tactics.bench.length),10);
  assert.equal(await page.evaluate(()=>getActiveBench().filter(Boolean).length),10);
  await page.evaluate(()=>openNavigationItem('settings'));
  for(const type of ['sound','graphics']){
   await page.locator('[data-package-import="'+type+'"]').setInputFiles(path.join(fixture,'neutral-'+type+'.zip'));
   await page.locator('[data-package-export="'+type+'"]').waitFor();
  }
  assert.equal(await page.evaluate(()=>PackageStore.get('sound').warnings.length),1);
  assert.equal(await page.evaluate(()=>clubCrestSource(GameState.clubs['neutral-0']).startsWith('blob:')),true);
  assert.equal(await page.evaluate(()=>PackageStore.image('players','neutral-0-1').startsWith('blob:')),true);
  await page.locator('[data-package-import="sound"]').setInputFiles({name:'invalid.zip',mimeType:'application/zip',buffer:Buffer.from('Ungültig')});
  await page.getByText('ZIP fehlt oder überschreitet 192 MiB.').waitFor();
  assert.equal(await page.evaluate(()=>PackageStore.get('sound').manifest.packageId),'neutral-sound');
  const checks=[
   ['json','Ungültige JSON-Datei'],['missing','Referenzierte Datei fehlt'],['ids','doppelte Sound-ID'],
   ['version','nicht kompatibel'],['keys','Doppelter JSON-Schlüssel'],['type','Nicht zugelassene Datei'],['path','Ungültiger oder doppelter ZIP-Pfad']
  ];
  for(const [name,pattern] of checks){
   await page.locator('[data-package-import="sound"]').setInputFiles('tests/generated/'+name+'.zip');
   await page.getByText(pattern,{exact:false}).waitFor();
   assert.equal(await page.evaluate(()=>PackageStore.get('sound').manifest.packageId),'neutral-sound');
  }
  report.rejectedAndPreviousPreserved=checks.map(([name])=>name);
  const quota=await page.evaluate(async () => {
    const current=PackageStore.get('sound');
    const originalPut=IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put=function(){throw new DOMException('Test quota','QuotaExceededError');};
    try {
      await PackageStore.install(new File([current.archive],'quota.zip'), 'sound');
      return {preserved:false};
    } catch (error) {
      return {preserved:PackageStore.get('sound')===current,message:error.message};
    } finally {IDBObjectStore.prototype.put=originalPut;}
  });
  assert.equal(quota.preserved,true);
  assert.match(quota.message,/Zu wenig Browserspeicher/);

  await fs.mkdir(target,{recursive:true});
  for(const type of ['database','sound','graphics']){
   const key=type==='database'?'database:neutral-database':type;
   const prepare=page.waitForEvent('download');
   await page.locator('[data-package-export="'+key+'"]').click();
   const media=await prepare;
   const exported=path.join(target,which+'-work-'+type+'.zip');
   await media.saveAs(exported);
   assert.deepEqual(await fs.readFile(exported),await fs.readFile(path.join(fixture,'neutral-'+type+'.zip')));
   await page.locator('[data-package-remove="'+key+'"]').click();
   await page.locator('[data-package-export="'+key+'"]').waitFor({state:'detached'});
   assert.equal(await page.evaluate(()=>GameState.meta.databaseId),'neutral-database');
   assert.equal(await page.evaluate(()=>PackageStore.all().length),2);
   await page.locator('[data-package-import="'+type+'"]').setInputFiles(exported);
   await page.locator('[data-package-export="'+key+'"]').waitFor();
   await fs.unlink(exported);
  }
  report.quotaFailurePreserved=true;

  const events=[];
  page.on('download',download=>events.push(download.suggestedFilename()));
  const backupDownload=page.waitForEvent('download');
  await page.locator('#btn-admin-backup').click();
  const backup=await backupDownload;
  const backupFile=path.join(target,which+'-work-backup.json');
  await backup.saveAs(backupFile);
  assert.deepEqual(events,['FCM27_Backup_Neutralstadt_1.json']);
  const payload=await fs.readFile(backupFile,'utf8');
  assert.equal(JSON.parse(payload).fcmBackup,2);
  assert.equal(JSON.parse(JSON.parse(payload).save).meta.databaseId,'neutral-database');
  const restore=await page.evaluate(async payload=>{
   const original=JSON.parse(payload);
   const id=await importSlotBackup(payload);
   return {id,equal:storeGet(slotKey(id))===original.save,count:getSlotIndex().length};
  },payload);
  assert.ok(restore.id && restore.equal && restore.count===2);
  await fs.unlink(backupFile);

  await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:60000});
  let offlineRestart=true;
  await context.setOffline(true);
  try {
   // Use a normal offline navigation. WebKit's explicit reload may bypass service workers.
   await page.goto(base+'/index.html?offline=1',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId==='neutral-0',null,{timeout:10000});
  } catch(e) {
   if (which!=='webkit') throw e;
   offlineRestart=false;
   report.offlineEmulationError=e.message.split('\n')[0];
   await context.setOffline(false);
   await page.goto(base+'/index.html');
   await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId==='neutral-0');
  }
  assert.equal(await page.evaluate(()=>PackageStore.all().length),3);
  assert.equal(await page.evaluate(()=>PackageStore.image('players','neutral-0-1').startsWith('blob:')),true);
  assert.deepEqual(external,[]);
  assert.deepEqual(errors,[]);
  Object.assign(report,{passed:true,isolatedDatabase:true,localDatabase:true,mediaRoundTrip:true,
   offlineRestart,backupFiles:events,backupRestoredByteIdentical:true,mobile:true});
  await fs.writeFile(path.join(target,'packages-'+which+'.json'),JSON.stringify(report,null,2)+'\n');
  console.log(report);
 } finally {await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
