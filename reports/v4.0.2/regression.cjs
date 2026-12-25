const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, webkit } = require('playwright');

const engine = process.argv[2] || 'chromium';
const scenario = process.argv[3] || 'backup';
const old = scenario === 'baseline';
const base = process.env.BASE || 'http://127.0.0.1:4002/';
const entry = base + (old ? 'test-v4001/' : 'test-v4002/');
const probe = `
startLiveTickerTimer=()=>stopLiveTickerTimer();
export const qa={
  async career(name='QA 4002'){
    let seed=4002;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    for(const [key,value] of [['sound',false],['preTalk',false],['matchPrep','co'],['weekPlan','co'],['interviews',false]])await core.preference(key,value);
    const draft=core.prepare(0);
    await draft.create(name,['DE'],'DE',draft.leagues('DE')[0].clubs[0].id);
    return core.current;
  },
  run(fn){return eval(fn)},
  async advance(){
    if(!getLineupStatus().ok)team.tactic('auto');
    lastAdvance=0;
    await matchOps.advance();
    if(!liveMatchState){await flush();return null}
    const st=liveMatchState;st.autoPause=false;
    const mode=st.mode;
    for(let i=0;i<30&&liveMatchState;i++){
      const s=liveMatchState;
      if(s.etBreak||s.phase==='PREMATCH'||s.phase==='FULLTIME')matchOps.control('toggle');
      else if(s.phase==='HALFTIME'){matchOps.control('half','none');matchOps.control('toggle')}
      else matchOps.control('skip');
    }
    if(liveMatchState)throw Error('Begegnung nicht beendet');
    await flush();
    return mode;
  },
  state(id=core.current){
    const value=JSON.parse(storeGet(slotKey(id)));
    return {stored:value.meta.roundsSinceBackup||0, live:id===core.current?GameState.meta.roundsSinceBackup||0:null,
      stamp:core.slots().find(s=>s.id===id).lastBackup||null, fileStamp:value.meta.lastFileBackup||null};
  },
  setPicker(mode){
    window.showSaveFilePicker=mode?async()=>{
      if(mode==='abort')throw new DOMException('Aborted','AbortError');
      return {async createWritable(){return {
        async write(blob){if(mode==='io')throw new Error('Test-Schreibfehler');window.savedBackup=JSON.parse(await blob.text())},
        async close(){},async abort(){}
      }}};
    }:undefined;
  },
  failNextCommit(){
    const original=storeSetMany;storeSetMany=entries=>{
      if(entries.length===2&&entries[0][0]===slotKey(core.current)&&JSON.parse(entries[0][1]).meta.roundsSinceBackup===0){
        storeSetMany=original;return Promise.resolve(false);
      }
      return original(entries);
    };
  }
};`;

async function main(){
  const browser=await (engine==='webkit'?webkit.launch():chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}));
  try{
    const context=await browser.newContext({acceptDownloads:true,serviceWorkers:'block',viewport:{width:390,height:844}});
    await context.route('**/kernel.js',async route=>{
      const response=await route.fetch();
      await route.fulfill({response,body:(await response.text())+probe});
    });
    const page=await context.newPage();
    page.setDefaultTimeout(45000);
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('dialog',dialog=>dialog.accept());
    await page.goto(entry);
    await page.waitForSelector('[data-action=career]');
    const call=(method,...args)=>page.evaluate(async ({method,args})=>(await import('./kernel.js')).qa[method](...args),{method,args});
    const action=id=>page.locator('[data-action="'+id+'"]').first().click();
    const goto=async route=>{await page.evaluate(route=>location.hash=route,route);await page.locator('[data-route="'+route+'"] #content>*').first().waitFor()};
    const slot=await call('career');
    if(scenario==='offers'){
      const output=await call('run',`(()=> {
        const original=GameState.career,calendar=GameState.meta.currentDate,season=GameState.meta.season;
        const profiles=[
          {seasons:0,w:1,d:2,games:10,rank:14,titles:[]},
          {seasons:2,w:24,d:18,games:68,rank:8,titles:[]},
          {seasons:4,w:97,d:18,games:136,rank:2,titles:[{type:'cl'},{type:'el'},{type:'league'}]}
        ];
        return profiles.map(profile=>{
          GameState.career={titles:profile.titles,stations:[{games:profile.games,w:profile.w,d:profile.d,
            seasons:Array.from({length:profile.seasons},()=>({rank:profile.rank,size:18,expectedRank:10}))}]};
          const strengths=[], first=[], counts=[], top=[];
          const rep=intlReputation();
          for(let seed=1;seed<=240;seed++){
            const t=GameState.intl;
            t.offerSeed=hashString('offer:'+seed);t.user=null;t.offers=[];t.offerHistory=null;t.vac=[];
            t.coaches=Object.fromEntries(NAT_CODES.map(c=>[c,'AI']));
            let firstAt=null;
            for(let year=2027;year<2030;year++){
              GameState.meta.season=year+'/'+String(year+1).slice(-2);
              for(const [date,rate,window,days] of [[year+'-07-08',.08,'summer',0],[(year+1)+'-01-03',.055,'winter',179],[(year+1)+'-06-01',.06,'event',328]]){
                GameState.meta.currentDate=date;const count=t.offers.length;
                openNationalVacancies(t,rate);intlHandleVacancies(true,window);
                if(t.offers.length>3||new Set(t.offers.map(o=>o.nat)).size!==t.offers.length)throw Error('Doppelt oder zu viele Angebote');
                if(t.offers.length&&firstAt===null)firstAt=(year-2027)*365+days;
                const end=toISODate(addDaysDate(fromISODate(date),24));
                if(t.offers.some(o=>o.until!==end||natIsBanned(o.nat)||t.coaches[o.nat]!==null))throw Error('Ungültiges Angebot');
                intlExpireOffers(end);if(t.offers.some(o=>o.until!==end))throw Error('Ungültige Frist');
                intlExpireOffers(toISODate(addDaysDate(fromISODate(end),1)));
                if(t.offers.length)throw Error('Angebot ist nicht verfallen');
              }
              const offered=t.offerHistory?.season===GameState.meta.season?t.offerHistory.offered:[];
              if(new Set(offered).size!==offered.length)throw Error('Wiederholtes Angebot');
              strengths.push(...offered.map(natBase));top.push(...offered.map(c=>natReq(c)>=70));
              counts.push(offered.length);
            }
            if(firstAt!==null)first.push(firstAt);
          }
          GameState.career=original;GameState.meta.currentDate=calendar;GameState.meta.season=season;
          const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
          const percentile=(xs,p)=>xs.sort((a,b)=>a-b)[Math.floor((xs.length-1)*p)];
          return {rep,meanOffers:mean(counts),offerStrength:mean(strengths),p90:percentile(strengths,.9),
            firstDays:mean(first),noOffers:240-first.length,top:mean(top.map(Number)),max:Math.max(...counts)};
        });
      })()`);
      console.log(JSON.stringify(output));
      assert.ok(output[0].meanOffers<output[1].meanOffers&&output[1].meanOffers<output[2].meanOffers);
      assert.ok(output[1].meanOffers>=1&&output[1].meanOffers<=2);
      assert.ok(output[2].meanOffers>=2&&output[2].meanOffers<=3);
      assert.ok(output[0].offerStrength<output[1].offerStrength&&output[1].offerStrength<output[2].offerStrength);
      console.log(JSON.stringify(output));
    }else{
      await call('setPicker',null);
      for(let i=0;i<4;i++){assert.equal(await call('advance'),null);assert.equal((await call('state')).live,0)}
      for(let n=1;n<=5;){
        if(!await call('advance'))continue;
        assert.equal((await call('state')).live,n);
        assert.equal(await call('run','needsBackupReminder()'),n===5);
        n++;
      }
      await goto('home');
      const download=page.waitForEvent('download');
      await action('backup-current');
      const copy=JSON.parse(await fs.readFile(await (await download).path(),'utf8'));
      if(old){
        assert.equal(JSON.parse(copy.save).meta.roundsSinceBackup,5);
        await page.waitForFunction(async()=>Boolean((await import('./kernel.js')).core.slots()[0].lastBackup));
        assert.equal((await call('state')).stored,5);
        console.log('Reproduziert: Export meldet Datum, Zähler bleibt 5.');
        return;
      }
      assert.equal(JSON.parse(copy.save).meta.roundsSinceBackup,0);
      assert.equal((await call('state')).stamp,null);
      await page.getByRole('button',{name:'Abbrechen',exact:true}).click();
      assert.equal((await call('state')).live,5);
      assert.equal((await call('state')).stamp,null);
      const again=page.waitForEvent('download');
      await action('backup-current');await again;
      await page.getByRole('button',{name:'Gespeichert',exact:true}).click();
      await page.locator('[data-action=backup-current]').waitFor({state:'detached'});
      const success=await call('state');
      assert.deepEqual(success,{stored:0,live:0,stamp:success.stamp,fileStamp:success.stamp});
      assert.ok(success.stamp);
      await page.reload();await page.waitForSelector('[data-action=continue]');
      await action('continue');await page.locator('[data-route=home]').waitFor();
      assert.deepEqual(await call('state'),success);
      await call('setPicker','success');
      const other=await page.evaluate(async copy=>(await import('./kernel.js')).core.import(new File([JSON.stringify(copy)],'older.json')),copy);
      assert.equal((await call('state',other)).stored,0);
      for(let n=1;n<=5;){if(await call('advance'))assert.equal((await call('state')).live,n++)}
      const unconfirmed=await call('state');
      for(const mode of ['abort','io']){
        await call('setPicker',mode);
        const result=await call('run',"core.export(core.current).catch(e=>e.message)");
        assert.equal(result,mode==='abort'?false:'Test-Schreibfehler');
        assert.deepEqual(await call('state'),unconfirmed);
      }
      await call('setPicker','success');await call('failNextCommit');
      assert.match(await call('run',"core.export(core.current).catch(e=>e.message)"),/Speichern fehlgeschlagen/);
      assert.deepEqual(await call('state'),unconfirmed);
      const otherBefore=await call('state',other);
      assert.equal(await call('run',`(async()=>{const backup=core.export(${JSON.stringify(slot)});const dup=core.export(core.current);await core.save();return (await backup)&&!(await dup)})()`),true);
      assert.equal((await call('state')).live,0);
      assert.deepEqual(await call('state',other),otherBefore);
      const restored=await call('run',`(async()=>{const id=await core.import(new File([JSON.stringify(window.savedBackup)],'restored.json'));await core.open(id);return qa.state()})()`);
      assert.equal(restored.stored,0);assert.equal(restored.live,0);assert.ok(restored.stamp);assert.equal(restored.stamp,restored.fileStamp);
    }
    assert.deepEqual(errors,[]);
    console.log(engine,browser.version(),scenario,'PASS');
  }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
