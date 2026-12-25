const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const engine=process.argv[2]||'chromium';
(async()=>{
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto((process.env.BASE||'http://127.0.0.1:3000/')+'test-v4000/');
    await page.waitForSelector('[data-action=career]');
    await page.evaluate(async()=>{
      const {core}=await import('./kernel.js');
      const d=core.prepare(0);
      await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
      location.hash='stadium';
    });
    await page.locator('[data-action="club:stadium-view:"]').click();
    const canvas=page.locator('.stadium-viewer canvas'), image=()=>canvas.evaluate(x=>x.toDataURL());
    const initial=await image();
    const pixel=await canvas.evaluate(c=>[...c.getContext('2d').getImageData(160,100,1,1).data]);
    assert.equal(pixel[3],255);
    await page.locator('[data-turn="1"]').click();
    assert.notEqual(await image(),initial);
    const turned=await image();
    const b=await canvas.boundingBox();
    await page.mouse.move(b.x+100,b.y+80);await page.mouse.down();
    await page.mouse.move(b.x+190,b.y+80,{steps:10});await page.mouse.up();
    await page.waitForFunction(img=>document.querySelector('.stadium-viewer canvas').toDataURL()!==img,turned);
    await page.locator('[data-rotate]').click();
    const start=await image();
    await page.waitForFunction(img=>document.querySelector('.stadium-viewer canvas').toDataURL()!==img,start);
    await page.screenshot({path:__dirname+'/screens/stadion-'+engine+'.png'});
    await page.locator('#dialog header button').click();
    const stopped=await image();
    await page.waitForTimeout(120);
    assert.equal(await image(),stopped);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
    assert.deepEqual(errors,[]);
    console.log(engine,'Modernes Modell, Mausgeste, Knöpfe, Autorotation und Stopp');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
