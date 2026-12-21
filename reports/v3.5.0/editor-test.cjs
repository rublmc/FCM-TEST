const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const engine=process.argv[2]||'chromium';
const url=(process.env.BASE||'http://127.0.0.1:3000/')+'test-v3500/';
(async()=>{
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const context=await browser.newContext({hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block'});
    const page=await context.newPage();
    await page.goto(url);
    await page.waitForSelector('[data-action=career]');
    await page.evaluate(async()=>{
      const {core}=await import('./kernel.js');
      const d=core.prepare(0);
      await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
      location.hash='tactics';
    });
    const read=()=>page.evaluate(async()=> (await import('./kernel.js')).formationEditor.read());
    const edit=()=>page.locator('[data-action=formation-edit]').click();
    const before=await read();
    await edit();
    assert.equal(await page.locator('.formation-marker').count(),11);
    assert(await page.locator('[data-slot="0"]').isDisabled());
    const p=await page.locator('[data-slot="1"]').boundingBox();
    const b=await page.locator('.formation-board').boundingBox();
    const scroll=await page.evaluate(()=>[scrollX,scrollY]);
    await page.mouse.move(p.x+p.width/2,p.y+p.height/2);
    await page.mouse.down();
    await page.mouse.move(b.x+b.width/2,b.y+b.height*.29,{steps:12});
    assert.equal(await page.locator('[data-slot="1"]').textContent(),'OM');
    assert.deepEqual(await page.evaluate(()=>[scrollX,scrollY]),scroll);
    await page.mouse.up();
    if(engine==='chromium'){
      const cdp=await context.newCDPSession(page);
      const touch=await page.locator('[data-slot="1"]').boundingBox();
      const send=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
      await send('touchStart',[{x:touch.x+22,y:touch.y+22}]);
      await send('touchMove',[{x:b.x+b.width/2,y:b.y+b.height*.53}]);
      assert.equal(await page.locator('[data-slot="1"]').textContent(),'DM');
      assert.deepEqual(await page.evaluate(()=>[scrollX,scrollY]),scroll);
      await send('touchEnd',[]);
    }
    await page.locator('[name=formationName]').fill('Kompakt');
    fs.mkdirSync(__dirname+'/screens',{recursive:true});
    await page.screenshot({path:__dirname+'/screens/editor-'+engine+'.png'});
    await page.locator('#dialog').getByRole('button',{name:'Speichern',exact:true}).click();
    const saved=await read();
    assert.equal(saved.name,'Kompakt');
    assert.notDeepEqual(saved.coords[1],before.coords[1]);
    await edit();
    await page.locator('[name=formationName]').fill('Verwerfen');
    await page.getByRole('button',{name:'Abbrechen',exact:true}).click();
    assert.deepEqual(await read(),saved);
    await page.evaluate(async()=>{const {core}=await import('./kernel.js');await core.save();});
    await page.goto(url+'#start');
    await page.reload();
    await page.locator('[data-action=continue]').click();
    await page.waitForSelector('.club-hero');
    assert.deepEqual(await read(),saved);
    console.log(engine,'11 Positionen, Wechsel der Positionszone, keine Seitenbewegung, Name, Abbruch, Neustart');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
