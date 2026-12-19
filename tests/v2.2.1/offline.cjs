const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {webkit,chromium,devices}=require('playwright');
const which=process.env.FCM_BROWSER||'webkit';
const root=path.resolve('source');
const ext={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
(async()=>{
  const server=http.createServer(async(req,res)=>{
    const key=new URL(req.url,'http://127.0.0.1').pathname.replace(/^\/test-v2210\//,'');
    const file=path.resolve(root,key);
    if(!file.startsWith(root+path.sep))return res.writeHead(404).end();
    try {const bytes=await fs.readFile(file);res.writeHead(200,{'Content-Type':ext[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(bytes);}
    catch{res.writeHead(404).end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+'/test-v2210';
  const browser=which==='chromium'?await chromium.launch({executablePath:process.env.CHROMIUM_PATH}):await webkit.launch();
  try{
    const page=await browser.newPage({...devices['iPhone 13']});
    await page.goto(base+'/start.html');
    await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:60000});
    await page.locator('#btn-new-game').click();
    await page.locator('[data-career-db="fictional"]').click();
    await page.locator('#input-manager-name').fill('Offlineprüfung');
    await page.locator('#btn-step1-next').click();
    await page.locator('#btn-world-next').click();
    await page.locator('.country-select-btn[data-country="DE"]').click();
    await page.locator('.club-pick-btn[data-club="fiction-bl1-1"]').click();
    const ready=()=>page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId==='fiction-bl1-1');
    await ready();
    await page.evaluate(()=>openNavigationItem('settings'));
    for(const type of ['database','sound','graphics']){
      const key=type==='database'?'database:neutral-database':type;
      await page.locator('[data-package-import="'+type+'"]').setInputFiles(type==='sound'?(process.env.FCM_CODECS || 'reports/v2.2.0/repro/neutral-codecs.zip'):'fixtures-neutral/neutral-'+type+'.zip');
      await page.locator('[data-package-export="'+key+'"]').waitFor();
    }
    await new Promise(resolve=>{
      server.close(resolve);
      server.closeAllConnections();
    });
    await page.goto(base+'/index.html?server=offline',{waitUntil:'domcontentloaded'});
    await ready();
    assert.equal(await page.evaluate(()=>PackageStore.all().length),3);
    const formats=[];
    for(const format of ['wav','mp3']){
      await page.evaluate(format=>{
        window.__codec=null;
        const button=document.createElement('button');
        button.id='codec-test';
        button.style.cssText='position:fixed;inset:8px auto auto 8px;z-index:30000';
        button.textContent='Audio prüfen';
        document.body.append(button);
        button.onclick=()=>{
          const audio=new Audio(PackageStore.url('sound','audio/neutral.'+format));
          audio.onended=()=>{window.__codec='ended';button.remove();};
          audio.onerror=()=>{window.__codec='error';button.remove();};
          audio.play().catch(()=>{window.__codec='blocked';button.remove();});
        };
      },format);
      await page.locator('#codec-test').click();
      await page.waitForFunction(()=>window.__codec,null,{timeout:10000});
      formats.push({format,outcome:await page.evaluate(()=>window.__codec)});
    }
    await fs.writeFile('reports/v2.2.1/offline-'+which+'.json',JSON.stringify({passed:formats.every(row=>row.outcome==='ended'),method:'HTTP-Server nach vollständigem SW-Precache beendet',packages:3,club:'fiction-bl1-1',formats},null,2)+'\n');
    assert.ok(formats.every(row=>row.outcome==='ended'),JSON.stringify(formats));
  } finally{
    await browser.close();
    if(server.listening)await new Promise(resolve=>server.close(resolve));
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
