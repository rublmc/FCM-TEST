const assert = require('node:assert/strict');
const fs = require('node:fs');
const {chromium,webkit} = require('playwright');
const engine = process.argv[2] || 'chromium';
const base = process.env.BASE || 'http://127.0.0.1:4100/';
const root = new URL('../../', 'file://' + __filename);
const kernel = fs.readFileSync(new URL('candidates/v4.1.0/kernel.js', root), 'utf8');
const graphics = fs.readFileSync(new URL('fixtures/v2.3.0/neutral-graphics.zip', root));
const sound = fs.readFileSync(new URL('fixtures/v2.3.0/neutral-sound.zip', root));
const addon = `
export const worldFixture = {
  async importNative(bytes) {
    const item = await core.install(new File([new Uint8Array(bytes)], 'database-local.zip'), 'database');
    return [Object.keys(item.data.clubs).length, item.data.players.length, new Set(item.data.players.map(p=>p.id)).size];
  },
  async runIdentity() {
    const ix=core.databases().length>1?1:0;
    const d=core.prepare(ix);
    const chosen=d.leagues('DE')[0].clubs[0].id;
    const initial=await d.create('QA', ['DE'], 'DE', chosen);
    const row=GameState.worldClubs;
    const history=JSON.stringify(GameState.cups);
    migrateWorldClubs(GameState);
    const unchanged=history===JSON.stringify(GameState.cups) && JSON.stringify(row)===JSON.stringify(GameState.worldClubs);
    const barred=await acceptCareerOffer('row_sc_celtic');
    const originalRandom=Math.random;
    Math.random=()=>0;
    try {
      const offer=getFriendlyOptionsForClub()[1];
      if(!offer.oppClubId||ensureFriendlyOpponent(offer)!==offer.oppClubId)throw Error('Freundschafts-ID fehlt');
    } finally {Math.random=originalRandom;}
    return {count:Object.keys(row).length,unchanged,barred,club:initial.name,
      scotland:row.row_sc_celtic.association,africa:row.row_eg_al_ahly_fc.confederation};
  },
  runCompetition(){
    const swissLeagueCountry=GameState.leagues[GameState.clubs.ch1_fcvaduz?.leagueId]?.country;
    const vaduz=GameState.clubs.ch1_fcvaduz;
    const original=GameState.cups;
    const previousPool=GameState.referenceData.EURO_CLUB_POOL;
    GameState.referenceData.EURO_CLUB_POOL=[
        ['Al Ahly FC','EG',10],['Unbekannter Verband','ZZ',10],['Celtic','SC',8],['Celtic Glasgow','SC',8]
    ];
    try{
      setupSeasonCompetitions();
      const ids=Object.values(GameState.cups.comps).filter(c=>c.type==='euro').flatMap(c=>c.teams);
      const erfurt={id:'x_fc_rot_wei_erfurt',name:'FC Rot-Weiß Erfurt',country:'DE',ext:true};
      const basque=resolveClubName(GameState,'Athletic Club','ES');
      const brazil=resolveClubName(GameState,'Athletic Club','BR');
      const swissCup=setupDomesticCup('CH',allocateCupSlots(),new Set());
      return {
        allDistinct:ids.length===new Set(ids).size,celtic:ids.filter(id=>id==='row_sc_celtic').length,
        foreignClubs:ids.filter(id=>['EG','ZZ'].includes(getClub(id)?.country)),
        validAlias:legacyClubIdentity(GameState,erfurt),
        misleadingAlias:legacyClubIdentity(GameState,{...erfurt,id:'x_fake'}),
        generatedAlias:legacyClubIdentity(GameState,{...erfurt,generatedCrest:true}),
        barcelona:legacyClubIdentity(GameState,{id:'fr_fc_barcelona',name:'FC Barcelona',country:'DE',ext:true}),
        basque,brazil,leagueCountry:swissLeagueCountry,association:clubCompetitionCountry(vaduz,swissLeagueCountry),
        inSwissCup:swissCup.teams.includes('ch1_fcvaduz')
      };
    }finally{
      GameState.referenceData.EURO_CLUB_POOL=previousPool;
      GameState.cups=original;
    }
  },
  install(bytes,kind){return core.install(new File([new Uint8Array(bytes)],kind+'.zip'),kind);},
  async upgrade(bytes,abort){
    const base=await PackageStore.inspect(new File([new Uint8Array(bytes)],'base.zip'),'graphics');
    const manifest={...base.manifest,version:'1.4.0'};
    const files={'manifest.json':JSON.stringify(manifest),'graphicsmap.json':JSON.stringify(base.data)};
    const reader=PackageZip.readBytes(base.archive);
    for(const path of Object.keys(base.mediaTypes))files[path]=reader.extract(path);
    const put=IDBObjectStore.prototype.put;
    if(abort)IDBObjectStore.prototype.put=function(value){
        if(value?.key==='graphics')throw new DOMException('Injected package quota','QuotaExceededError');
        return put.call(this,value);
    };
    try {await PackageStore.install(PackageZip.createStored(files),'graphics');return {ok:true};}
    catch(error){return {ok:false,message:error.message};}
    finally{IDBObjectStore.prototype.put=put;}
  },
  info(){
    const pack=PackageStore.get('graphics');
    const key=Object.keys(pack.data.clubs)[0];
    const hasSound=core.packages().some(p=>p.key==='sound');
    const mediaBytes=Object.keys(pack.mediaTypes).reduce((sum,path)=>sum+PackageZip.readBytes(pack.archive).entries.get(path).size,0);
    return {version:pack.manifest.version,archiveBytes:pack.archive.byteLength,mediaBytes,storageFormat:pack.storageFormat,
      redundant:Boolean(pack.files),loaded:Boolean(PackageStore.image('clubs',key)),hasSound,club:core.snapshot()?.name};
  },
};`;

(async()=>{
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
    await context.route('**/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:kernel+addon}));
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base);
    await page.waitForSelector('[data-action=career]');
    const test=(key,...args)=>page.evaluate(async({key,args})=>(await import('./kernel.js')).worldFixture[key](...args),{key,args});
    if(process.env.FCM_NATIVE_DB){
      const db=fs.readFileSync(process.env.FCM_NATIVE_DB);
      assert.deepEqual(await test('importNative',[...db]),[670,18396,18396]);
    }
    const result=await test('runIdentity');
    assert.equal(result.count,211);
    assert(result.unchanged);
    assert.equal(result.barred.ok,false);
    assert.equal(result.scotland,'SCO');
    assert.equal(result.africa,'CAF');
    if(process.env.FCM_NATIVE_DB){
      const c=await test('runCompetition');
      assert(c.allDistinct);
      assert.equal(c.celtic,1);
      assert.deepEqual(c.foreignClubs,[]);
      assert.equal(c.validAlias,'row_de_fc_rot_wei_erfurt');
      assert.equal(c.misleadingAlias,null);
      assert.equal(c.generatedAlias,null);
      assert.equal(c.barcelona,'es1_fcbarcelona');
      assert(c.basque&&c.brazil&&c.basque!==c.brazil);
      assert.equal(c.leagueCountry,'CH');
      assert.equal(c.association,'LI');
      assert.equal(c.inSwissCup,false);
    }
    await test('install',[...graphics],'graphics');
    await test('install',[...sound],'sound');
    const old=await test('info');
    assert.equal(old.redundant,false);
    assert.equal(old.storageFormat,2);
    assert(old.loaded);
    assert.equal((await test('upgrade',[...graphics],true)).ok,false);
    assert.deepEqual(await test('info'),old);
    assert.equal((await test('upgrade',[...graphics],false)).ok,true);
    await page.reload();
    await page.waitForSelector('[data-action=continue]');
    await page.locator('[data-action=continue]').click();
    await page.waitForSelector('.club-hero');
    const after=await test('info');
    assert.equal(after.version,'1.4.0');
    assert(after.loaded&&after.hasSound&&after.club===result.club);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine,original:old,upgraded:after}));
    console.log(engine, '211 Identitäten, idempotente Migration, Freundschaft, Trainersperre, Grafikspeicher und atomarer Rollback geprüft');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
