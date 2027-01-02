const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {chromium,webkit}=require('playwright');

const [engine,stadiumZip]=process.argv.slice(2);
const missingAbortEvent=process.argv.includes('--missing-abort-event');
const release=process.env.FCM_RELEASE||'4.10.0';
const build=process.env.FCM_BUILD||'41000';
const candidate=path.resolve(process.env.FCM_CANDIDATE_ROOT||'candidates/v'+release);
const previous=process.env.FCM_PREVIOUS_ROOT&&path.resolve(process.env.FCM_PREVIOUS_ROOT);
const mount='/FCM-TEST/test-v41000/';
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css',
  '.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp'};
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const cachePrefix='fcm-test-41000:';
const inputFiles=[['database',process.env.FCM_DATABASE||'fixtures/v2.3.0/neutral-database.zip'],
                  ['graphics',process.env.FCM_GRAPHICS||'fixtures/v2.3.0/neutral-graphics.zip'],
                  ['sound','fixtures/v2.3.0/neutral-sound.zip'],['stadiums',stadiumZip]];
const unrelated='fcm-test-independent:preserve';
let current=candidate, later=false, bad=false, offline=false;

async function responseFor(name) {
  const data=await fs.readFile(path.join(previous&&!later?previous:current,name));
  if(previous){
    if(later&&bad&&name==='sw.js'){
      const source=data.toString(), files=JSON.parse(source.split('const files=')[1].split(';',1)[0]);
      files['start.html']='0'.repeat(64);
      return Buffer.from(source.replace(/const files=[\s\S]*?;/,'const files='+JSON.stringify(files)+';')
        .replace(/const version=prefix\+"[^"]+"/,'const version=prefix+"qa-corrupt"'));
    }
    return data;
  }
  if(!later)return data;
  if(name==='release.js')return Buffer.from(data.toString().replace("build:'41000'","build:'41000a'"));
  if(['start.html','index.html'].includes(name))
    return Buffer.from(data.toString().replace('</head>','<meta name="qa-revision" content="next"></head>'));
  if(name==='sw.js'){
    const original=data.toString(), files=JSON.parse(original.split('const files=')[1].split(';',1)[0]);
    for(const html of ['start.html','index.html','release.js'])files[html]=bad?'0'.repeat(64):hash(await responseFor(html));
    return Buffer.from(original.replace("build:'41000'","build:'41000a'").replace(/const files=[\s\S]*?;/,'const files='+JSON.stringify(files)+';')
      .replace(/const version=prefix\+"[^"]+"/,'const version=prefix+"'+(bad?'qa-corrupt':'qa-next')+'"'));
  }
  return data;
}

const server=http.createServer(async(req,res)=>{
  if(offline){res.destroy();return;}
  const url=new URL(req.url,'http://localhost'), name=url.pathname.slice(mount.length)||'index.html';
  if(!url.pathname.startsWith(mount)||name.includes('..'))return res.writeHead(404).end();
  try{
    res.writeHead(200,{'Content-Type':types[path.extname(name)]||'application/octet-stream','Cache-Control':'no-store'})
       .end(await responseFor(name));
  }catch{res.destroy();}
});

async function currentCache(page) {
  return page.evaluate(async prefix=>(await caches.keys()).filter(key=>key.startsWith(prefix)),cachePrefix);
}
async function workerVersion(page){
  return page.evaluate(()=>new Promise((resolve,reject)=>{
    const channel=new MessageChannel();
    const timer=setTimeout(()=>reject(Error('Keine Versionsantwort vom Service Worker')),10000);
    channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data.version);};
    navigator.serviceWorker.controller.postMessage({type:'FCM_OFFLINE_STATUS'},[channel.port2]);
  }));
}
async function persisted(page,id) {
  return page.evaluate(async ({id,build})=>{
    async function read(name,store,key){
      const db=await new Promise((ok,fail)=>{
        const req=indexedDB.open(name);
        req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error);
      });
      try{
        return await new Promise((ok,fail)=>{
          const s=db.transaction(store).objectStore(store),r=key?s.get(key):s.getAll();
          r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);
        });
      }finally{db.close();}
    }
    const save=JSON.parse(await read('fcm27-test-41000','kv','fcm_save_'+id));
    const packages=await read('fcm27-test-41000-packages','packages');
    async function digest(value){
      if(value instanceof Blob)value=await value.arrayBuffer();
      return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',value)),n=>n.toString(16).padStart(2,'0')).join('');
    }
    const important=Object.fromEntries(['activeClubId','players','clubs','schedule','finance','stadiumProject']
      .map(k=>[k,save[k]]));
    const pack=[];
    for(const item of packages)pack.push([item.key,item.manifest.version,
      await digest(new TextEncoder().encode(JSON.stringify(item.data))),item.archive?await digest(item.archive):null]);
    return [await digest(new TextEncoder().encode(JSON.stringify(important))),pack];
  },{id,build});
}
async function neutralCareer(page) {
  await page.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input id="qa-package" type="file" hidden>'));
  for(const [type,file] of inputFiles){
    await page.locator('#qa-package').setInputFiles(file);
    await page.evaluate(async type=>{
      const {core}=await import('./kernel.js');
      await core.install(document.querySelector('#qa-package').files[0],type);
    },type);
  }
  return page.evaluate(async()=>{
    const {core}=await import('./kernel.js');
    const d=core.prepare(1);
    await d.create('Updateprobe',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
    await core.save();
    return core.current;
  });
}
async function showPanel(page){
  await page.evaluate(()=>location.hash='settings');
  await page.locator('[data-action=settings-open]').click();
  await page.locator('[data-action=offline]').click();
  await page.locator('[data-action=app-check]').waitFor();
}
const notice=(page,pattern)=>page.locator('#app-update-status').getByText(pattern)
  .waitFor({timeout:90000}).catch(async error=>{
    const current=await page.evaluate(()=>({
      status:document.querySelector('#app-update-status')?.textContent,
      dialog:document.querySelector('#dialog')?.textContent?.trim().slice(0,200),
      writes:window.qaWrites, warnings:window.qaSaveWarnings, revision:document.querySelector('meta[name=qa-revision]')?.content
    })).catch(()=>null);
    throw Error(error.message+' Status: '+JSON.stringify(current));
  });

async function main(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+mount;
  const browser=engine==='webkit'?await webkit.launch({executablePath:process.env.WK}):await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const context=await browser.newContext({viewport:{width:390,height:844}});
    let page=await context.newPage();page.setDefaultTimeout(95000);
    page.on('dialog',d=>d.dismiss());
    await page.goto(base+'start.html');
    await page.locator('.start-brand').getByText('TEST · 4.10.0 · 41000',{exact:true}).waitFor();
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    assert.equal(await workerVersion(page),'4.10.0');
    await page.evaluate(name=>caches.open(name),unrelated);
    const id=await neutralCareer(page);
    const before=await persisted(page,id);
    const download=page.waitForEvent('download');
    await page.evaluate(async()=>{window.showSaveFilePicker=undefined;const {core}=await import('./kernel.js');if(!await core.export(core.current,()=>true))throw Error('Export failed')});
    const jsonCopy=await fs.readFile(await(await download).path(),'utf8');
    assert.equal(before[1].length,4);
    await showPanel(page);
    await page.locator('[data-action=app-check]').click();
    await notice(page,/installierte Version ist aktuell/);
    const active=(await currentCache(page))[0];
    assert(active);

    // Confirm an incomplete cache can be repaired and a broken update
    // cannot activate or replace the current one.
    await page.evaluate(async ({active,base})=>(await caches.open(active)).delete(base+'stadium-viewer.js'),{active,base});
    await page.locator('[data-action=app-offline]').click();
    await notice(page,/App ist offline verfügbar/);
    assert(await page.evaluate(async ({active,base})=>!!(await(await caches.open(active)).match(base+'stadium-viewer.js')),{active,base}));
    console.log(engine,'Kein Update und Offline-Reparatur geprüft.');
    later=true;bad=true;
    await page.locator('[data-action=app-check]').click();
    await notice(page,/nicht vollständig geladen|konnten nicht geprüft/);
    assert.equal(await page.locator('[data-action=app-install]').count(),0);
    bad=false;

    await page.locator('[data-action=app-check]').click();
    await notice(page,/steht zur Installation bereit/);
    await page.evaluate(async suppressEvent=>{
      const {core}=await import('./kernel.js');
      if(!core.current)throw Error('Kein Spielstand für die Schreibfehlerprüfung geöffnet.');
      const put=IDBObjectStore.prototype.put;
      const alert=window.alert;
      window.qaWrites=0;
      window.qaSaveWarnings=0;
      // Capture the synchronous storage warning without leaving a native dialog open during the injected fault.
      window.alert=message=>{
        if(/Speichervorgang fehlgeschlagen|Der Spielstand konnte nicht gespeichert werden/.test(String(message)))window.qaSaveWarnings++;
        else alert.call(window,message);
      };
      IDBObjectStore.prototype.put=function(value,key){
        if(typeof key==='string'&&key.startsWith('fcm_save_')){
          window.qaWrites++;
          if(suppressEvent)this.transaction.onabort=null;
          throw Error('QA-Schreibfehler');
        }
        return put.call(this,value,key);
      };
      window.restoreQaWrite=()=>{IDBObjectStore.prototype.put=put;window.alert=alert;};
    },missingAbortEvent);
    await page.locator('[data-action=app-install]').click();
    await notice(page,/Speichern fehlgeschlagen/);
    assert(await page.evaluate(()=>window.qaWrites>0&&window.qaSaveWarnings>0));
    await page.evaluate(()=>window.restoreQaWrite());

    console.log(engine,'Defekter Download und Speicherfehler abgefangen.');
    const other=await context.newPage();
    await other.goto(base+'start.html');
    await page.locator('[data-action=app-install]').click();
    await notice(page,/andere geöffnete FC-Manager-Fenster/);
    await other.close();
    const direct=!!process.env.DIRECT;
    if(direct){
      await page.locator('dialog form button').click();
      await page.waitForFunction(()=>!history.state?.modal&&!document.querySelector('dialog').open);
      await page.locator('a.notification').click();
    }else{
    await page.close();
    page=await context.newPage();page.setDefaultTimeout(95000);
    await page.goto(base+'start.html');
    await page.locator('[data-action=continue]').first().click();
    await page.waitForSelector('.club-hero');
    assert.equal(await page.locator('meta[name=qa-revision]').count(),0);
    }
    if(!direct)await page.evaluate(()=>location.hash='office/Nachrichten');
    const mail=page.locator('#update-mail');
    await mail.waitFor({timeout:30000}).catch(async e=>{
      console.error(await page.evaluate(async()=>[location.hash,history.state,(await import('./app-update.js')).updateNotice()]));throw e;
    });
    assert.equal(await mail.count(),1);
    for(const width of [320,375,430,1280,390]){
      await page.setViewportSize({width,height:844});
      assert(await mail.evaluate(el=>document.documentElement.scrollWidth<=innerWidth&&el.scrollWidth<=el.clientWidth&&[...el.querySelectorAll('button')].every(b=>b.scrollWidth<=b.clientWidth)));
    }
    await mail.screenshot({path:__dirname+'/screens/update-'+engine+'.png'});
    await page.locator('[data-action=app-later]').click();
    await mail.getByText('Auf später verschoben').waitFor();
    if(!direct){
    await page.goto(base+'start.html');
    await page.locator('[data-action=continue]').first().click();
    await page.waitForSelector('.club-hero');
    await page.evaluate(()=>location.hash='office/Nachrichten');await page.waitForSelector('#update-mail');
    await mail.getByText('Auf später verschoben').waitFor();
    assert.equal(await mail.count(),1);
    await page.evaluate(async()=>{
      const {core}=await import('./kernel.js'),one=core.current;
      const d=core.prepare(1);await d.create('Zwei',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
      await core.save();await core.open(one);
    });
    await page.evaluate(()=>location.hash='home');await page.waitForSelector('.club-hero');
    await page.evaluate(()=>location.hash='office/Nachrichten');await mail.getByText('Auf später verschoben').waitFor();
    }
    console.log(engine,direct?'direct':'auto, deferred, restart');


    if(previous){
      await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),mail.locator('[data-action=app-install]').click()]);
    }else{
      await mail.locator('[data-action=app-install]').click();
      await page.locator('#app-update-status').screenshot({path:__dirname+'/screens/progress-'+engine+'.png'}).catch(()=>{});
      await page.locator('meta[name="qa-revision"]').waitFor({state:'attached'});
    }
    assert.equal(new URL(page.url()).hash,'#start');
    assert.equal(await workerVersion(page),release);
    const revision=previous?(await fs.readFile(path.join(candidate,'sw.js'),'utf8')).match(/const version=prefix\+"([^"]+)"/)[1]:'qa-next';
    assert.deepEqual(await currentCache(page),[cachePrefix+base+':'+revision]);
    assert(await page.evaluate(async name=>(await caches.keys()).includes(name),unrelated));
    assert.deepEqual(await persisted(page,id),before);

    const separateId=await page.evaluate(async raw=>{const {core}=await import('./kernel.js');const newId=await core.import(new File([raw],'Independent.json'));if(!newId)throw Error('Import failed');await core.open(newId);await core.save();return newId;},jsonCopy);
    assert.notEqual(separateId,id);
    assert.deepEqual(await persisted(page,separateId),before);
    await page.evaluate(async id=>{const {core}=await import('./kernel.js');await core.open(id);await core.save()},id);
    offline=true;
    assert(await page.evaluate(()=>fetch('./missing-offline-probe',{cache:'no-store'}).then(()=>false,()=>true)));
    await page.close();
    const cached=await context.newPage();
    await cached.goto(base+'start.html');
    await cached.locator('[data-action=continue]').click();
    await cached.locator('.club-hero').waitFor();
    assert.deepEqual(await persisted(cached,id),before);
    await cached.evaluate(()=>location.hash='settings');
    await cached.locator('[data-action=settings-open]').click();
    await cached.locator('[data-action=manual]').click();
    await cached.waitForSelector('#chapters button');
    assert.equal(await cached.locator('#chapters button').count(),29);
    console.log(JSON.stringify({engine,withinBuild:true,packages:4,updateCheck:true,corruptionRejected:true,missingAbortEvent,
      saveFailureRejected:true,otherTabRejected:true,successfulReload:true,offline:true}));
  }finally{await browser.close();server.close();server.closeAllConnections();}
}
main().catch(error=>{console.error(error);process.exit(1);});
