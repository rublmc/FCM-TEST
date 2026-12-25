const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit}=require('playwright');
const engine=process.argv[2]||'chromium';
const fixture=`
export const officeTest={
  seed(){
    addInbox('🗞️','Sportpresse: Testmeldung','Testmeldung','newspaper',null,{
      type:'newspaper',paper:'Sport-Kurier',kicker:'VEREINSBILANZ',headline:'Kader &amp; Verein',
      body:'Sichtbarer Bericht &lt;b&gt;ohne Markup&lt;/b&gt;',quote:'Originalzitat',price:'1,50 €'});
    addStory('⚽','Testmoment','Konsistente Vereinschronik',{inbox:false,big:true});
    addInbox('🏟️','Termin','Anstehender Sponsorentermin','board',null,{type:'agendaGo',kind:'sponsors'});
  },
  database(){return loadDatabaseSnapshot();}
};`;
(async()=>{
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
    const source=fs.readFileSync(__dirname+'/../../candidates/v4.0.0/kernel.js','utf8');
    await ctx.route('**/test-v4000/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:source+fixture}));
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto((process.env.BASE||'http://127.0.0.1:3600/')+'test-v4000/');
    await page.waitForSelector('[data-action=career]');
    const filename='league.json';
    const league=JSON.stringify({type:'LEAGUE_PACK',updateId:'legacy-smoke',leagues:{
      l:{id:'l',country:'DE',name:'Beispielliga',tier:1}
    },clubs:{fc:{id:'fc',leagueId:'l',name:'Testverein',budget:1e6}},players:[
      {id:'p',clubId:'fc',name:'Torwart Test',age:23,pos:'TW',rating:7.8,nat:'BR'}
    ]});
    await page.locator('[data-action=import]').first().click();
    await page.locator('#dialog details summary').click();
    const file=page.locator('input[data-import=league]');
    await file.setInputFiles({name:filename,mimeType:'application/json',buffer:Buffer.from(league)});
    await page.waitForSelector('text=1 Spieler in der lokalen Datenbank.');
    const saved=await page.evaluate(async()=>(await import('./kernel.js')).officeTest.database());
    assert.equal(saved.players[0].nat,'BR');
    assert.equal(saved.players[0].rating,7.8);
    await page.reload();
    await page.waitForSelector('[data-action=career]');
    const reloaded=await page.evaluate(async()=>(await import('./kernel.js')).officeTest.database());
    assert.deepEqual(reloaded,saved);
    await page.evaluate(async()=>{
      const {core,officeTest}=await import('./kernel.js');
      const d=core.prepare(0);
      await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
      officeTest.seed();
      location.hash='office';
    });
    const act=(action)=>page.locator(`[data-action="${action}"]`).first().click();
    await page.waitForSelector('[data-route=office]');
    await act('tab:4');
    await page.getByText('Sportpresse: Testmeldung').click();
    assert((await page.locator('.press-article').innerText()).includes('Kader & Verein'));
    assert((await page.locator('.press-article').innerText()).includes('<b>ohne Markup</b>'));
    await page.screenshot({path:__dirname+'/screens/presse-'+engine+'.png'});
    await page.locator('#dialog header button').click();
    await act('tab:5');
    await page.getByText('Große Momente (1)').click();
    assert.equal(await page.locator('details[open]').getByText('Konsistente Vereinschronik',{exact:true}).isVisible(),true);
    await page.screenshot({path:__dirname+'/screens/chronik-'+engine+'.png'});
    await act('tab:0');
    await page.getByText('Anstehender Sponsorentermin').click();
    await act('go:sponsor/Angebote');
    await page.waitForSelector('[data-route=sponsor]');
    assert.deepEqual(errors,[]);
    console.log(engine,'Länderpaket mit BR und Stärke 7,8 wieder geladen; Presse, Chronik und Nachrichtentermin geprüft');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
