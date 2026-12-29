const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium,webkit}=require('playwright');

const engine=process.argv[2]||'chromium';
const origin=process.env.FCM_ORIGIN||'http://127.0.0.1:4317';
const packageFile=process.env.FCM_DATABASE;
const checkpointFile=process.env.FCM_CHECKPOINT_INPUT;
const target=process.env.FCM_MIGRATION_TARGET||'4.3.1';
const sourceVersion=process.env.FCM_MIGRATION_SOURCE||'4.3.0';
const [major,minor,patch]=target.split('.').map(Number);
const targetPath='test-v'+(process.env.FCM_BUILD||major*1000+minor*100+patch);

(async()=>{
  const browser=await (engine==='webkit'?webkit.launch():chromium.launch({executablePath:'/usr/bin/chromium'}));
  try{
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
    for(const [route,version] of [['reference',sourceVersion],[targetPath,target]]){
      const source=await fs.readFile('candidates/v'+version+'/kernel.js','utf8');
      await context.route('**/'+route+'/kernel.js', r=>r.fulfill({contentType:'application/javascript',body:source+
        '\nexport const financeMigrationProbe=()=>serializeGameState();'}));
    }
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto(origin+'/reference/');
    await page.locator('[data-action=career]').waitFor();
    if(packageFile){
      await page.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input id="db" type="file" hidden>'));
      await page.locator('#db').setInputFiles(packageFile);
    }
    const saved=checkpointFile?JSON.parse(await fs.readFile(checkpointFile,'utf8')).resume.save:await page.evaluate(async usePackage=>{
      const {core,financeMigrationProbe}=await import('./kernel.js');
      if(usePackage)await core.install(document.querySelector('#db').files[0],'database');
      const draft=core.prepare(usePackage?1:0);
      await draft.create('Migrationsprüfung',['DE'],'DE',draft.leagues('DE')[0].clubs[0].id);
      await core.save();
      return financeMigrationProbe();
    },Boolean(packageFile));
    await page.goto(origin+'/'+targetPath+'/');
    await page.locator('[data-action=career]').waitFor();
    assert.equal(await page.locator('[data-action=continue]').count(),0);
    if(packageFile){
      await page.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input id="db" type="file" hidden>'));
      await page.locator('#db').setInputFiles(packageFile);
    }
    const loaded=await page.evaluate(async ({saved,usePackage})=>{
      const {core,financeMigrationProbe}=await import('./kernel.js');
      if(usePackage)await core.install(document.querySelector('#db').files[0],'database');
      const id=await core.import(new File([saved],'Unabhängige Spielstandkopie.json'));
      await core.open(id);
      await core.save();
      return {data:financeMigrationProbe(),offers:core.snapshot().messages.filter(m=>m.title==='Angebot eines langjährigen Vereinsfans').length};
    },{saved,usePackage:Boolean(packageFile)});
    const before=JSON.parse(saved), after=JSON.parse(loaded.data);
    for(const key of ['players','clubs','schedule','finance','tactics','sponsors','staff','activeClubId','pendingTransfers',
      'worldClubs','rowSeason','career','intl','fanFundingManager']){
      assert(JSON.stringify(before[key])===JSON.stringify(after[key]),'Geänderter Spielstandbereich: '+key);
    }
    assert.equal(loaded.offers,0);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine,destination:target,checkpoint:Boolean(checkpointFile),originalPackage:Boolean(packageFile),
      separateSave:true,existingFinancesAndSquad:true}));
  }finally{await browser.close();}
})().catch(err=>{console.error(err.message);process.exitCode=1;});
