const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {chromium,webkit}=require('playwright');

const engine=process.argv[2]||'chromium';
const root=path.resolve('candidates');
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css',
  '.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp'};
const helper=`
export const qa={
  save:()=>encodeSaveState(GameState,compactPlayerTuple),
  date(date){GameState.meta.currentDate=date;managerReminderCache=null;},
  reminders:()=>GameState.inbox.filter(m=>m.reminder),
  fan(action,date){
    if(action==='plan') GameState.agenda.push({id:'qa-fan',iso:date,type:'fanday',done:false});
    if(action==='cancel')removeAgendaItem('qa-fan');
    if(action==='hold')processAgenda(reminderDate(date,-1),date);
    managerReminderCache=null;
  },
  winter(date){
    GameState.meta.phase='winter';
    GameState.winterBreak={weeks:[{completed:false,booking:{category:'event'}}]};
    GameState.meta.currentDate=date;
    managerReminderCache=null;
    const fan=refreshManagerReminders().some(t=>t.kind==='fan');
    GameState.meta.phase='preseason';GameState.winterBreak=null;managerReminderCache=null;
    return fan;
  },
  backupCount(){for(let i=0;i<5;i++)recordOwnMatchForBackup();},
  async sponsorship(){
    const gs=GameState, club=gs.clubs[gs.activeClubId];
    sponsorProjection();
    const before=club.budget;
    let signOn=0;
    for(const slot of ['main','naming']){
      const offer=gs.sponsors[sponsorPoolKey(slot)][0];
      if(!offer)throw Error('Kein neutrales Angebot für '+slot);
      clubOps.decide('sponsor',slot,offer.id);
      const values=Object.fromEntries(dealForm().form.map(field=>[field.key,String(field.initial)]));
      signOn += Math.round((offer.signOnBonus*Number(values['nego-sp-demand'])*
        sponsorYearsMult(Number(values['nego-sp-years']))*getSponsorSeasonShare())/5000)*5000;
      clubOps.submit(values);
      if(!gs.sponsors[slot])throw Error('Vertrag fehlt für '+slot);
      clubOps.submit(values);
    }
    if(club.budget-before!==signOn||ensureFinanceLedger().incomeItems.sponsors!==signOn)
      throw Error('Sponsorenantrittsprämie fehlt oder wurde doppelt verbucht');
    if(!gs.sponsors.naming.stadiumName||getStadiumDisplayName(club)!==gs.sponsors.naming.stadiumName)throw Error('Namensponsor wurde nicht angezeigt');
    await core.save();
    const id=core.current, name=getStadiumDisplayName(club);
    await core.open(id);
    return getStadiumDisplayName(GameState.clubs[GameState.activeClubId])===name;
  },
  async switchClub(){
    const gs=GameState, id=gs.activeClubId;
    gs.meta.season='2027/28';
    gs.meta.currentDate=getPreseasonWeekDate(1);
    gs.cups.season=gs.meta.season;
    gs.career={stations:[{clubId:id,club:gs.clubs[id].name,from:'2026/27',to:null,games:34,w:20,d:8,l:6,
      gf:65,ga:30,seasons:[{season:'2026/27',rank:3,size:18}],titles:[]}],titles:[],dismissal:{clubId:id}};
    refreshManagerReminders();
    const offer=getCareerContractOffers()[0];
    if(!offer)throw Error('Keine Angebote für die Vereinswechselprobe');
    const result=await acceptCareerOffer(offer.clubId);
    if(!result.ok)throw Error(result.error);
    return {from:id,to:GameState.activeClubId,current:GameState.managerReminders.currentClub,
      foreignActive:GameState.inbox.some(m=>m.reminder?.clubId===id&&m.action)};
  },
  payload(){return JSON.parse(encodeSaveState(GameState,compactPlayerTuple));},
  periods(){return GameState.managerReminders;},
  contracts(){
    GameState.players.filter(p=>p.clubId===GameState.activeClubId).forEach(p=>{p.contractUntil=2027;});
    managerReminderCache=null;
  },
  extend(){
    GameState.players.filter(p=>p.clubId===GameState.activeClubId).forEach(p=>{p.contractUntil=2028;});
    managerReminderCache=null;
  }
};
`;
function server(){
  return http.createServer(async(req,res)=>{
    const dest=new URL(req.url,'http://localhost').pathname.match(/^\/(v4\.(?:2\.3|3\.0))\/(.*)$/);
    if(!dest)return res.writeHead(404).end();
    const [,version,file]=dest, name=file||'index.html';
    try{
      const data=await fs.readFile(path.join(root,version,name));
      const code=name==='kernel.js'?(version==='v4.3.0'?helper:'\nexport const qa={save:()=>encodeSaveState(GameState,compactPlayerTuple)};'):'';
      res.writeHead(200,{'Content-Type':types[path.extname(name)]||'application/octet-stream'}).end(code?Buffer.concat([data,Buffer.from(code)]):data);
    }catch{res.writeHead(404).end();}
  });
}
async function route(page,slug){
  await page.evaluate(slug=>{location.hash=slug;},slug);
  await page.locator('[data-route="'+slug.split('/')[0]+'"]').first().waitFor();
}
async function main(){
  const local=server();
  await new Promise(resolve=>local.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+local.address().port+'/';
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},acceptDownloads:true});
    const errors=[];
    const page=await context.newPage();
    page.on('response',response=>{if(response.status()>=400&&!response.url().endsWith('favicon.ico'))console.error(response.status(),response.url());});
    page.on('pageerror',error=>{errors.push(error.message);console.error(error.message);});
    const evalCode=(run,arg)=>page.evaluate(async({source,arg})=>{
      const mod=await import('./kernel.js');
      return Function('mod','arg','return ('+source+')(mod,arg)')(mod,arg);
    },{source:String(run),arg});
    async function create(version){
      console.log('Quellversion',version);
      await page.goto(base+version+'/');
      await page.locator('[data-action=career]').waitFor();
      return evalCode(async({core,qa})=>{
        const db=core.prepare(0);
        await db.create('Neutrale Probe',['DE'],'DE',db.leagues('DE')[0].clubs[0].id);
        await core.save();
        return qa.save();
      });
    }
    const before=[];
    for(const version of ['v4.2.3']){
      before.push(await create(version));
    }
    await page.goto(base+'v4.3.0/');
    await page.locator('[data-action=career]').click();
    await page.locator('[data-action="database:0"]').click();
    await page.locator('#manager').fill('Managerprüfung');
    await page.locator('[data-action=countries]').click();
    await page.locator('[data-action^="country:"]').first().click();
    await page.locator('.club-choice-row').first().click();
    await page.locator('.club-hero').waitFor();
    assert.equal(await evalCode(({qa})=>qa.reminders().length),0);
    const newId=await evalCode(({core})=>core.current);
    const ids=[];
    for(const text of before){
      ids.push(await evalCode(async({core,qa},text)=>{
        const id=await core.import(new File([text],'Alte neutrale Karriere.json'));
        await core.open(id);
        const old=JSON.parse(text),now=qa.payload();
        for(const key of ['players','clubs','schedule','finance','tactics','activeClubId'])
          if(JSON.stringify(old[key])!==JSON.stringify(now[key]))throw Error('Migration: '+key);
        if(!old.inbox.every(m=>now.inbox.some(n=>m.id===n.id)))throw Error('Alte Nachrichten fehlen');
        if(!qa.periods()||qa.reminders().length)throw Error('Unerwartete Nachrichten bei Migration');
        return id;
      },text));
    }
    assert.equal(new Set([newId,...ids]).size,2);
    await evalCode(async({core},id)=>core.open(id),newId);
    const day0=await evalCode(({team})=>team.date());
    const date=async n=>evalCode(async({qa},n)=>{
      const {addDays}=await import('./manager-reminders.js');
      qa.date(addDays(n.start,n.days));
    },{start:day0,days:n});
    const kinds=()=>evalCode(({core})=>core.snapshot().tasks.flatMap(t=>t.reminder?[t.reminder.kind]:[]));
    const mail=kind=>evalCode(({qa,core},kind)=>{
      core.snapshot();
      return qa.reminders().filter(m=>m.reminder.kind===kind);
    },kind);
    await date(13);assert(!(await kinds()).includes('training'));
    await date(14);assert((await kinds()).includes('training'));
    await route(page,'training/Trainingsplan');
    assert((await kinds()).includes('training'));
    const plan=await evalCode(({team})=>team.training().plan);
    await page.locator('[data-action="reminder-review:training"]').click();
    assert.deepEqual(await evalCode(({team})=>team.training().plan),plan);
    assert(!(await kinds()).includes('training'));
    assert.equal((await mail('training'))[0].reminder.status,'Erledigt');

    await date(27);assert(!(await kinds()).includes('fan'));
    await date(28);
    await evalCode(async({qa},start)=>qa.fan('plan',(await import('./manager-reminders.js')).addDays(start,29)),day0);
    assert(!(await kinds()).includes('fan'));
    await evalCode(({qa})=>qa.fan('cancel'));
    assert((await kinds()).includes('fan'));
    const fanRef=(await mail('fan'))[0].id;
    const now=await evalCode(({team})=>team.date());
    assert.equal(await evalCode(({qa},date)=>qa.winter(date),now),false);
    await route(page,'office/Aufgaben');
    await page.locator('[data-action="reminder-details:fan"]').click();
    await page.locator('[data-action="reminder-snooze:fan:7"]').click();
    assert(!(await kinds()).includes('fan'));
    await date(35);assert((await kinds()).includes('fan'));
    assert.equal((await mail('fan'))[0].id,fanRef);
    await evalCode(({qa,team})=>{qa.fan('plan',team.date());qa.fan('hold',team.date());});
    assert(!(await kinds()).includes('fan'));
    assert.equal((await mail('fan'))[0].reminder.status,'Erledigt');

    await route(page,'settings');
    await page.locator('[data-option="reminder:enabled"]').uncheck();
    assert.equal((await kinds()).length,0);
    await page.locator('[data-option="reminder:enabled"]').check();
    await page.locator('summary').getByText('Intervalle und Vertragsfristen').click();
    await page.locator('[data-option="reminder:training"]').selectOption('56');
    assert(!(await kinds()).includes('training'));
    await page.locator('[data-option="reminder:training"]').selectOption('7');
    await page.locator('[data-option="reminder:display"]').selectOption('inbox');
    assert.equal((await kinds()).length,0);
    assert((await mail('training')).some(m=>m.action?.type==='managerReminder'));
    await page.locator('[data-option="reminder:display"]').selectOption('both');
    await route(page,'office/Nachrichten');
    const message=page.locator('.message-row').filter({hasText:'Mannschaftstrainingsplan überprüfen'}).first();
    await message.click();
    await page.locator('#dialog').getByText('Zum Spielbereich').click();
    await page.locator('[data-action="reminder-review:training"]').waitFor();

    await evalCode(({qa})=>{qa.date('2027-01-02');qa.contracts();});
    assert((await kinds()).includes('players'));
    await evalCode(({qa})=>qa.extend());
    assert(!(await kinds()).includes('players'));
    assert.equal((await mail('players'))[0].reminder.status,'Erledigt');
    assert(!(await kinds()).some(k=>k.includes('individual')));
    await evalCode(async({core,qa})=>{qa.backupCount();await core.save();});
    assert(await evalCode(({core})=>core.snapshot().tasks.some(t=>t.target==='backup')));
    const same=await mail('training');
    await page.waitForTimeout(1000);
    assert.deepEqual(await mail('training'),same);

    const other=await context.newPage();
    await other.goto(base+'v4.3.0/');
    await other.locator('[data-action=continue]').click();
    await other.locator('.club-hero').waitFor();
    const remote=await other.evaluate(async()=>{
      const {core,qa}=await import('./kernel.js');
      core.snapshot();await core.save();
      return qa.reminders().map(m=>m.id);
    });
    const localIDs=await evalCode(({qa})=>qa.reminders().map(m=>m.id));
    assert.deepEqual(remote,localIDs);assert.equal(new Set(remote).size,remote.length);
    await other.close();
    // The other window saved the career. Reopen its current snapshot before exporting.
    await page.goto(base+'v4.3.0/');
    await page.locator('[data-action=continue]').click();
    await page.locator('.club-hero').waitFor();

    await page.evaluate(()=>{window.showSaveFilePicker=undefined;});
    const downloaded=page.waitForEvent('download');
    assert(await evalCode(({core})=>core.export(core.current,()=>true)));
    const backup=await fs.readFile(await(await downloaded).path(),'utf8');
    assert(!(await evalCode(({core})=>core.snapshot().tasks.some(t=>t.target==='backup'))));
    const prefs=await evalCode(({core})=>core.reminderPreferences());
    const copy=await evalCode(async({core},backup)=>{
      const id=await core.import(new File([backup],'Kopie.json'));
      await core.open(id);
      return id;
    },backup);
    assert.notEqual(copy,newId);
    assert.deepEqual(await evalCode(({core})=>core.reminderPreferences()),prefs);
    await evalCode(async({core},id)=>core.open(id),ids[0]);
    assert.equal(await evalCode(({core})=>core.reminderPreferences().intervals.training),14);

    for(const width of [320,390,430,768,1280,1440]){
      await page.setViewportSize({width,height:844});
      for(const slug of ['office/Aufgaben','office/Nachrichten','settings','training/Trainingsplan','academy/Jugend',
        'academy/Scouting','tactics','market','finance','stadium']){
        await route(page,slug);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' '+slug);
      }
    }
    await route(page,'finance');
    await page.getByRole('heading',{name:'Vorgaben des Präsidiums',exact:true}).waitFor();
    assert.equal(await page.getByText('Verbleibendes Transferbudget',{exact:true}).count(),1);
    assert(await evalCode(({qa})=>qa.sponsorship()));
    const transfer=await evalCode(({qa})=>qa.switchClub());
    assert.notEqual(transfer.from,transfer.to);
    assert.equal(transfer.current,transfer.to);
    assert.equal(transfer.foreignActive,false);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine,migration:['4.2.3'],widths:6,views:10,backup:true,reminders:true,tabs:true,clubSwitch:true}));
  }finally{await browser.close();local.close();local.closeAllConnections();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
