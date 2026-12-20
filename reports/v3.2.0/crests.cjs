const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.BASE||'http://127.0.0.1:3000/';
const browserName=process.argv[2]||'chromium';
(async()=>{
  const browser=browserName==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try {
    const page=await browser.newPage({viewport:{width:320,height:650}});
    const run=fn=>page.evaluate(fn);
    await page.goto(base+'test-v3200/');
    await page.waitForSelector('.start-hero');
    const result=await run(async()=>{
      const {crest}=await import('./ui.js');
      const root=document.createElement('section');
      root.className='start-hero';
      document.querySelector('#content').replaceChildren(root);
      const descriptors=[[64,64,'Eckig'],[64,64,'Rund'],[112,48,'Breit'],[32,76,'Schmal'],[60,112,'Hoch'],[80,80,'Transparenz']];
      const list=[];
      for(const [w,h,label] of descriptors){
        const canvas=document.createElement('canvas');
        Object.assign(canvas,{width:w,height:h});
        const ctx=canvas.getContext('2d');
        ctx.fillStyle='#87db19';
        if(label==='Rund'){ctx.beginPath();ctx.arc(w/2,h/2,w/2-1,0,Math.PI*2);ctx.fill()}
        else if(label==='Transparenz')ctx.fillRect(10,10,w-20,h-20);
        else ctx.fillRect(0,0,w,h);
        root.insertAdjacentHTML('beforeend',`<div class="profile-club">${crest(canvas.toDataURL())}<span>${label} · ${w}×${h}</span></div>`);
      }
      root.insertAdjacentHTML('beforeend',crest('/missing-crest.png')+crest());
      for(const img of root.querySelectorAll('img')){
        try{await img.decode()} catch{continue}
        const css=getComputedStyle(img);
        list.push([img.naturalWidth,img.naturalHeight,css.width,css.height,css.objectFit,css.objectPosition]);
      }
      return {images:list,missing:root.querySelector('[src="/missing-crest.png"]')===null,width:document.documentElement.scrollWidth};
    });
    assert.equal(result.images.length,6);
    assert(result.images.every(v=>v[4]==='contain' && v[5]==='50% 50%'));
    assert.equal(result.width,320);
    await page.waitForFunction(()=>!document.querySelector('[src="/missing-crest.png"]'));
    if(browserName==='chromium')await page.screenshot({path:__dirname+'/screens/crest-aspects-320.png'});
    await page.setViewportSize({width:1440,height:900});
    await page.evaluate(()=>document.querySelectorAll('.profile-club').forEach(n=>n.classList.add('duel')));
    if(browserName==='chromium')await page.screenshot({path:__dirname+'/screens/crest-aspects-1440.png'});
    await page.reload();await page.waitForSelector('[data-action=import]');
    await page.click('[data-action=import]');
    const fixtures=__dirname+'/../../fixtures/v2.3.0/neutral-';
    await page.locator('[data-import=graphics]').setInputFiles(fixtures+'graphics.zip');
    await page.waitForSelector('text=Neutrale Testgrafiken installiert.');
    await page.locator('[data-import=database]').setInputFiles(fixtures+'database.zip');
    await page.waitForSelector('text=Fiktive Testliga installiert.');
    await page.evaluate(async()=>{
      const {core:k}=await import('./kernel.js');
      const d=k.prepare(1);
      await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
      document.querySelector('dialog').close();
      location.hash='home';
    });
    const imported=page.locator('.clubbar [data-crest-image]');
    await imported.waitFor();
    assert((await imported.getAttribute('src')).startsWith('blob:'));
    await imported.evaluate(img=>img.decode());
    result.imported=true;
    if(browserName==='chromium')await page.screenshot({path:__dirname+'/screens/crest-imported.png'});
    fs.writeFileSync(__dirname+'/crest-'+browserName+'.json',JSON.stringify(result,null,2));
    console.log(browserName,'six aspect ratios and broken image fallback OK');
  }finally{await browser.close()}
})();
