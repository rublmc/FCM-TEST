const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium,webkit}=require('playwright');
const engine=process.argv[2]||'chromium';
const base=process.env.BASE||'http://127.0.0.1:4215/';
const url=v=>base+'candidates/v'+v+'/';
const widths=[320,375,390,430,1440];
const database=process.env.FCM_DATABASE;
const graphics=process.env.FCM_GRAPHICS;
const stadiums=process.env.FCM_STADIUMS_20;
const originals=process.env.FCM_STADIUMS_ORIGINAL==='1';
const importedStatus=page=>page.locator('#dialog-body').getByText(/installiert\./).first();
async function install(page,type,path){
  await page.locator('[data-action=import]').first().click();
  await page.locator('[data-import="'+type+'"]').setInputFiles(path);
  await importedStatus(page).waitFor();
  await page.locator('#dialog header button').click();
}
const go=(page,route)=>page.evaluate(route=>location.hash=route,route);
async function countries(page){
  await page.locator('[data-action=career]').first().click();
  await page.locator('[data-action="database:1"]').click();
  await page.locator('#manager').fill('Layoutprobe');
  await page.locator('[data-action=countries]').click();
  return await page.locator('[data-action^="country:"]').count();
}
const bounds=page=>page.evaluate(()=>{
  const rect=e=>e.getBoundingClientRect();
  const inside=(a,b)=>a.left>=b.left-.6&&a.right<=b.right+.6&&a.top>=b.top-.6&&a.bottom<=b.bottom+.6;
  const rows=[...document.querySelectorAll('button[data-action^="create:"]')];
  let over=0,oversized=0,fixed=0,missing=0,badOrder=0,extraIcon=0,maxImage=0,longWrapped=0;
  const dimensions=new Set(),formats=new Set(), natural=[];
  for(const row of rows){
    const wrapper=row.querySelector('.crest'), image=wrapper.querySelector('img');
    const crest=rect(wrapper), button=rect(row), title=row.querySelector('b'), arrow=row.querySelector('i');
    if(image){
      const size=rect(image);
      maxImage=Math.max(maxImage,size.width,size.height);
      dimensions.add(image.naturalWidth+'×'+image.naturalHeight);
      natural.push([image.naturalWidth,image.naturalHeight]);
      if(!inside(size,button))over++;
      if(!inside(size,crest))oversized++;
      if(image.src.startsWith('blob:'))formats.add('blob');
    }else{
      missing++;
      if(!inside(rect(wrapper.querySelector('svg')),button))over++;
    }
    if(Math.round(crest.width)===38&&Math.round(crest.height)===38)fixed++;
    if(row.querySelector('svg.icon'))extraIcon++;
    if(row.classList.contains('club-choice-row')){
      if(!inside(crest,button)||rect(title).left<crest.right||rect(arrow).left<rect(title).right||
        rect(row.querySelector('small')).top<rect(title).bottom)badOrder++;
      if(rect(title).height>22)longWrapped++;
    }
  }
  return {rows:rows.length,over,oversized,fixed,missing,badOrder,extraIcon,maxImage,longWrapped,
    leagues:document.querySelectorAll('#dialog-body>h3').length,dimensions:[...dimensions],formats:[...formats],
    natural, pageFits:document.documentElement.scrollWidth<=innerWidth,dialogFits:document.querySelector('#dialog-body').scrollWidth<=document.querySelector('#dialog-body').clientWidth+1};
});
const decode=page=>page.locator('button[data-action^="create:"] .crest img').evaluateAll(imgs=>Promise.all(imgs.map(el=>el.decode().catch(()=>{}))));
const candidateBounds=async(page,full)=>{
  const count=await countries(page);
  let rows=0,leagues=0,wrapped=0,images=0;
  const dimensions=new Set();
  for(let i=0;i<count;i++){
    await page.locator('[data-action="country:'+i+'"]').click();
    await decode(page);
    for(const width of (full?widths:[320,390])){
      await page.setViewportSize({width,height:844});
      const result=await bounds(page);
      assert(result.pageFits&&result.dialogFits,JSON.stringify({i,width,result}));
      assert.deepEqual([result.over,result.oversized,result.fixed,result.badOrder,result.extraIcon],[0,0,result.rows,0,0]);
      assert(result.maxImage<=38.6);
      if(width===320){
        rows+=result.rows;
        leagues+=result.leagues;
        images+=result.rows-result.missing;
        wrapped+=result.longWrapped;
      }
      result.dimensions.forEach(x=>dimensions.add(x));
    }
    await page.locator('[data-action=backCountries]').click();
  }
  await page.locator('#dialog header button').click();
  return {rows,leagues,images,wrapped,dimensions:dimensions.size};
};
(async()=>{
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try {
    const context=await browser.newContext({serviceWorkers:'block',acceptDownloads:true,viewport:{width:390,height:844}});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto(url('4.2.0'));
    await install(page,'database',database);
    await install(page,'graphics',graphics);
    await countries(page);
    // The German entry is priority 1 in the existing country menu.
    const germany=page.locator('[data-action^="country:"]').filter({hasText:'Deutschland'});
    await germany.click();
    await decode(page);
    const old=await bounds(page);
    console.log(JSON.stringify({engine,baseline:{...old,natural:undefined}}));
    await page.locator('#dialog header button').click();
    const saved=await page.evaluate(async()=>{
      const {core}=await import('./kernel.js');
      await core.preference('sound',false);
      const draft=core.prepare(1);
      await draft.create('Layoutprobe',['DE'],'DE','fcb');
      await core.save();
      const id=core.current;
      return new Promise((resolve,reject)=>{
        const req=indexedDB.open('fcm27-test-4200',1);
        req.onerror=()=>reject(req.error);
        req.onsuccess=()=>{
          const db=req.result;
          const tx=db.transaction('kv');
          const file=tx.objectStore('kv').get('fcm_save_'+id);
          file.onsuccess=()=>resolve(file.result);
          file.onerror=()=>reject(file.error);
          tx.oncomplete=()=>db.close();
        };
      });
    });
    assert(saved);
    await page.goto(url('4.2.1'));
    await install(page,'database',database);
    const without=await candidateBounds(page,true);
    assert.deepEqual([without.rows,without.leagues,without.images],[647,37,0]);
    await install(page,'graphics',graphics);
    const withGraphics=await candidateBounds(page,true);
    assert.deepEqual([withGraphics.rows,withGraphics.leagues],[647,37]);
    assert(withGraphics.images>500&&withGraphics.dimensions>0,JSON.stringify(withGraphics));
    console.log(JSON.stringify({engine,without,withGraphics}));
    const balanced=await page.evaluate(async()=>{
      const {core,clubOps}=await import('./kernel.js');
      return Boolean(core&&clubOps);
    });
    assert(balanced);
    await page.locator('[data-action=import]').first().click();
    await page.locator('[data-import=save]').setInputFiles({name:'4.2.0-Kopie.json',mimeType:'application/json',buffer:Buffer.from(saved)});
    await page.getByText('Kopie importiert.',{exact:false}).waitFor();
    await page.locator('[data-action^="open:"]').first().click();
    await page.waitForSelector('[data-route=home] .club-hero');
    await go(page,'settings');
    await page.locator('[data-action=import]').first().click();
    await page.locator('[data-import=stadiums]').setInputFiles(stadiums);
    await page.getByText('194 Zuordnungen',{exact:false}).waitFor();
    await page.locator('#dialog header button').click();
    // Check bounds for every rendered crest in the visible route groups.
    const checks=['home','league','prep','market','statistics','office','stadium'];
    for(const width of [320,390,1440]){
      await page.setViewportSize({width,height:844});
      for(const route of checks){
        await go(page,route);
        await page.waitForSelector('[data-route="'+route+'"]');
        const bad=await page.evaluate(()=>{
          return [...document.querySelectorAll('.crest>img')].some(img=>{
            const a=img.getBoundingClientRect(),b=img.parentElement.getBoundingClientRect();
            return a.width>b.width+.6||a.height>b.height+.6;
          });
        });
        assert(!bad,route+' at '+width);
      }
    }
    await go(page,'stadium');
    const image=page.locator('.individual-stadium img');
    await image.waitFor();
    assert(await image.evaluate(async el=>{await el.decode();return el.naturalWidth>0}));
    // Drive the normal country/club chooser through an actual career start.
    await go(page,'start');
    await countries(page);
    await page.locator('[data-action^="country:"]').filter({hasText:'Deutschland'}).click();
    await page.locator('[data-action^="create:"]').filter({hasText:'FC Bayern München'}).click();
    await page.waitForSelector('[data-route=home] .club-hero');
    assert(await page.locator('.individual-stadium img').evaluate(async el=>{await el.decode();return el.naturalWidth>0}));
    assert.deepEqual(errors,[]);
    const {natural,...baseline}=old;
    console.log(JSON.stringify({engine,baseline,without,withGraphics,checkedRoutes:checks,stadiums:{count:194,originals}}));
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
