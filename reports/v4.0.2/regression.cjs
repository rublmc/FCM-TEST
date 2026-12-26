const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, webkit } = require('playwright');

const engine = process.argv[2] || 'chromium';
const scenario = process.argv[3] || 'backup';
const old = scenario === 'baseline';
const base = process.env.BASE || 'http://127.0.0.1:4002/';
const entry = base + (old ? 'test-v4001/' : 'test-v4002/');
const migrationFixture = process.env.FCM_MIGRATION;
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
  async advance(holdResult=false){
    if(!getLineupStatus().ok)team.tactic('auto');
    lastAdvance=0;
    await matchOps.advance();
    if(!liveMatchState){await flush();return null}
    const st=liveMatchState;st.autoPause=false;
    const mode=st.mode;
    for(let i=0;i<30&&liveMatchState;i++){
      const s=liveMatchState;
      if(holdResult&&s.phase==='FULLTIME')return mode;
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
      assert.ok(output[1].meanOffers>=.95&&output[1].meanOffers<=2);
      assert.ok(output[2].meanOffers>=2&&output[2].meanOffers<=3);
      assert.ok(output[0].offerStrength<output[1].offerStrength&&output[1].offerStrength<output[2].offerStrength);
    }else if(scenario==='goals'){
      const observed=new Set();
      let completed=0;
      const verify=async rows=>{
        const kinds=rows.filter(row=>['goal','opp-goal'].includes(row.type)).map(row=>row.type);
        const actual=await page.locator('#content .ticker-goal').evaluateAll(elements=>elements.map(
          item=>item.classList.contains('ticker-goal--own')?'goal':item.classList.contains('ticker-goal--against')?'opp-goal':'unknown'
        ));
        assert.deepEqual(actual,kinds);
        kinds.forEach(kind=>observed.add(kind));
      };
      for(let attempts=0;attempts<18&&observed.size<2;attempts++){
        const mode=await call('advance',true);
        if(!mode)continue;
        await goto('live');await action('tab:0');
        const rows=await call('run',"matchOps.live('Spielverlauf').events");
        await verify(rows.slice(0,8));
        await action('tab:3');await verify(rows);
        for(const width of [320,375,390,430,1280]){
          await page.setViewportSize({width,height:844});
          assert.ok(await page.locator('#content .ticker-goal').evaluateAll(nodes=>nodes.every(el=>el.scrollWidth<=el.clientWidth+1)));
        }
        await call('run',"matchOps.control('toggle');flush()");
        await page.evaluate(()=>location.hash='report/Spielverlauf');
        await page.locator('[data-route=report] #content .real-ticker').waitFor();
        const archive=await call('run','matchOps.reports()[0].events');
        await verify(archive);
        assert.deepEqual(archive.filter(row=>row.type==='goal'||row.type==='opp-goal').map(row=>row.text),
            rows.filter(row=>row.type==='goal'||row.type==='opp-goal').map(row=>row.text).reverse());
        await goto('home');
        completed++;
      }
      assert.deepEqual([...observed].sort(),['goal','opp-goal']);
      console.log(JSON.stringify({completed,types:[...observed],archive:true,widths:[320,375,390,430,1280]}));
    }else if(scenario==='market-actions'){
      assert.match(await call('run','matchOps.careerOffers().block'),/ersten? Trainerwechsel|abgeschlossenen Saison/);
      const prepared=await call('run',`(()=>{
        const club=GameState.activeClubId;
        GameState.career.titles.push({type:'cl'},{type:'el'},{type:'em'});
        recordCareerSeason(2,18,false,false,'Test');
        GameState.intl.offerSeed=4002;
        GameState.intl.offers=[];GameState.intl.offerHistory=null;
        GameState.intl.vac=['CY','NZ','US','AU','MA','RU'];
        intlHandleVacancies(false,'summer');
        return {club,ids:GameState.intl.offers.map(o=>o.nat),market:matchOps.careerOffers()};
      })()`);
      assert.ok(prepared.market.offers.length&&!prepared.market.block);
      assert.ok(prepared.ids.length>=1&&!prepared.ids.includes('RU'));
      const decline=prepared.ids[0];
      const openMessage=async nation=>{
        const idx=await call('run',`GameState.inbox.findIndex(m=>m.action?.type==='intlOffer'&&m.action.nat===${JSON.stringify(nation)})`);
        assert.ok(idx>=0);
        await goto('office');
        await action('message:'+idx);
      };
      await openMessage(decline);
      await action('club:intl-decline:'+decline);
      await page.waitForFunction(async nation=>!(await import('./kernel.js')).qa.run('GameState.intl.offers.map(o=>o.nat)').includes(nation),decline);
      const accepted=await call('run',`(()=>{
        GameState.intl.offerSeed=4002;
        GameState.intl.vac=['IS','NO','BE','JP','KR','MX'];
        intlHandleVacancies(false,'summer');
        return GameState.intl.offers[0]?.nat;
      })()`);
      assert.ok(accepted&&accepted!==decline);
      await page.evaluate(()=>document.querySelector('#dialog').close());
      await openMessage(accepted);
      await action('club:intl-accept:'+accepted);
      await page.waitForFunction(async nation=>(await import('./kernel.js')).qa.run('GameState.intl.user?.nat')===nation,accepted);
      const paired=await call('run','[GameState.activeClubId,GameState.intl.user.nat,GameState.intl.userSquad.length]');
      assert.deepEqual(paired,[prepared.club,accepted,23]);
      await call('run','core.save()');await goto('start');await page.reload();await action('continue');
      await page.locator('[data-route=home]').waitFor();
      assert.deepEqual(await call('run','[GameState.activeClubId,GameState.intl.user.nat,GameState.intl.userSquad.length]'),paired);
      console.log(JSON.stringify({decline,accepted,squad:23,clubUnchanged:true,clubOptions:prepared.market.offers.length}));
    }else if(scenario==='migration'){
      const text=await fs.readFile(migrationFixture,'utf8');
      const source=JSON.parse(JSON.parse(text).save);
      await page.evaluate(async text=>{
        const {core}=await import('./kernel.js');
        const id=await core.import(new File([text],'402-migration.json'));
        await core.open(id);
      },text);
      assert.equal((await call('state')).live,5);
      assert.equal((await call('state')).stored,5);
      assert.equal(await call('run','needsBackupReminder()'),true);
      const exported=await call('run','JSON.parse(serializeGameState())');
      for(const field of ['players','clubs','schedule','tactics','activeClubId'])assert.deepEqual(exported[field],source[field],field);
      console.log('4.0.1 → 4.0.2: Imported copy, original roster and calendar, reminder preserved.');
    }else if(scenario==='share-and-types'){
      await call('setPicker',null);
      const friendlies=await call('run',`(async()=>{
        const friendly=getFriendlyOptionsForClub()[0];
        bookPreseasonActivity(1,{...friendly,live:false});
        advanceBreakWeek();await flush();const simulated=qa.state().live;
        bookPreseasonActivity(2,{...friendly,live:true});
        const mode=await qa.advance();const live=qa.state().live;
        advanceBreakWeek();await flush();
        return {simulated,mode,live,after:qa.state().live};
      })()`);
      assert.deepEqual(friendlies,{simulated:1,mode:'friendly',live:2,after:2});
      const modes=[];
      for(let i=0;i<20&&!modes.includes('cup');i++){
        const previous=(await call('state')).live;
        const mode=await call('advance');
        if(mode){modes.push(mode);assert.equal((await call('state')).live,previous+1)}
      }
      assert.ok(modes.includes('cup')&&modes.includes('league'));
      const state=await call('state');
      await page.evaluate(()=>{
        Object.defineProperty(navigator,'standalone',{value:true,configurable:true});
        Object.defineProperty(navigator,'canShare',{value:()=>true,configurable:true});
        Object.defineProperty(navigator,'share',{value:async()=>{throw new DOMException('Aborted','AbortError')},configurable:true});
      });
      assert.equal(await call('run','core.export(core.current,()=>true)'),false);
      assert.deepEqual(await call('state'),state);
      await page.evaluate(()=>{
        Object.defineProperty(navigator,'share',{value:async({files})=>{
          window.savedBackup=JSON.parse(await files[0].text());
        },configurable:true});
      });
      assert.equal(await call('run','core.export(core.current,()=>false)'),false);
      assert.deepEqual(await call('state'),state);
      assert.equal(await call('run','core.export(core.current,()=>true)'),true);
      assert.equal((await call('state')).stored,0);
      console.log(JSON.stringify({friendlies,modes,shareAbort:true,unconfirmedShare:true,confirmedShare:true}));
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
        if(migrationFixture)await fs.writeFile(migrationFixture,JSON.stringify(copy));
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
      await goto('start');await page.reload();await page.waitForSelector('[data-action=continue]');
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
