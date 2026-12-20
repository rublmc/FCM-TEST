import {createRequire} from 'node:module';
import {writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium,webkit}=createRequire(import.meta.url)('playwright');
const base=process.env.FCM_PREVIEW||'http://127.0.0.1:3000/test-v3000/';
const folder=new URL('./screenshots/',import.meta.url);
const routes=['home','squad','tactics','training','market','prep','live','report','league','office','finance','sponsor','stadium','academy','calendar','settings','start'];
const engine=process.env.ENGINE||'chromium';
const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
const errors=[],checks=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[480,960],[1280,720],[1440,900],[1920,1080]]){
   await page.setViewportSize({width,height});
   for(const route of routes){
     await page.goto(base+'#'+route);
     await page.locator('#content > *').first().waitFor();
     await page.evaluate(()=>document.fonts.ready);
     const dimensions=await page.evaluate(()=>{
       return {overflow:document.documentElement.scrollWidth-innerWidth, nav:document.querySelector('.dock').getBoundingClientRect().bottom-innerHeight};
     });
     checks.push({width,height,route,...dimensions});
     assert.ok(dimensions.overflow<=1&&dimensions.nav<=1,JSON.stringify(checks.at(-1)));
     if(engine==='chromium'&&(width===390||[1280,1440,1920].includes(width)&&['home','tactics','live','market','stadium','finance'].includes(route))){
       await mkdir(folder,{recursive:true});
       await page.screenshot({path:new URL(`${route}-${width}.png`,folder).pathname,fullPage:true});
     }
   }
 }
 await page.setViewportSize({width:390,height:844});
 const go=async route=>{await page.goto(base+'#'+route);await page.locator('#content > *').first().waitFor();};
 let subviews=0;
 for(const route of routes){
   await go(route);
   const options=page.locator('.tabs button');
   for(let index=0;index<await options.count();index++){
     await options.nth(index).tap();
     assert.equal(await options.nth(index).getAttribute('aria-pressed'),'true');
     const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
     assert.ok(overflow<=1,`Unteransicht ${route} ${index}`);
     subviews++;
   }
   if(await options.count()) await options.first().tap();
 }
 await go('home');
 await page.getByRole('button',{name:'Menü öffnen'}).tap();
 await page.locator('#dialog').getByRole('link',{name:'Kaderübersicht'}).tap();
 await page.waitForFunction(()=>location.hash==='#squad');
 await page.getByRole('searchbox').fill('Klein');
 assert.equal(await page.locator('tbody tr').count(),1);
 await page.locator('tbody button').tap();
 assert.match(await page.locator('#dialog-title').innerText(),/Klein/);
 await page.getByRole('button',{name:'Schließen',exact:true}).tap();
 await go('market');
 await page.locator('[data-action^="watch:"]').first().tap();
 await page.getByRole('button',{name:'Beobachtung',exact:true}).tap();
 assert.equal(await page.locator('tbody tr').count(),1);
 await go('tactics');
 assert.equal(await page.locator('.reserves').first().locator('button').count(),10);
 await page.locator('[data-action="pick:1"]').tap();
 await page.locator('[data-action="pick:12"]').tap();
 assert.match(await page.locator('.shirt-player').first().getAttribute('aria-label'),/^12 /);
 await go('stadium');
 for(let i=0;i<5;i++){
   await page.locator('[data-setting="stadium"]').selectOption(String(i));
   const label=await page.locator('.stadium-art svg').getAttribute('aria-label');
   await go('home');
   assert.equal(await page.locator('.stadium-art svg').getAttribute('aria-label'),label);
   await go('stadium');
 }
 await go('prep');
 await page.getByRole('button',{name:'Spiel starten'}).tap();
 await page.waitForFunction(()=>location.hash==='#live');
 for(let i=0;i<3;i++)await page.getByRole('button',{name:'Nächstes Ereignis'}).tap();
 assert.ok(await page.getByRole('button',{name:'Zweite Halbzeit'}).isDisabled());
 await page.getByRole('button',{name:'Ansprache auswählen'}).tap();
 await page.getByRole('button',{name:/Ruhig bleiben/}).tap();
 assert.ok(await page.getByRole('button',{name:'Zweite Halbzeit'}).isEnabled());
 await go('settings');
 await page.getByRole('checkbox',{name:'Sound'}).check();
 await page.getByRole('button',{name:/Darstellung/}).tap();
 await page.getByRole('checkbox',{name:'Kompakte Ansicht'}).check();
 assert.equal(await page.locator('html').getAttribute('data-compact'),'true');
 await page.getByRole('button',{name:'Nächstes Spiel nach unten'}).tap();
 await page.getByRole('button',{name:'Schließen',exact:true}).tap();
 await go('home');
 assert.equal(await page.locator('#content .grid .panel h2').first().innerText(),'Ligatabelle');
 await go('settings');
 const download=page.waitForEvent('download');
 await page.getByRole('button',{name:/JSON-Backup/}).tap();
 assert.equal((await download).suggestedFilename(),'FCM27_Prototypbeispiel.json');
 assert.deepEqual(errors,[]);
 console.log(engine,checks.length,'Ansichten und',subviews,'Unteransichten, Interaktionen bestanden');
} finally {
 await writeFile(new URL(`./${engine}.json`,import.meta.url),JSON.stringify({checks,errors},null,2));
 await browser.close();
}
