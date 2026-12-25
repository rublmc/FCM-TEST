// Integration boundary. Only projections and commands leave this module.
const initialState = JSON.stringify(GameState);
let sessionSlot=null, activating=false, boot;
function initialize(){
    return boot ??= Promise.all([storeInit(),PackageStore.init()]).then(()=>{
        window.addEventListener('pagehide',flushPendingSaveOnHide);
        document.addEventListener('visibilitychange',()=>{
            if(document.hidden) flushPendingSaveOnHide();
        });
    });
}
function checked(ok){
    if(!ok) throw Error('Speichern fehlgeschlagen. Bitte freien Speicher prüfen.');
}
async function flush(){
    if(saveInFlight) await saveInFlight.promise;
    if(hasPendingSave()) checked(await saveGameNow());
    await storeFlush();
}
// Commit the slot and the active pointer together only after successful world initialization.
async function activate(id, draft){
    if(matchBusy()) throw Error('Bitte die aktuelle Begegnung abschließen.');
    if(activating) throw Error('Ladevorgang läuft.');
    await flush();
    const previous=GameState;
    activating=true;
    try{
        let text;
        if(draft){
            GameState=JSON.parse(initialState);
            const {db,key,manager,countries,country,club}=draft;
            useCareerDatabase(deepCopy(db),key);
            Object.assign(GameState.meta,{managerName:manager,playableCountries:countries,selectedCountry:country});
            resetCareerFields(club);
            text=encodeSaveState(GameState);
        }else text=storeGet(slotKey(id));
        GameState=JSON.parse(initialState);
        generatedPlayerCounter=0;
        REV_CALIB_RAW=false;
        natIndexCache=natVirtualStarKey=natSuperMap=starPosCache=CLUB_PLAYER_INDEX=aiStrCacheTick=null;
        natDutyCache.clear();aiStrCache.clear();aiFormationPick.clear();
        if(loadGame(text)===false) throw Error('Spielstand konnte nicht geladen werden.');
        initGameWorld();
        const snapshot=dashboard();
        checked(await saveSlotAtomic(id,serializeGameState(),GameState,{activate:true, origin:draft?'local':undefined}));
        sessionSlot=id;
        activeNegotiation=null;
        calendarFriendlyOffers=[];
        PackageAudio.stopAll();
        return snapshot;
    } catch(error){ GameState=previous; throw error; }
    finally {activating=false;}
}
function databases(){
    const choices=[{name:'Fiktive Fußballwelt',key:FICTIONAL_DB_ID,build:buildFictionalDatabase}];
    for(const p of PackageStore.all()) if(p.manifest.packageType==='database')
        choices.push({name:p.manifest.name,key:p.manifest.packageId,build:()=>p.data});
    const old=loadDatabaseSnapshot();
    if(old?.players?.length) choices.push({name:'Bisherige lokale Datenbank',key:'legacy-2026-27',build:()=>old});
    return choices;
}
function prepare(index){
    const {key,build}=databases()[index], db=build();
    const leagues=Object.values(db.leagues), clubs=Object.values(db.clubs);
    const countries=[...new Set(leagues.map(l=>l.country||'DE'))].sort((a,b)=>(TOP_COUNTRIES.indexOf(a)+1||99)-(TOP_COUNTRIES.indexOf(b)+1||99)||a.localeCompare(b));
    const ratings=new Map();
    for(const p of db.players){
        const r=ratings.get(p.clubId)||[0,0];r[0]+=p.rating;r[1]++;ratings.set(p.clubId,r);
    }
    return {
        countries:countries.map(id=>({id,label:COUNTRY_LABELS[id]||COUNTRY_NAMES[id]||id,top:TOP_COUNTRIES.includes(id)})),
        leagues:country=>leagues.filter(l=>(l.country||'DE')===country).sort((a,b)=>a.tier-b.tier).map(l=>({
            name:l.name,clubs:clubs.filter(c=>c.leagueId===l.id).map(c=>{
                const r=ratings.get(c.id);
                return {name:c.name,id:c.id,crest:clubCrestSource(c),budget:formatMoneyShort(c.budget),rating:r?(r[0]/r[1]).toFixed(1):'–'};
            })
        })),
        create(manager,allowed,country,club){
            manager=manager.replace(/[<>"'`&]/g,'').trim().slice(0,24);
            if(!manager||!allowed.includes(country)||!this.leagues(country).some(l=>l.clubs.some(c=>c.id===club)))throw Error('Bitte Manager und Verein prüfen.');
            return activate(createSlotId(),{db,key,manager,countries:allowed.length===countries.length?null:allowed,country,club});
        }
    };
}
function nextMatch(club){
    const g=GameState, id=club.id, fixtures=getUpcomingUserFixtures(1);
    if(['winter','preseason'].includes(g.meta.phase)){
        const br=getActiveBreak();
        for(const w of br.data.weeks){
            const b=w.booking;
            if(!w.completed&&b?.category==='friendly'&&!b.played)
                fixtures.push({date:getBreakFriendlyDateISO(br,w.week,b),opp:b.oppName,oppId:b.oppClubId||b.oppExtId,label:'Testspiel',isHome:true});
        }
    }
    const f=fixtures.sort((a,b)=>a.date.localeCompare(b.date))[0];
    if(!f)return null;
    const league=/^ST (\d+)$/.exec(f.label);
    const match=league?g.schedule[club.leagueId].matchdays.find(m=>m.matchday===+league[1])?.matches.find(m=>m.homeId===id||m.awayId===id):
        f.label.startsWith('Nachholspiel')?g.catchUps.find(x=>x.date===f.date&&(x.homeId===id||x.awayId===id)):
        getUserCupCalendarEntries().find(x=>x.date===f.date&&x.opp===f.opp)?.match;
    const other=f.oppId??(match?.homeId===id?match.awayId:match?.homeId);
    return {...f,label:league?g.leagues[club.leagueId].name+' · '+league[1]+'. Spieltag':f.label,
        date:formatGameDate(f.date,true),time:match?.kickoffTime,crest:clubCrestById(other,f.opp)};
}
function dashboard(){
    if(GameState.natCtx){
        const {clubs,meta,natCtx}=GameState;
        const c=clubs[natCtx.realClubId];
        return {name:natName(natCtx.me),league:natCtx.label,season:meta.season,
            day:'–',total:'–',date:formatGameDate(natCtx.date,true),crest:null,
            count:natCtx.squads[natCtx.me].length,budgetValue:c.budget,
            unread:getUnreadInboxCount(),messages:[],events:[],tasks:[]};
    }
    const g=GameState,c=g.clubs[g.activeClubId],cap=Number(c.stadium.capacity);
    const standings=computeLeagueStandings(c.leagueId),rank=standings.findIndex(r=>r.clubId===c.id);
    const first=Math.max(0,Math.min(rank-3,standings.length-7));
    return {
        name:c.name,manager:g.meta.managerName,league:g.leagues[c.leagueId].name,season:g.meta.season,
        day:g.meta.matchday,total:getLeagueTotalMatchdays(c.leagueId),date:formatGameDate(g.meta.currentDate,true),
        crest:clubCrestSource(c),count:getClubPlayers().length,budget:formatMoneyShort(c.budget),budgetValue:c.budget,
        stadium:{name:getStadiumDisplayName(c),capacity:cap,roof:Boolean(c.stadium.roof),standing:c.stadium.standing,rings:cap<12000?1:cap<30000?2:cap<60000?3:4,
            sides:cap<6000?1:cap<15000?2:4,image:PackageStore.image('stadiums',c.id)},
        next:nextMatch(c),lastResult:g.lastMatchReport?.match?fixtureProjection(g.lastMatchReport.match):null,rank:rank-first,table:standings.slice(first,first+7).map((r,i)=>[first+i+1,r.name,r.played,r.gf+':'+r.ga,r.points,clubCrestById(r.clubId,r.name)]),
        tasks:buildActionItems().map(t=>({text:t.text.replace(/<\/?strong>/g,''),target:t.goto||t.act,sub:t.sub,filter:t.filter,group:t.group})),
        unread:getUnreadInboxCount(),groups:INBOX_GROUPS,messages:g.inbox.map((m,index)=>({index,group:inboxGroupOf(m),title:m.title,text:m.text,date:m.date,read:m.read,action:m.action?.type})),
        events:getUpcomingOverview().map(e=>({date:formatGameDate(e.iso,true),iso:e.iso,text:e.text}))
    };
}
export const core={
    initialize,prepare,databases:()=>databases().map(d=>d.name),
    get current(){return sessionSlot},last:getActiveSlotId,slots:getSlotIndex,
    open:id=>activate(id),save:async()=>{if(sessionSlot)checked(await saveGameNow())},
    async remove(id){if(matchBusy())throw Error('Bitte die aktuelle Begegnung abschließen.');await flush();checked(await deleteSlot(id));if(id===sessionSlot){sessionSlot=null;GameState=JSON.parse(initialState)}},
    async export(id){
        if(matchBusy())throw Error('Bitte die aktuelle Begegnung abschließen.');
        await flush();
        if(!await exportSlotBackup(id))return false;
        const lastBackup=new Date().toISOString();
        checked(await queueSlotWrite(()=>{
            const list=getSlotIndex();
            const slot=list.find(item=>item.id===id);
            if(!slot)return true;
            slot.lastBackup=lastBackup;
            return storeSet(SLOT_INDEX_KEY,JSON.stringify(list));
        }));
        return true;
    },
    async import(file){if(matchBusy())throw Error('Bitte die aktuelle Begegnung abschließen.');await flush();return importSlotBackup(await file.text())},
    administration(){
        const db=loadDatabaseSnapshot();
        return {storage:storeModeLabel(),used:storeUsageKB(),lastSave:GameState.meta.lastAutosave,
            persisted:FCMStore.persisted,backup:getSlotIndex().find(s=>s.id===sessionSlot)?.lastBackup||GameState.meta.lastFileBackup,
            clubs:Object.keys(GameState.clubs).length,players:GameState.players.length,
            leagues:Object.keys(GameState.leagues).length,legacy:db?.players.length||0};
    },
    async importLeague(file){
        if(matchBusy())throw Error('Bitte die aktuelle Begegnung abschließen.');
        await initialize();
        if(file.size>40*1024*1024)throw Error('Das Länderpaket ist zu groß.');
        const pkg=JSON.parse(await file.text(),(key,value)=>{
            if(key==='__proto__')throw Error('Ungültiger Schlüssel im Länderpaket.');
            return value;
        });
        if(pkg?.type!=='LEAGUE_PACK')throw Error('Datei ist kein ursprüngliches Länderpaket.');
        const problems=validateDataPackage(pkg);
        if(problems.length)throw Error(problems.slice(0,5).join(' '));
        const legacy=loadDatabaseSnapshot()||{leagues:{},clubs:{},players:[],updates:[]};
        const next=mergePackIntoDb(legacy,pkg);
        for(const club of Object.values(next.clubs)){
            if(!Object.hasOwn(next.leagues,club.leagueId))throw Error('Liga für '+club.name+' fehlt in der lokalen Datenbank.');
        }
        for(const player of next.players){
            if(player.clubId!=='free'&&!Object.hasOwn(next.clubs,player.clubId))throw Error('Verein für '+player.name+' fehlt in der lokalen Datenbank.');
        }
        if(!next.players.length||!Object.keys(next.clubs).length)throw Error('Zuerst ein vollständiges Länderpaket importieren.');
        checked(await saveDatabaseSnapshot(next));
        return next.players.length;
    },
    async resetLocalCareers(){
        if(!FCM_TEST_MODE||matchBusy()||activating)throw Error('Zurücksetzen ist momentan nicht verfügbar.');
        await flush();
        const keys=[...getSlotIndex().map(s=>slotKey(s.id)),SLOT_INDEX_KEY,ACTIVE_SLOT_KEY,DB_STORAGE_KEY];
        checked(await storeSetMany(keys.map(key=>[key,null])));
        PackageAudio.stopAll(true);
        SoundFX.stopAmbience();
        sessionSlot=null;
        activeNegotiation=null;
        GameState=JSON.parse(initialState);
    },
    packages:()=>PackageStore.all().map(p=>({name:p.manifest.name,key:p.key,version:p.manifest.version,size:p.size,warnings:[...(p.warnings||[])]})),
    install:(file,type)=>PackageStore.install(file,type),removePackage:key=>PackageStore.remove(key),
    download(key){const p=PackageStore.get(key);PackageStore.download(new Blob([p.archive],{type:'application/zip'}),p.archiveName)},
    profile:getSettings, awake:applyWakeLock, categories:PACKAGE_AUDIO_CATEGORIES, audio:PackageAudio.settings,
    async preference(key,val){
        if(key==='stadiumCrossfade'){
            val=Number(val);
            if(![0,220,400].includes(val))throw Error('Ungültiger Stadion-Crossfade.');
        }
        const settings=getSettings();settings[key]=val;
        checked(await storeSet(SETTINGS_KEY,JSON.stringify(settings)));
        if(key==='sound')SoundFX.onSettingChanged(val);
        if(key==='wakeLock')await applyWakeLock();
        if(key==='packageAudio'){PackageAudio.stopAll(true);SoundFX.stopAmbience();SoundFX.syncAmbience();}
        if(key==='stadiumCrossfade'){
            PackageAudio.syncAmbience(null,false);
            SoundFX.syncAmbience();
        }
    },
    snapshot:()=>sessionSlot?dashboard():null,
    clearRead(){
        if(!sessionSlot||matchBusy())return;
        GameState.inbox=GameState.inbox.filter(m=>!m.read);
        saveGame();
    },
    read(index){if(!sessionSlot)return;GameState.inbox.forEach((m,i)=>{if(index===i||index===-1)m.read=true});saveGame()}
};
