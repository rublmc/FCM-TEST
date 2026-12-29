const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, webkit } = require('playwright');

const http = require('node:http');
const path = require('node:path');
const engine = process.argv[2] || 'chromium';
const source = process.env.FCM_PRIVATE_SAVE;
const packageFile = process.env.FCM_PRIVATE_DATABASE;
if (Boolean(source)===Boolean(packageFile))throw Error('Genau FCM_PRIVATE_SAVE oder FCM_PRIVATE_DATABASE angeben.');
const previous = process.env.FCM_PREVIOUS_ROOT;
const rehearsal = process.env.FCM_LIVE_REHEARSAL_ROOT;
const testVersion = process.env.FCM_RELEASE || '4.3.0';
const testBuild = process.env.FCM_BUILD || '4300';
if(Boolean(previous)!==Boolean(rehearsal))throw Error('Für die lokale Updateprobe beide Dateibäume angeben.');
const liveProbe=Boolean(previous);
let root=path.resolve(previous||'candidates/v'+testVersion);
const mount=liveProbe?'/FCM/':'/test-v'+testBuild+'/';
const dbName=liveProbe?'fcm27-live-4':'fcm27-test-'+testBuild;
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css',
  '.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.woff':'font/woff'};
let offline=false;
const server=http.createServer(async(req,res)=>{
  if(offline){res.destroy();return;}
  const url=new URL(req.url,'http://127.0.0.1');
  const relative=url.pathname.slice(mount.length)||'index.html';
  const file=path.resolve(root,relative);
  if(!url.pathname.startsWith(mount)||!file.startsWith(root+path.sep))return res.writeHead(404).end();
  try{
    const body=await fs.readFile(file);
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream',
      'Cache-Control':'no-store'}).end(body);
  }catch{res.writeHead(404).end();}
});
const attributes = ['id','clubId','pos','name','age','rating','salary','contractUntil','talent','motivation'];

function players(payload) {
  return payload.players.map(p => {
    const row = Array.isArray(p) ? Object.assign(Object.fromEntries(attributes.map((key,i)=>[key,p[i]])),p[10]) : p;
    return [row.id,row.clubId,row.pos,row.name,row.age,row.rating,row.salary,row.contractUntil,row.loanFrom??null,row.loanShare??null];
  }).sort((a,b)=>String(a[0]).localeCompare(String(b[0])));
}
function comparePayload(expected, actual) {
  for (const key of ['season','matchday','currentDate','phase','databaseId']) {
    assert(Object.is(actual.meta[key], expected.meta[key]), 'Fehlende oder geänderte Karriereangabe: '+key);
  }
  assert(actual.activeClubId===expected.activeClubId,'Anderer aktiver Verein');
  const a=players(expected), b=players(actual);
  assert(a.length===b.length,'Spieleranzahl geändert');
  assert(a.every((p,i)=>JSON.stringify(p)===JSON.stringify(b[i])),'Spielerstammdaten oder Verträge abweichend');
  for(const key of ['clubs','schedule','finance','tactics','sponsors','staff','stadiumProject','pendingTransfers']){
    assert(JSON.stringify(expected[key])===JSON.stringify(actual[key]),'Abweichung im gespeicherten Bereich: '+key);
  }
}
function storedValue(page,key) {
  return page.evaluate(({key,dbName})=>new Promise((resolve,reject)=>{
    const req=indexedDB.open(dbName);
    req.onerror=()=>reject(Error('Spieldatenbank unzugänglich'));
    req.onsuccess=()=>{
      const db=req.result;
      const read=db.transaction('kv').objectStore('kv').get(key);
      read.onsuccess=()=>{db.close();resolve(read.result);};
      read.onerror=()=>{db.close();reject(Error('Gesicherte Kopie fehlt'));};
    };
  }),{key,dbName});
}
async function stored(page,id) {
  const value=await storedValue(page,'fcm_save_'+id);
  assert(typeof value==='string','Kein gespeicherter Teststand');
  return JSON.parse(value);
}

async function databaseDigest(page) {
  return page.evaluate(async dbName=>{
    const db=await new Promise((ok,fail)=>{
      const req=indexedDB.open(dbName+'-packages');
      req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error);
    });
    try {
      const row=await new Promise((ok,fail)=>{
        const req=db.transaction('packages').objectStore('packages').get('database:fcm27-2026-27');
        req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error);
      });
      if(row?.manifest?.version!=='2.0.3'||!row.data.worldClubs)throw Error('Datenbankpaket 2.0.3 fehlt');
      const bytes=new TextEncoder().encode(JSON.stringify(row.data));
      return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)));
    } finally {db.close();}
  },dbName);
}

(async()=>{
  const sourceBytes=await fs.readFile(source||packageFile);
  const backup=source?JSON.parse(sourceBytes):null;
  const expected=typeof backup?.save==='string'?JSON.parse(backup.save):backup;
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+mount;
  const browser=await (engine==='webkit'?webkit.launch():chromium.launch({executablePath:'/usr/bin/chromium'}));
  try{
    const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',()=>errors.push('Scriptfehler'));
    const dialogs=[];
    page.on('dialog',dialog=>{dialogs.push(dialog.type());return dialog.dismiss();});
    await page.goto(base);
    await page.locator('.start-brand').getByText(liveProbe?'4.2.3':'TEST · '+testVersion,{exact:true}).waitFor();
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    assert.equal(await page.evaluate(async ()=>(await navigator.serviceWorker.getRegistration()).scope),base);
    assert.equal(await page.locator('[data-action=continue]').count(),0);
    await page.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input id="qa-save" type="file" hidden>'));
    await page.locator('#qa-save').setInputFiles(source||packageFile);
    const id=await page.evaluate(async withDatabase=>{
      const {core}=await import('./kernel.js');
      const file=document.querySelector('#qa-save').files[0];
      if(withDatabase){
        await core.install(file,'database');
        const draft=core.prepare(1);
        await draft.create('Paketprüfung',['DE'],'DE','fcb');
        if(!core.current)throw Error('Karriere mit Datenbankpaket fehlt');
        await core.save();
        return core.current;
      }
      const id=await core.import(file);
      if(!id)throw Error('Spielstandimport fehlgeschlagen');
      await core.open(id);
      await core.save();
      return id;
    },Boolean(packageFile));
    const first=await stored(page,id);
    if(expected)comparePayload(expected, first);
    if(backup?.db)assert((await storedValue(page,'fcm_database_v1'))===backup.db,'Datenbank aus dem Backup abweichend');
    const beforePackage=packageFile?await databaseDigest(page):null;
    if(packageFile)assert(first.meta.rowEnabled,'ROW-Bestand fehlt in der Karriere');
    if(liveProbe){
      root=path.resolve(rehearsal);
      await page.evaluate(()=>location.hash='settings');
      await page.locator('[data-action=offline]').click();
      await page.locator('[data-action=app-check]').click();
      await page.locator('#app-update-status').getByText(/steht zur Installation bereit/).waitFor();
      await page.locator('[data-action=app-install]').click();
      await page.waitForFunction(()=>document.title==='FC Manager 27 · 4.3.0');
      await page.goto(base+'start.html');
      await page.locator('.start-brand').getByText('4.3.0',{exact:true}).waitFor();
      await page.locator('[data-action=continue]').click();
      await page.locator('.club-hero').waitFor();
      comparePayload(first,await stored(page,id));
    }
    offline=true;
    assert(await page.evaluate(()=>fetch('./missing-offline-probe',{cache:'no-store'}).then(()=>false,()=>true)));
    await page.close();
    const reopened=await context.newPage();
    reopened.on('pageerror',()=>errors.push('Scriptfehler nach Offline-Neustart'));
    await reopened.goto(base+'start.html');
    await reopened.locator('[data-action=continue]').click();
    await reopened.locator('.club-hero').waitFor();
    comparePayload(first,await stored(reopened,id));
    if(backup?.db)assert((await storedValue(reopened,'fcm_database_v1'))===backup.db,'Datenbank nach Offline-Neustart abweichend');
    assert.deepEqual(errors,[]);
    assert.deepEqual(dialogs,[]);
    if(packageFile)assert.deepEqual(await databaseDigest(reopened),beforePackage,'Paketbestand nach Update oder Offline-Neustart abweichend');
    assert((await fs.readFile(source||packageFile)).equals(sourceBytes),'Originaldatei verändert');
    console.log(JSON.stringify({engine,privateImport:Boolean(source),privateDatabase:packageFile?'2.0.3':null,
      liveRehearsal:liveProbe,financeAndContractsPreserved:true,offlineRestart:true,originalUnchanged:true}));
  }finally{await browser.close();server.close();server.closeAllConnections();}
})().catch(error=>{console.error(error.message);process.exit(1);});
