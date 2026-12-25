const assert=require('node:assert/strict'),fs=require('fs');
const engine=process.argv[2]||'chromium', stage=process.argv[3]||'A', before=process.argv[4]==='before';
const path=before?'test-v3603/':'test-v4000/';
const runner=`
startLiveTickerTimer=()=>stopLiveTickerTimer();
export const probe={
  async career(){
    let seed=3602;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    for(const [k,v] of [['sound',false],['preTalk',true],['matchPrep','co'],['weekPlan','co'],['interviews',false]])await core.preference(k,v);
    const d=core.prepare(0);
    await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
  },
  prepareTournament(comp) {
    GameState.meta.phase = 'preseason';
    const year = comp === 'EM' ? 2028 : 2030;
    GameState.meta.currentDate = year + '-07-01';
    const t = GameState.intl;
    t.quali = drawQualification(comp, year);
    for (const group of t.quali.groups) {
      for (const match of group.m) {
        match[2] = t.elo[match[0]] > t.elo[match[1]] ? 2 : 0;
        match[3] = 2 - match[2];
      }
    }
    natCheckQualiComplete(false);
    return { groups:t.tour.groups.map(group=>group.t), teams:t.tour.teams };
  },
  start(){for(let n=0;n<4;n++)advanceBreakWeek();coTrainerLineup();startFromMatchPreparation();liveMatchState.autoPause=false;},
  snapshot(){const s=liveMatchState;return [s.phase,s.preTalk?.id,s.teamTalkId,s.teamTalkStrengthBonus,s.teamTalkCardMult,s.subsUsed,getClubPlayers().map(p=>p.motivation)]},
  rates(){return GameState.tactics.lineup.map((id,i)=>calculateSlotEffectiveRating(getClubPlayers().find(p=>p.id===id),getFormationSlots()[i]))},
  run:fn=>eval(fn)
};`;
(async()=>{
 const browser=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
 await ctx.route('**/kernel.js',async route=>route.fulfill({contentType:'application/javascript',body:(await (await route.fetch()).text())+runner}));
 const page=await ctx.newPage(),errors=[];
 page.setDefaultTimeout(25000);
 page.on('pageerror',err=>{errors.push(err.message);console.log(err.message)});
 page.on('dialog',d=>d.accept());
 await page.goto(process.env.BASE+path);await page.waitForSelector('[data-action=career]');
 const run=fn=>page.evaluate(async fn=>(await import('./kernel.js')).probe.run(fn),fn);
 const action=id=>page.locator('[data-action="'+id+'"]').first().click();
 const go=async(route,tab=0)=>{await page.evaluate(route=>location.hash=route,route);await page.waitForSelector('[data-route="'+route+'"] #content>*');if(tab)await action('tab:'+tab);await page.waitForTimeout(120)};
 const shot=async(name,selector='#content')=>{if(engine==='chromium')await page.locator(selector).first().screenshot({path:__dirname+'/screens/'+name+(before?'-vor':'-nach')+'.jpg',quality:86,style:'.dock{visibility:hidden}'})};
 const check=async()=>{
   if(before)return;
   const rates=await run('probe.rates()');
   const shown=await page.locator('.slot-strength').allTextContents();
   assert.deepEqual(shown.map(x=>+x.replace(',','.')),rates.map(x=>+x.toFixed(2)));
   assert.ok(await page.locator('.shirt-player').evaluateAll(nodes=>nodes.every(a=>nodes.every(b=>{
     const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
     return a===b||x.right<=y.left||y.right<=x.left||x.bottom<=y.top||y.bottom<=x.top
   }))));
 };
 await run('probe.career()');
 if(stage==='browser'||stage==='browser-remaining'){
   const remaining=stage==='browser-remaining';
   const primary=[320,390,844];
   const plan=[[320,568],[375,667],[390,844],[430,932],[480,960],[1280,720],[1440,900],[1920,1080],[844,390]];
   const sizes=remaining?plan.filter(([width])=>!primary.includes(width)):plan;
   const failures=[],views=new Set(),routesSeen=new Set();
   const routeTabs=await page.evaluate(async()=>{
     const {routes,tabs}=await import('./routes.js');
     return Object.keys(routes).filter(r=>!['interview','career-block','live'].includes(r)).map(r=>[r,tabs[r]||['']]);
   });
   async function examine(route,tab,width,height){
     const result=await page.evaluate(()=>{
       const visible=el=>el.getClientRects().length&&el.clientWidth>0;
       const nodes=[document.documentElement,...document.querySelectorAll('#content .panel,#content .panel-body,#content td,#content button,.dock')];
       return nodes.filter(el=>visible(el)&&el.scrollWidth>el.clientWidth+3)
         .map(el=>[String(el.className),el.clientWidth,el.scrollWidth,el.innerText?.trim().slice(0,100)]).slice(0,8);
     });
     if(result.length)failures.push({route,tab,width,height,result});
     if(tab)views.add(route+'/'+tab);
     routesSeen.add(route);
   }
   for(const [width,height] of sizes){
     await page.setViewportSize({width,height});
     for(const [route,tabs] of routeTabs){
       for(const tab of remaining?tabs.slice(1):primary.includes(width)?tabs:tabs.slice(0,1)){
         await page.evaluate(([route,tab])=>location.hash=route+(tab?'/'+encodeURIComponent(tab):''),[route,tab]);
         await page.waitForFunction(([route,tab])=>document.querySelector('#app').dataset.route===route&&
           (!tab||document.querySelector('.tabs [aria-pressed=true]')?.textContent.trim()===tab),[route,tab]);
         await examine(route,tab,width,height);
       }
     }
   }
   if(!remaining){
     await run('probe.start()');
     await page.locator('[data-route=live]').waitFor();
     for(const [width,height] of sizes){
       await page.setViewportSize({width,height});
       for(const [i,name] of ['Live-Ticker','Aufstellungen','Statistik','Spielverlauf'].entries()){
         await action('tab:'+i);
         await examine('live',name,width,height);
       }
     }
   }
   console.log(JSON.stringify({sizes,routes:routesSeen.size,subtabs:views.size,failures,errors}));
   assert.deepEqual(failures,[]);
 }
 if(stage==='press-conference'||stage==='press-match'){
   page.setDefaultTimeout(90000);
   if(stage==='press-match'){
     await run('probe.start()');await go('live');await action('match-control:toggle');
     await action('match-control:skip');
     await run("matchOps.control('half','none')");
     await action('match-control:toggle');
     await action('match-control:skip');
     assert.equal(await run('liveMatchState.phase'),'FULLTIME');
     await run("shouldTriggerInterview=(kind)=>kind==='post';true");
     await page.locator('[data-action="match-control:toggle"]').evaluate(button=>button.click());
   }else{
     await run("startInterview({kind:'post',result:'win',home:true,narrow:true},()=>switchToView('office'));true");
   }
   await page.locator('#content').getByRole('heading',{name:'Pressekonferenz',exact:true}).waitFor();
   await page.locator('[data-action^="match-interview:"]').first().click();
   const answered=await run('JSON.stringify([interviewState.idx,interviewState.picked,interviewState.totals])');
   await run("matchOps.interviewAction('0')");
   if(before)assert.notEqual(await run('JSON.stringify([interviewState.idx,interviewState.picked,interviewState.totals])'),answered);
   else assert.equal(await run('JSON.stringify([interviewState.idx,interviewState.picked,interviewState.totals])'),answered);
   await shot('P65-Pressekonferenz');
   for(let i=0;i<20&&await run('Boolean(interviewState)');i++){
     if(await run('interviewState.done||interviewState.picked!==null'))await action('match-interview');
     else await page.locator('[data-action^="match-interview:"]').first().click();
   }
   assert.equal(await run('Boolean(interviewState)'),false);
   assert.equal(await run('GameState.interviews.count'),1);
   await run('core.save()');
   await run('core.open(core.current)');
   assert.equal(await run('GameState.interviews.count'),1);
 }
 if(stage==='specials'){
   await run("GameState.meta.phase='season';true");
   await go('calendar',3);
   await shot('P63-Fanveranstaltungen');
   if(before){
     await run('getClubPlayers().forEach(p=>{p.age=Math.max(22,p.age)});true');
     await go('office',3);
     assert.equal(await page.locator('[data-action="office:board:youth"]').isEnabled(),true);
     const [board,room]=await Promise.all(['Präsidium','Kabine'].map(name=>page.getByRole('heading',{name,exact:true}).boundingBox()));
     assert.ok(room.x>board.x && Math.abs(room.y-board.y)<2);
     await shot('P64-Praesidium');
   }
   if(!before){
     const budget=await run('managedClub().budget');
     const book='match-fan:signing:book',cancel='match-fan:signing:cancel';
     await action(book);
     assert.equal(await run('managedClub().budget'),budget-25000);
     await run("matchOps.seasonFanAction('book','signing');true");
     assert.equal(await run('managedClub().budget'),budget-25000);
     await action(cancel);
     assert.equal(await run('managedClub().budget'),budget);
     await action(book);
     await run("runSeasonFanEvents('md');runSeasonFanEvents('md');true");
     assert.equal(await run('managedClub().budget'),budget+15000);
     assert.equal(await run("ensureSeasonEvents().booked.filter(x=>x.evId==='signing'&&x.status==='done').length"),1);
     await run('core.save()');
     await run('core.open(core.current)');
     assert.equal(await run("ensureSeasonEvents().booked.filter(x=>x.evId==='signing'&&x.status==='done').length"),1);
     await run('getClubPlayers().forEach(p=>{p.age=Math.max(22,p.age)});true');
     await go('office',3);
     await page.getByText('Für diese Zusage wird ein U21-Spieler im Kader benötigt.').waitFor();
     assert.equal(await page.locator('[data-action="office:board:youth"]').isDisabled(),true);
     for(const width of [320,375,390,430,480,1280]){
       await page.setViewportSize({width,height:844});
       const [board,room]=await Promise.all(['Präsidium','Kabine'].map(name=>page.getByRole('heading',{name,exact:true}).boundingBox()));
       if(width<610){
         assert.ok(room.y>board.y);
         assert.ok(Math.abs(room.x-board.x)<2);
       }else assert.ok(room.x>board.x && Math.abs(room.y-board.y)<2);
     }
     await page.setViewportSize({width:390,height:844});
     await shot('P64-Praesidium');
     await action('office:board:finance');
     assert.equal(await run('getBoardMeetingState().active.choice'),'finance');
     assert.equal(await run("startBoardMeeting('sport')"),false);
     await run('GameState.meta.tick+=4;reviewBoardMeeting();reviewBoardMeeting();true');
     assert.equal(await run('getBoardMeetingState().history.length'),1);
     assert.equal(await run('getBoardMeetingState().history[0].success'),true);
     await action('tab:4');
     await page.getByText(/Sportpresse: Zwischenbilanz/).first().click();
     await page.getByText(/Das Präsidium hat die vereinbarte Ausrichtung überprüft/).waitFor();
   }
 }
 if(stage==='release'){
   await go('start');await action('load');
   const slot=await run('core.current');
   const id='backup:'+slot;
   if(!before){
     assert.match(await page.locator('#dialog-body').innerText(),/Letzter JSON-Export · –/);
     const download=page.waitForEvent('download');
     await action(id);
     const saved=JSON.parse(fs.readFileSync(await (await download).path()));
     assert.equal(saved.version,'4.0.0');
     await page.getByText('JSON-Backup erstellt.').waitFor();
     const stamp=await run('core.slots().find(s=>s.id===core.current).lastBackup');
     assert.ok(Number.isFinite(Date.parse(stamp)));
     await page.reload();await go('start');await action('load');
     assert.equal(await run('core.slots()[0].lastBackup'),stamp);
     await action('open:'+slot);
     await page.locator('[data-route=home]').waitFor();
     assert.equal(await run('core.administration().backup'),stamp);
     await go('start');await action('load');await shot('P62-Speicher','#dialog');
     await page.locator('#dialog header button').click();
     await action('import');
     await page.getByText('Lokale Datenbank und Administration',{exact:true}).click();
     await page.getByText(/Installierte Paketarchive · 0 KB/).waitFor();
     await page.getByText(/Dauerhafter Browserspeicher bestätigt · (Ja|Nein|Unbekannt)/).waitFor();
     await page.locator('#dialog header button').click();
   }else await shot('P62-Speicher','#dialog');
   await run('probe.start()');
   await go('live');await action('match-control:toggle');
   await shot('P61-Vorspulen');
   if(!before){
     const skip=page.locator('[data-action="match-control:skip"]');
     assert.match(await skip.innerText(),/Bis zur Halbzeit/);
     await skip.click();
     assert.equal(await run('liveMatchState.phase'),'HALFTIME');
     await run("matchOps.control('half','none')");
     await action('match-control:toggle');
     assert.match(await skip.innerText(),/Bis zum Ende der regulären Spielzeit/);
     await shot('P61-Vorspulen-zweite-Halbzeit');
     await run("liveMatchState.etStage=1;liveMatchState.etBreak='start';liveMatchState.isPaused=true;queueMatchUpdate();true");
     await page.getByRole('button',{name:'Verlängerung starten'}).waitFor();
     assert.equal(await skip.count(),0);
     await action('match-control:toggle');
     assert.match(await skip.innerText(),/Bis zur Verlängerungspause/);
     await run("liveMatchState.etHalfDone=true;queueMatchUpdate();true");
     await page.getByRole('button',{name:'Bis zum Ende der Verlängerung'}).waitFor();
     await run("liveMatchState.etBreak='pens';liveMatchState.isPaused=true;queueMatchUpdate();true");
     await page.getByRole('button',{name:'Elfmeterschießen starten'}).waitFor();
     assert.equal(await skip.count(),0);
   }
 }
 if(stage==='knockout'){
   await run(`(()=>{
     for(let i=0;i<4;i++)advanceBreakWeek();
     ensureCompetitionsInitialized();coTrainerLineup();
     const ev=getPendingEvents().find(e=>e.type==='cup'&&e.user&&
       GameState.cups.comps[e.compId].type==='national'&&isDecisiveRound(GameState.cups.comps[e.compId].rounds[e.roundIdx]));
     if(!ev)throw Error('Kein nationaler K.-o.-Termin');
     startLiveSession({mode:'cup',cupEv:ev});liveMatchState.autoPause=false;
     return true;
   })()`);
   await go('live');await action('match-control:toggle');await action('match-control:skip');
   await run("matchOps.control('half','none')");await action('match-control:toggle');
   // Seed a tied score at the two decision boundaries and let the match engine handle them.
   await run("const s=liveMatchState;s.userMatch.homeGoals=s.userMatch.awayGoals=0;s.minute=90;s.stoppageElapsed=s.stoppage2;true");
   await action('match-control:skip');
   await page.getByRole('button',{name:'Verlängerung starten'}).waitFor();
   await action('match-control:toggle');await action('match-control:skip');
   await page.getByRole('button',{name:'Verlängerung fortsetzen'}).waitFor();
   assert.equal(await run('liveMatchState.minute'),105);
   await action('match-control:toggle');
   await run("const s=liveMatchState;s.userMatch.homeGoals=s.userMatch.awayGoals=0;s.minute=120;true");
   await action('match-control:skip');await page.getByRole('button',{name:'Elfmeterschießen starten'}).waitFor();
   await action('match-control:toggle');await action('match-control:skip');
   const outcome=await run('({phase:liveMatchState.phase, winner:liveMatchState.userMatch.winnerId,pens:liveMatchState.userMatch.pens})');
   assert.equal(outcome.phase,'FULLTIME');assert.ok(outcome.winner);assert.match(outcome.pens,/^\d+:\d+$/);
   const reports=await run('GameState.matchReports.length');
   await page.locator('[data-action="match-control:toggle"]').evaluate(button=>{button.click();button.click()});
   assert.equal(await run('GameState.matchReports.length'),reports+1);
   await run('core.save()');await run('core.open(core.current)');
   assert.equal(await run('GameState.matchReports.length'),reports+1);
   console.log(outcome);
 }
 if(stage==='formation-editor'){
   await go('tactics');await action('formation-edit');
   const dialog=page.locator('#dialog'), form=dialog.locator('.formation-editor');
   const goalkeeper=form.locator('.formation-marker[data-slot="0"]');
   const player=form.locator('.formation-marker[data-slot="9"]');
   const initial=await player.evaluate(node=>[node.style.left,node.style.top]);
   const initialKeeper=await goalkeeper.evaluate(node=>[node.style.left,node.style.top]);
   assert.equal(await goalkeeper.isDisabled(),true);
   await form.getByLabel('Formationsname').fill('Kontrollformation');
   await player.press('ArrowLeft');
   const changed=await player.evaluate(node=>[node.style.left,node.style.top]);
   assert.notDeepEqual(initial,changed);
   await form.getByRole('button',{name:'Speichern',exact:true}).click();
   await dialog.waitFor({state:'hidden'});
   await run('core.save()');await page.reload();await go('start');await action('continue');
   await page.waitForSelector('[data-route=home] .club-hero');
   await go('tactics');await action('formation-edit');
   assert.equal(await form.getByLabel('Formationsname').inputValue(),'Kontrollformation');
   assert.deepEqual(await player.evaluate(node=>[node.style.left,node.style.top]),changed);
   assert.deepEqual(await goalkeeper.evaluate(node=>[node.style.left,node.style.top]),initialKeeper);
   await form.getByLabel('Formationsname').fill('Verwerfen');
   await player.press('ArrowUp');await form.getByRole('button',{name:'Abbrechen',exact:true}).click();
   await action('formation-edit');
   assert.equal(await form.getByLabel('Formationsname').inputValue(),'Kontrollformation');
   assert.deepEqual(await player.evaluate(node=>[node.style.left,node.style.top]),changed);
 }
 if(stage==='followup'){
   await go('finance');
   if(before)await shot('Nachpruefung-Finanzen');
   if(!before){
     const rows=await run('clubOps.finance().plan');
     assert.equal(await page.locator('#content details').count(),6);
     await page.locator('#content details summary').first().click();
     const open=page.locator('#content details[open]');
     for(const label of ['TV und Merchandising','Spieltagskosten','Kreditraten und Sollzinsen','Voraussichtlicher Kontostand'])
       await open.getByText(label,{exact:true}).waitFor();
     await shot('Nachpruefung-Finanzen');
     for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[480,960],[1280,720],[1440,900],[1920,1080]]){
       await page.setViewportSize({width,height});
       assert.ok(await open.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Financial detail at '+width);
     }
     await page.setViewportSize({width:390,height:844});
     for(const scenario of rows)for(const y of scenario)
       assert.equal(y.net,Math.round(y.tickets+y.sponsors+y.tvAndMerch-y.fixed-y.matchCosts-y.debtService));
     await go('start');
     await action('load');
     await page.getByText(/Lokal erstellt/).waitFor();
     const initial=await run('core.slots().length');
     const saved=await run('serializeGameState()');
     const picker=page.locator('input[data-import=save]');
     await picker.setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{')});
     await page.getByText('Import abgebrochen.',{exact:true}).waitFor();
     assert.equal(await run('core.slots().length'),initial);
     await picker.setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(saved)});
     await page.getByText(/Importierte Kopie/).waitFor();
     const copy=await run("core.slots().find(s=>s.origin==='copy').id");
     assert.notEqual(copy,await run('core.current'));
     assert.equal(await run('storeGet(slotKey('+JSON.stringify(copy)+'))'),saved);
     await action('open:'+copy);
     await page.locator('[data-route=home]').waitFor();
     await run('core.save()');
     await page.reload();
     await go('start');
     await action('load');
     await page.getByText(/Importierte Kopie/).waitFor();
     await page.getByText(/Lokal erstellt/).waitFor();
     await action('open:'+copy);
     await page.locator('[data-route=home]').waitFor();
     await go('settings');await action('import');
     await page.locator('input[data-import=sound]').setInputFiles(process.env.WARNING_FIXTURE);
     await page.getByText(/installiert|Vorgang abgebrochen/).first().waitFor();
     const activeWarnings=await run("core.packages().find(p=>p.key==='sound').warnings");
     assert.equal(activeWarnings.length,3);
     await page.getByText(/nicht automatisch verwendete Zuordnungen/).click({timeout:3000});
     await page.getByText('neutral-unsupported: Ereignis oder Kategorie wird nicht unterstützt').waitFor();
     await page.getByText('neutral-excluded: ausgeschlossen').waitFor();
     assert.equal(await run("isSupportedPackageSound(PackageStore.get('sound').data.sounds.find(s=>s.id==='neutral-excluded'))"),false);
     await page.locator('#dialog header button').click();
     await action('import');
     await page.getByText('3 nicht automatisch verwendete Zuordnungen').waitFor();
     await page.locator('#dialog header button').click();
   }
   await run('probe.start()');
   await go('live');await action('match-control:toggle');
   if(!before)await action('match-control:auto-pause');
   await run("showLiveInAppAlert({title:'Spieler verletzt',minute:'12',headline:'Testspieler muss raus',detail:'Diagnose und Wechselhinweis'});triggerLiveInterruption('VERLETZUNG');queueMatchUpdate();true");
   await shot('Nachpruefung-Verletzung');
   if(!before){
     await page.getByRole('alert').getByText('Diagnose und Wechselhinweis').waitFor();
     assert.equal(await run('liveMatchState.isPaused'),true);
     await action('match-control:alert');
     assert.equal(await run('liveMatchState.isPaused'),true);
     await action('match-control:toggle');
     assert.equal(await run('liveMatchState.isPaused'),false);
     await action('match-control:auto-pause');
     await run("showLiveInAppAlert({title:'Platzverweis',minute:'15',headline:'Rote Karte',detail:'Sperre und Grund'});triggerLiveInterruption('PLATZVERWEIS');queueMatchUpdate();true");
     await page.getByRole('alert').getByText('Sperre und Grund').waitFor();
     assert.equal(await run('liveMatchState.isPaused'),false);
     await action('match-control:alert');
     assert.equal(await run('liveMatchState.inAppAlert'),null);
   }
 }
 if(stage==='scout-link'){
   const name=await run(`(()=>{
     const watched=GameState.players.find(p=>p.clubId!==GameState.activeClubId);
     ensureScouting().shortlists[GameState.activeClubId]=[watched.id];
     return watched.name;
   })()`);
   await go('market',5);
   await go('academy',2);
   await shot('P60');
   assert.equal(await page.locator('#content').getByText(name,{exact:true}).count(),before?1:0);
   if(!before){
     await page.getByRole('link',{name:'Zur Beobachtungsliste',exact:true}).click();
     await page.getByRole('button',{name:'Beobachtung',pressed:true}).waitFor();
     await page.locator('#content tbody').getByText(name,{exact:true}).waitFor();
   }
 }
 if(stage==='injury'){
   const data=await run(`(async()=>{
     probe.start();
     matchOps.control('toggle');
     const state=liveMatchState, id=GameState.tactics.lineup[3];
     const injured=playerById(id);
     const due=registerLiveInjury(injured,INJURY_REASONS[0]);
     for(let step=0;step<12&&liveMatchState;step++){
       if(liveMatchState.phase==='HALFTIME'){matchOps.control('half','none');matchOps.control('toggle');}
       else if(liveMatchState.phase==='FULLTIME')matchOps.control('toggle');
       else matchOps.control('skip');
     }
     if(liveMatchState)throw Error('Live-Spiel nicht abgeschlossen');
     await core.save();
     await core.open(core.current);
     return {due,persisted:playerById(id).injuredMatches,
       out:!GameState.tactics.lineup.includes(id),
       notices:GameState.inbox.filter(m=>m.title==='Verletzung: '+injured.name).length};
   })()`);
   assert.ok(data.due>=3);
   assert.equal(data.persisted,data.due);
   assert.equal(data.out,true);
   assert.equal(data.notices,1);
   console.log(JSON.stringify(data));
 }
 if(stage==='season-boundary'){
   const data=await run(`(async()=>{
     const club=managedClub(), startLeague=club.leagueId;
     const lower=Object.values(GameState.leagues).find(l=>l.country==='DE'&&l.tier===2);
     const challenger=Object.values(GameState.clubs).find(club=>club.leagueId===lower.id&&!club.reserve).id;
     for(const schedule of Object.values(GameState.schedule)){
       for(const day of schedule.matchdays){
         for(const match of day.matches){
           const homeWin=match.awayId===club.id||match.homeId===challenger;
           const awayWin=match.homeId===club.id||match.awayId===challenger;
           match.homeGoals=homeWin?3:awayWin?0:1;
           match.awayGoals=awayWin?3:homeWin?0:1;
         }
         day.played=true;
       }
     }
     GameState.catchUps=[];
     Object.assign(GameState.meta,{phase:'season',currentDate:'2027-06-30',matchday:getLeagueTotalMatchdays(startLeague)+1});
     const [a,b,expiring]=getClubPlayers();
     a.contractUntil=b.contractUntil=2029;
     expiring.contractUntil=2027;
     setCaptain(a.id);setCaptain(b.id);setCaptain(a.id);
     const priorHistory=JSON.stringify(ensureCaptain().history);
     finishSeasonAndAdvance();
     const repeated=finishSeasonAndAdvance();
     await core.save();
     await core.open(core.current);
     return {season:GameState.meta.season,repeated,relegated:managedClub().leagueId===lower.id,
       promoted:GameState.clubs[challenger].leagueId===startLeague,
       contractExpired:playerById(expiring.id)?.clubId==='free',
       captain:ensureCaptain().captainId===a.id,history:JSON.stringify(ensureCaptain().history)===priorHistory};
   })()`);
   assert.deepEqual(data,{season:'2027/28',repeated:false,relegated:true,promoted:true,contractExpired:true,captain:true,history:true});
   console.log(JSON.stringify(data));
 }
 if(stage==='player-ids'){
   const data=await run(`(async()=>{
     const clock=Date.now, random=Math.random;
     const generate=()=>{
       const club=managedClub();
       Date.now=()=>1783339200000;
       Math.random=()=>0.125;
       try{return createGeneratedPlayer(club.id,'IV',7,2028,true);}
       finally{Date.now=clock;Math.random=random;}
     };
     const first=generate();
     appendIndexedPlayer(first);
     await core.save();
     await core.open(core.current);
     const second=generate();
     appendIndexedPlayer(second);
     const copies=GameState.players.filter(p=>p.id===first.id).length;
     await core.save();
     let loadError='';
     try{await core.open(core.current);}
     catch(error){loadError=error.message;}
     return {copies,first:first.id,second:second.id,loadError,
       secondLoaded:!loadError&&GameState.players.some(p=>p.id===second.id),
       sameRating:first.rating===second.rating,sameAge:first.age===second.age};
   })()`);
   if(before){
     assert.equal(data.copies,2);
     assert.equal(data.first,data.second);
     assert.equal(data.secondLoaded,false);
     assert.match(data.loadError,/Spielstand konnte nicht geladen werden/);
   }else{
     assert.equal(data.copies,1);
     assert.notEqual(data.first,data.second);
     assert.equal(data.secondLoaded,true);
     assert.equal(data.loadError,'');
   }
   assert.deepEqual([data.sameRating,data.sameAge],[true,true]);
   console.log(JSON.stringify(data));
 }
 if(stage==='live-pair'){
   await run(`probe.start();liveMatchState.tickerLog=Array.from({length:14},(_,i)=>({
     minLabel:String(45-i),side:'system',type:'phase',text:'Szene '+(14-i)
   }));true`);
   await go('live');
   assert.equal(await page.locator('.real-ticker li').count(),before?14:8);
   assert.equal(await page.locator('.team-pitch').count(),0);
   await shot('P51');
   await action('tab:3');
   assert.equal(await page.locator('.real-ticker li').count(),14);
 }
 if(stage==='diagnostics'){
   assert.equal(engine,'chromium');
   const cdp=await ctx.newCDPSession(page);
   const usage=async()=>{
     await cdp.send('HeapProfiler.collectGarbage');
     const dom=await cdp.send('Memory.getDOMCounters');
     const heap=await cdp.send('Runtime.getHeapUsage');
     return {dom,heap:heap.usedSize};
   };
   await go('market',3);
   const open=page.locator('.player-name').first(), close=page.locator('#dialog header button');
   const openAndClose=async()=>{await open.click();await close.click();};
   for(let i=0;i<2;i++)await openAndClose();
   const first=await usage(), samples=[];
   for(let i=0;i<12;i++){
     const now=performance.now();
     await openAndClose();
     samples.push(performance.now()-now);
   }
   samples.sort((a,b)=>a-b);
   const last=await usage();
   await go('stadium');
   await action('club:stadium-view:');
   const frames=await page.locator('.stadium-viewer canvas').evaluate(async canvas=>{
     const buttons=canvas.closest('.stadium-viewer').querySelector('[data-turn="1"]');
     const elapsed=[];
     for(let i=0;i<15;i++){
       const start=performance.now();
       buttons.click();
       await new Promise(resolve=>requestAnimationFrame(resolve));
       elapsed.push(performance.now()-start);
     }
     return elapsed.sort((a,b)=>a-b);
   });
   await close.click();
   console.log(JSON.stringify({profileDialogMs:samples[6],first,last,stadiumFrameMs:frames[7]}));
 }
 if(stage==='perf-archive'){
   const setup=await run(`(()=>{
     for(let i=0;i<64;i++){
       const ids=Object.keys(GameState.clubs);
       GameState.matchReports.push({
         key:'fixture:'+i,label:'Archivspiel '+i,date:'2027-01-03',
         match:{homeId:ids[0],awayId:ids[1],homeGoals:1,awayGoals:0},
         highlights:Array.from({length:18},(_,j)=>({type:'goal',text:'Szene '+j,min:j*5})),
         stats:{homeShots:6,awayShots:4}
       });
     }
     return GameState.matchReports.length;
   })()`);
   const measurements=await page.evaluate(async()=>{
     const {matchPage}=await import('./match.js');
     const results={};
     for(const tab of ['Spielanalyse','Spielverlauf','Spielerbewertungen']){
       const samples=[];
       for(let i=0;i<11;i++){
         const now=performance.now(), markup=matchPage('report',tab);
         if(!markup.includes('Archivspiel 63'))throw Error('Missing archived match');
         samples.push(performance.now()-now);
       }
       samples.sort((a,b)=>a-b);
       results[tab]={median:samples[5],max:samples[10]};
     }
     return results;
   });
   console.log(JSON.stringify({reports:setup,measurements}));
 }
 if(stage==='perf-live'){
   await run('probe.start()');
   const result=await page.evaluate(async()=>{
     const {matchPage}=await import('./match.js'), results={};
     for(const tab of ['Live-Ticker','Aufstellungen','Statistik','Spielverlauf']){
       for(let i=0;i<5;i++)matchPage('live',tab);
       const samples=[];
       for(let i=0;i<150;i++){
         const now=performance.now();
         matchPage('live',tab);samples.push(performance.now()-now);
       }
       samples.sort((a,b)=>a-b);
       results[tab]={median:samples[75],p95:samples[142]};
     }
     return results;
   });
   console.log(JSON.stringify(result));
 }
 if(stage==='C'){
   await run("core.preference('dashboard',{order:['tasks','news','next','table'],compact:false})");
   await go('home');await shot('P28-P32');
   if(!before){
     assert.equal(await page.locator('[data-action=layout],[data-action=team-layout]').count(),0);
     assert.equal(await page.locator('#content h2').first().innerText(),'Nächstes Spiel');
     assert.equal(await page.locator('#content .match .duel [role=img]').count(),2);
     const shortcut=page.locator('.shortcuts:not(.metrics) a[href="#market"]');
     for(const width of [320,375,390,430,480]){
       await page.setViewportSize({width,height:844});
       const lines=await shortcut.evaluate(link=>{
         const text=[...link.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());
         if(!text)return 0;
         const range=document.createRange();
         range.selectNodeContents(text);
         return range.getClientRects().length;
       });
       assert.equal(lines,1,'Transfers at '+width+' CSS pixels');
     }
     await page.setViewportSize({width:390,height:844});

   }
   await go('training');await shot('P31');
   assert.equal(await page.locator('[data-team^="unit:"]').count(),0);
   await action('tab:1');
   await page.locator('[data-team="train:mode"]').selectOption('manual');
   const am=page.locator('[data-team="unit:1-am"]');
   await am.selectOption({index:2});
   const expected=await am.inputValue();
   await page.locator('[data-team="train:mode"]').selectOption('co');
   await page.locator('[data-team="train:mode"]').selectOption('manual');
   assert.equal(await am.inputValue(),expected);
   await run('core.save()');
   await page.reload();await go('start');await action('continue');await page.locator('[data-route=home]').waitFor();await go('training');
   await action('tab:1');assert.equal(await am.inputValue(),expected);
   await go('calendar');
   await shot('P48');
   if(!before)assert.equal(await page.locator('.month-grid').count(),0);
   await action('tab:1');
   await action('match-month:1');
   await page.locator('.month-grid button[data-action^="match-day:"]').first().click();
   await page.locator('#dialog[open]').waitFor();
   await page.locator('#dialog header button').click();
   await go('academy');
   await shot('P49');
   if(!before){
     assert.equal(await page.locator('[data-action^="club:youth-profile:"]').count(),0);
     await action('tab:1');
     assert.ok(await page.locator('[data-action^="club:youth-profile:"]').count()>0);
     assert.equal(await page.locator('[data-action="club:youth-scout:"]').count(),0);
     await run('managedClub().budget=249999;true');
     await action('tab:3');
     assert.equal(await page.locator('[data-action="club:youth-scout:"]').isDisabled(),true);
     await page.getByText('Für die Talentsichtung fehlen Mittel.',{exact:false}).waitFor();
     await run('managedClub().budget=250000;true');
     await action('tab:3');
     const size=await run('GameState.youthAcademy.players.length');
     await action('club:youth-scout:');
     assert.equal(await run('managedClub().budget'),0);
     assert.equal(await run('GameState.youthAcademy.players.length'),size+2);
     await page.waitForTimeout(425);
     await run('managedClub().budget=500000;true');
     await action('tab:3');
     await page.evaluate(()=>{
       for(let i=0;i<2;i++)document.querySelector('[data-action="club:youth-scout:"]').click();
     });
     assert.equal(await run('managedClub().budget'),250000);
     assert.equal(await run('GameState.youthAcademy.players.length'),size+4);
     await run('populateYouthRoster(20);managedClub().budget=250000;true');
     await action('tab:3');
     await page.getByText('Der Jugendkader ist voll.',{exact:false}).waitFor();
   }
   await go('sponsor',2);await shot('P50');
   if(!before)assert.equal(await page.locator('[data-action^="club:sponsor:"]').count(),0);
 }
 if(stage==='D'){
   await page.setViewportSize({width:320,height:780});
   await go('home');
   if(engine==='chromium')await page.screenshot({path:__dirname+'/screens/P41-P42-'+(before?'vor':'nach')+'.jpg',quality:86});
   if(!before){
     assert.ok(await page.locator('.dock').evaluate(el=>!getComputedStyle(el).backgroundColor.startsWith('rgba(')));
     assert.ok(await page.getByText('Aktuelle Nachrichten',{exact:true}).evaluate(el=>el.scrollWidth===el.clientWidth));
   }
   await go('tactics');
   await page.setViewportSize({width:320,height:780});
   await shot('P33','.team-workspace');
   if(!before)assert.match(await page.locator('.reserve-player small').first().innerText(),/ · \d,\d/);
   await go('market',3);await shot('P34');
   await go('academy');
   const old=await run('ensureNlz().level');
   const budget=await run('managedClub().budget');
   const cost=await run('getNlzInfo(ensureNlz().level+1).cost');
   await action('club:nlz:');
   await shot('P30');
   if(!before){
     await page.getByText('Zielstufe',{exact:true}).waitFor();
     assert.equal(await page.locator('[data-action="club:nlz:"]').count(),0);
     assert.equal(await run('managedClub().budget'),budget-cost);
     const finish=await run('ensureNlz().build.doneISO');
     await run(`processNlz('${finish}','${finish}');processNlz('${finish}','${finish}');true`);
     await action('tab:0');
     assert.equal(await run('ensureNlz().level'),old+1);
     assert.equal(await run('GameState.inbox.filter(m=>m.title.startsWith("NLZ fertig")).length'),1);
     await page.getByRole('button',{name:'Ausbau prüfen'}).waitFor();
     const history=await run(`(()=>{
       const ids=getClubPlayers().slice(0,2).map(p=>p.id);
       setCaptain(ids[0]);const a=ensureCaptain().history.length;
       setCaptain(ids[1]);setCaptain(ids[0]);setCaptain(ids[0]);
       return ensureCaptain().history.length-a;
     })()`);
     assert.equal(history,2);
     await go("tactics");await check();
   }
   await run('probe.start()');await go('live');await action('match-control:toggle');
   await action('tab:1');
   await page.locator('[data-action^="match-pick:bench:"]').first().waitFor();
   for(let i=0;i<5;i++){
     await action('match-pick:pitch:'+(i+1));await action('match-pick:bench:'+i);await action('match-sub');
     await page.getByText((i+1)+' / 5 Wechsel',{exact:true}).waitFor();
     if(!before)assert.equal(await page.locator('.reserve-empty').count(),i+1);
   }
   await shot('P35','.live-reserves');
   if(!before){
     assert.equal(await page.locator('.live-reserves > *').count(),10);
     assert.equal(await page.locator('[data-action="match-sub"]').isDisabled(),true);
     assert.ok(await page.locator('.reserve-empty').first().evaluate(el=>el.clientHeight<60&&el.scrollWidth<=el.clientWidth));
   }
 }
 if(stage==='B'){
   const data=await run(`(()=>{
     const id=GameState.clubs[GameState.activeClubId].leagueId;
     const days=GameState.schedule[id].matchdays;
     for(const day of days.slice(0,2))for(const m of day.matches)Object.assign(m,{homeGoals:1,awayGoals:0});
     const m=days[1].matches[0];
     GameState.matchReports.push({key:'L:'+id+':'+days[1].matchday+':0',match:{...m},date:days[1].date,highlights:[
       {min:23,type:'goal',text:'Tor Testspieler'},{min:42,type:'card-yellow',text:'Gelbe Karte Demo'},
       {min:60,type:'sub',text:'Wechsel Testspieler'}]});
     const report=GameState.matchReports.at(-1);
     GameState.matchReports.push({...report,date:'2025-08-16',isCatchUp:true,highlights:[{type:'goal',text:'Fremde Saison'}]});
     const other=Object.values(GameState.leagues).find(l=>l.id!==id);
     other.name=GameState.leagues[id].name;
     return {id,other:other.id};
   })()`);
   await go('league');
   await shot('P29', '#content');
   if(!before){
     assert.equal(await page.locator('#content table').count(),0);
     await action('tab:2');
     const round=page.locator('[data-match-change=day]');
     assert.equal(await round.inputValue(),'2');
     await round.selectOption('4');
     await action('tab:3');
     assert.equal(await round.inputValue(),'1');
     await shot('P40');
     await page.locator('[data-action^="match-result:"]').first().click();
     const report=page.locator('#dialog-body');
     for(const title of ['Tor Testspieler','Gelbe Karte Demo','Wechsel Testspieler'])await report.getByText(title,{exact:false}).waitFor();
     await page.locator('#dialog header button').click();
     await action('tab:2');
     assert.equal(await round.inputValue(),'4');
     await action('tab:1');
     const selector=page.locator('[data-match-change=competition]');
     const names=await selector.locator('option').evaluateAll((options,ids)=>options.filter(o=>ids.includes(o.value)).map(o=>o.textContent),[data.id,data.other]);
     assert.equal(new Set(names).size,2);
     await selector.selectOption(data.other);
     await selector.selectOption(data.id);
     await page.locator('[data-action^="match-club:"]').first().click();
     assert.ok(await report.locator('tr').count()>1);
   }else{
     await action('tab:3');await shot('P40');
   }
 }
 if(stage==='A'){
   await go('market',5);
   await go('home');
   await page.getByRole('button',{name:/Vertr.*Saisonende/}).first().click();
   await page.getByRole('heading',{name:'Spielerverträge'}).waitFor();
   await go('home');
   await page.getByRole('button',{name:/Kein Co-Trainer/}).first().click();
   assert.equal(await page.locator('.tabs [aria-pressed=true]').innerText(),'Personal');
   await go('academy',3);
   await go('home');
   await page.getByRole('link',{name:'Scouting',exact:true}).click();
   await page.getByRole('button',{name:'Scouting',exact:true,pressed:true}).waitFor();
   await action('tab:0');
   await page.getByRole('link',{name:'Personalverwaltung'}).click();
   assert.equal(await page.locator('.tabs [aria-pressed=true]').innerText(),'Personal');
   await action('tab:0');
   await action('club:page:1');
   await page.locator('tbody [data-action^="club:player:"]').first().click();
   await page.getByRole('button',{name:'Auf Merkliste setzen',exact:true}).click();
   await page.locator('#dialog header button').click();
   await action('tab:1');
   assert.equal(await page.locator('tbody tr').count(),1);
   const amounts=await run(`[0,1,40,41].map(n=>{
     const list=GameState.players.filter(p=>p.clubId!==GameState.activeClubId).slice(0,n).map(p=>p.id);
     ensureScouting().shortlists[GameState.activeClubId]=list;
     const m=clubOps.market({mode:'Beobachtung',watch:true,page:100});
     return [m.total,m.page,m.players.length];
   })`);
   assert.deepEqual(amounts,[[0,0,0],[1,0,1],[30,0,30],[30,0,30]]);
   const large=await run("clubOps.market({mode:'Spielersuche',scope:'all',page:9999})");
   assert.equal(large.page,Math.ceil(large.total/40)-1);
   assert.ok(large.players.length>0&&large.players.length<=40);
   const thresholds=await run(`(()=>{
     const players=GameState.players.filter(p=>p.clubId!==GameState.activeClubId).slice(0,41);
     const names=players.map(p=>p.name);
     try {
       return [0,1,40,41].map(n=>{
         players.forEach((p,i)=>{p.name=i<n?'Seitentest '+i:names[i];});
         const result=clubOps.market({mode:'Spielersuche',scope:'all',page:2,query:'Seitentest'});
         return [result.total,result.page,result.players.length];
       });
     }finally{players.forEach((p,i)=>{p.name=names[i];});}
   })()`);
   assert.deepEqual(thresholds,[[0,0,0],[1,0,1],[40,0,40],[41,1,1]]);
   await go('sponsor',1);
   await page.locator('[data-action^="club:sponsor:"]').first().click();
   await page.locator('[data-club-form=negotiation]').waitFor();
   const years=page.locator('[data-setting=club-nego-sp-years]');
   await years.selectOption({index:1});
   const expected=await years.inputValue();
   await go('finance');
   assert.equal(await page.locator('[data-club-form=negotiation]').count(),0);
   await go('sponsor',2);
   assert.equal(await years.inputValue(),expected);
   await action('club:cancel:');
   await go('finance');
   const creditAmount=page.locator('[data-setting="club-amount"]');
   const creditYears=page.locator('[data-setting="club-years"]');
   await creditAmount.selectOption({index:1});
   await creditYears.selectOption('4');
   const amount=await creditAmount.inputValue();
   await action('tab:1');
   assert.equal(await creditAmount.count(),0);
   await action('tab:0');
   assert.equal(await creditAmount.inputValue(),amount);
   assert.equal(await creditYears.inputValue(),'4');
   await action('club:credit:');
   assert.equal(await run('ensureCredit().active.amount'),Number(amount));
   assert.equal(await creditAmount.count(),0);
   await run('for(let n=0;n<4;n++)advanceBreakWeek();coTrainerLineup();true');
   await run("core.preference('weekPlan','always')");
   await run("core.preference('matchPrep','always')");
   await go('prep');
   await action('match-go:normal');
   await page.getByText('Wochenplanung abschließen',{exact:true}).waitFor();
   await page.waitForTimeout(450);await action('match-go:normal');
   await page.getByText('Zur Begegnung',{exact:true}).waitFor();
   await go('home');
   await page.waitForTimeout(450);
   await page.getByRole('button',{name:'Zur Begegnung',exact:true}).click();
   await page.locator('[data-route=live]').waitFor();
   assert.equal(await run('liveMatchState.phase'),'PREMATCH');
 }
 assert.deepEqual(errors,[]);
 console.log(engine,stage,before?'before':'after','OK');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
