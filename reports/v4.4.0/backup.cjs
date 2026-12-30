const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const engine = process.argv[2]||'chromium';
(async()=>{
 const browser=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
 try {
  const page=await browser.newPage({serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(90000);
  await page.goto(process.env.BASE);
  await page.waitForSelector('[data-action=career]');
  await page.evaluate(async()=>{
    const {core}=await import('./kernel.js');
    const d=core.prepare(0);
    await d.create('QA',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
    await core.save();
    location.hash='finance';
  });
  await page.waitForSelector('[data-route=finance]');
  assert.match(await page.locator('[data-route=finance]').innerText(),/Kontostand/);
  for(const width of [320,375,390,430,1280]){
    await page.setViewportSize({width,height:844});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  async function exportJson(){
    await page.evaluate(()=>{window.showSaveFilePicker=undefined});
    const next=page.waitForEvent('download');
    assert(await page.evaluate(async()=>{const {core}=await import('./kernel.js');return core.export(core.current,()=>true)}));
    return fs.readFile(await(await next).path(),'utf8');
  }
  const raw=await exportJson();
  const copyId=await page.evaluate(async data=>{
    const {core}=await import('./kernel.js');
    const id=await core.import(new File([data],'Test.json'));
    if(!id)throw Error('Import');
    await core.open(id);await core.save();return id;
  },raw);
  await page.goto('about:blank');
  await page.goto(process.env.BASE);
  await page.waitForSelector('[data-action=career]');
  await page.evaluate(async id=>{const {core}=await import('./kernel.js');await core.open(id);if(core.current!==id)throw Error('slot')},copyId);
  const copy=JSON.parse(JSON.parse(await exportJson()).save),original=JSON.parse(JSON.parse(raw).save);
  for(const key of ['players','clubs','schedule','finance','tactics','activeClubId','cups','managerReminders']) {
    assert(Object.hasOwn(original,key),key);assert.deepEqual(copy[key],original[key],key);
  }
  assert.deepEqual(errors,[]);
  console.log(engine,'Finanzen, JSON-Download/Import und Neustart bestanden');
 }finally{await browser.close()}
})().catch(err=>{console.error(err.message);process.exitCode=1});
