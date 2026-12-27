const assert = require('node:assert/strict');
const fs = require('node:fs');
const {chromium,webkit} = require('playwright');
const root = new URL('../../', 'file://' + __filename);
const engine = process.argv[2] || 'chromium';
const base = process.env.BASE || 'http://127.0.0.1:4182/';
const original = fs.readFileSync(process.env.FCM_DB_202);
const unified = fs.readFileSync(process.env.FCM_DB_203);
const backup = fs.readFileSync(process.env.FCM_SAVE_410,'utf8');

const hook = `
export const qa = {
    database(bytes){
        const at=performance.now();
        return core.install(new File([Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))],'local-database.zip'),'database')
            .then(p=>({version:p.manifest.version,players:p.data.players.length,split:Boolean(p.data.worldRosters),ms:Math.round(performance.now()-at)}));
    },
    installed(){return PackageStore.get('database:fcm27-2026-27').manifest.version;},
    async rejectDuplicate(){
        const p=PackageStore.get('database:fcm27-2026-27');
        const data={...p.data,players:[...p.data.players,p.data.players[0]]};
        try{
            await core.install(PackageZip.createStored({'manifest.json':JSON.stringify(p.manifest),'database.json':JSON.stringify(data)}),'database');
            return false;
        }catch(e){return /doppelte ID/.test(e.message)&&this.installed()===p.manifest.version;}
    },
    async open(text){
        const before=readSavedState(JSON.parse(text).save);
        const id=await core.import(new File([text],'local-reference.json'));
        if(!id)throw Error('Backup konnte nicht importiert werden.');
        const at=performance.now();
        await core.open(id);
        const current=GameState;
        const byId=new Map(current.players.map(p=>[p.id,p]));
        const changes=before.players.filter(p=>{
            const q=byId.get(p.id);
            return !q||['clubId','pos','age','rating','salary','contractUntil','loanFrom'].some(k=>p[k]!==q[k]);
        }).length;
        return {id,before:before.players.length,players:current.players.length,
            stablePlayers:changes===0,stableClub:before.activeClubId===current.activeClubId,
            stableCalendar:JSON.stringify(before.schedule)===JSON.stringify(current.schedule),
            stableCups:JSON.stringify(before.cups)===JSON.stringify(current.cups),
            stableTactics:JSON.stringify(before.tactics)===JSON.stringify(current.tactics),
            stableFinance:JSON.stringify(before.finance)===JSON.stringify(current.finance),
            ms:Math.round(performance.now()-at),...this.snapshot()};
    },
    async create(){
        const at=performance.now();
        const d=core.prepare(1);
        await d.create('QA 4101',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
        return {...this.snapshot(),ms:Math.round(performance.now()-at)};
    },
    snapshot(){
        const canonical='row_dk_br_ndby_if';
        const roster=getClubPlayers(canonical);
        const historical=Object.values(GameState.cups?.extClubs||{}).find(c=>c.name==='Brøndby IF');
        const saved=serializeGameState();
        return {roster:roster.length,alias:historical?competitionClub(historical.id).players.length:null,
            players:GameState.players.length,world:Object.keys(GameState.worldClubs).length,
            leagues:Object.keys(GameState.leagues).length,saveBytes:new TextEncoder().encode(saved).byteLength,
            research:roster.filter(p=>p.research).length,unique:new Set(GameState.players.map(p=>p.id)).size};
    },
    async reopen(id){
        const idSet=getClubPlayers('row_dk_br_ndby_if').map(p=>[p.id,p.nat,p.birthday,p.research]);
        await core.open(id);
        const after=getClubPlayers('row_dk_br_ndby_if').map(p=>[p.id,p.nat,p.birthday,p.research]);
        return {...this.snapshot(),stableResearch:JSON.stringify(idSet)===JSON.stringify(after)};
    },
    flags(){
        const row=GameState.players.filter(p=>p.rowOrigin&&p.research);
        return {
            withFlag:row.filter(p=>{const f=nationality(playerFlagCode(p));return f.flag||f.emoji;}).length,
            assignedNat:row.filter(p=>p.nat).length,
            nicaragua:playerFlagCode({rowOrigin:true,research:{sportNationality:{association:'NCA'}}}),
            northIreland:playerFlagCode({rowOrigin:true,research:{sportNationality:{association:'NIR'}}})
        };
    },
    flagBackfillState(){
        const save=JSON.parse(serializeGameState());
        return {
            id:sessionSlot, flags:this.flags().withFlag,
            codes:GameState.players.filter(p=>p.research?.sportNationality?.displayBackfill).length,
            squad:GameState.players.map(p=>[p.id,p.clubId,p.rating,p.salary,p.rowNationalTeam]),
            schedule:save.schedule
        };
    },
    brondbyCompetition(){
        for(const comp of Object.values(GameState.cups.comps)){
            const id=comp.teams.find(id=>getAnyClubName(id)==='Brøndby IF');
            if(comp.type==='euro'&&id)return ['cup:'+comp.id,id];
        }
        throw Error('Brøndby im Pokalspielstand fehlt.');
    },
    lookup(){
        const id='row_dk_br_ndby_if';
        const start=performance.now();
        let count=0;
        for(let i=0;i<1000;i++)count+=getClubPlayers(id).length;
        return {count,ms:Math.round((performance.now()-start)*100)/100};
    },
    async rejectDamagedSave(){
        const original=core.current, slots=core.slots().length;
        const state=JSON.parse(serializeGameState());
        state.researchStrings=[];
        const bad=await core.import(new File([JSON.stringify(state)],'corrupt.json'));
        return !bad&&core.current===original&&core.slots().length===slots;
    },
    football(){
        const id='row_dk_br_ndby_if';
        const row=getClubPlayers(id);
        const ix=getAiLineup(id);
        const leagues=Object.keys(GameState.leagues);
        const domestic=leagues.every(l=>Array.isArray(computeLeagueStandings(l))&&competitionDays(l).length>0);
        const cup=Object.values(GameState.cups.comps);
        const euro=cup.filter(c=>c.type==='euro').flatMap(c=>c.teams);
        const leagueKey=leagues.find(k=>getClubPlayers(Object.values(GameState.clubs).find(c=>c.leagueId===k)?.id).length>20);
        const native=Object.values(GameState.clubs).find(c=>c.leagueId===leagueKey&&c.id!==GameState.activeClubId&&getClubPlayers(c.id).length<29);
        const player=row.find(p=>p.pos!=='TW');
        const old=player.clubId;
        if(!executeAiDeal(player,{clubId:native.id,fee:0,salary:player.salary,years:2},old)||
            playerById(player.id)!==player||getClubPlayers(old).includes(player)||!getClubPlayers(native.id).includes(player)){
            throw Error('ROW-Wechsel wurde nicht konsistent indiziert.');
        }
        if(!executeAiDeal(player,{clubId:old,fee:0,salary:player.salary,years:2},native.id)||
            !getClubPlayers(old).includes(player)||getClubPlayers(native.id).includes(player)){
            throw Error('Rückwechsel wurde nicht konsistent indiziert.');
        }
        return {domestic,leagues:leagues.length,cups:cup.map(c=>c.id),euro:euro.length,distinct:new Set(euro).size,
            xi:ix.xi.filter(x=>x.p).length,bench:ix.bench.length,lookup:this.lookup(),
            national:nationalCompetitions().choices.length};
    },
    async play(){
        for(const [key,value] of [['sound',false],['interviews',false],['matchPrep','co'],['weekPlan','co'],['preTalk',false],['coLineup',true]])
            await core.preference(key,value);
        const at=performance.now();
        for(let n=0;n<20;n++){
            if(!getLineupStatus().ok)team.tactic('auto');
            if(GameState.pendingCelebrations?.length)matchOps.dismissCelebration();
            lastAdvance=0;
            await matchOps.advance(UI.currentView==='matchprep'?'prep':'normal');
            if(!liveMatchState)continue;
            const mode=liveMatchState.mode;
            for(let i=0;i<30&&liveMatchState;i++){
                const st=liveMatchState;
                st.autoPause=false;
                if(st.etBreak)matchOps.control('toggle');
                else if(st.phase==='HALFTIME'){matchOps.control('half','none');matchOps.control('toggle');}
                else if(st.phase==='FULLTIME'){matchOps.control('toggle');break;}
                else matchOps.control('skip');
            }
            if(liveMatchState)throw Error('Spiel wurde nicht beendet.');
            await core.save();
            return {mode,ms:Math.round(performance.now()-at),played:Boolean(GameState.lastMatchReport)};
        }
        throw Error('Keine Begegnung erreicht.');
    }
};`;

async function scenario(browser,version,run){
    const viewport=engine==='webkit'?{width:1280,height:800}:{width:390,height:844};
    const context=await browser.newContext({viewport,serviceWorkers:'block'});
    const code=fs.readFileSync(new URL('candidates/v'+version+'/kernel.js',root),'utf8')+hook;
    await context.route('**/kernel.js',r=>r.fulfill({contentType:'application/javascript',body:code}));
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('dialog',d=>d.dismiss());
    try{
        await page.goto(base+'candidates/v'+version+'/');
        await page.locator('[data-action=career]').waitFor();
        const call=(key,...args)=>page.evaluate(async({key,args})=>(await import('./kernel.js')).qa[key](...args),{key,args});
        await run(call,page);
        assert.deepEqual(errors,[]);
    }finally{await context.close();}
}

(async()=>{
    const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
    try{
        if(process.env.FCM_BASELINE==='1')await scenario(browser,'4.1.0',async call=>{
            const installed=await call('database',original.toString('base64'));
            const baseline=await call('open',backup);
            assert.equal(baseline.roster,0);
            assert.equal(baseline.alias,0);
            const fresh=await call('create');
            const lookup=await call('lookup');
            const play=await call('play');
            console.log(JSON.stringify({engine,baseline:{...baseline,id:undefined},installed,fresh,lookup,play}));
        });
        await scenario(browser,'4.1.1',async (call,page)=>{
            const legacy=await call('database',original.toString('base64'));
            assert.deepEqual([legacy.players,legacy.split],[23564,false]);
            const installed=await call('database',unified.toString('base64'));
            assert.deepEqual([installed.version,installed.players,installed.split],['2.0.3',23564,false]);
            assert(await call('rejectDuplicate'));
            const migrated=await call('open',backup);
            const {id,...safeMigration}=migrated;
            console.log(JSON.stringify({engine,legacy,installed,migrated:safeMigration}));
            assert.deepEqual([migrated.roster,migrated.alias,migrated.research],[25,25,25]);
            assert(migrated.stablePlayers&&migrated.stableClub&&migrated.stableCalendar&&migrated.stableCups&&migrated.stableTactics&&migrated.stableFinance);
            const reopened=await call('reopen',id);
            assert.equal(reopened.players,migrated.players);
            assert.equal(reopened.unique,reopened.players);
            assert(reopened.stableResearch);
            assert(await call('rejectDamagedSave'));
            const [competition,clubId]=await call('brondbyCompetition');
            await page.evaluate(()=>location.hash='league/Tabelle');
            await page.locator('[data-route=league] select[data-match-change=competition]').selectOption(competition);
            await page.locator('[data-action="match-club:'+clubId+'"]').click();
            assert.equal(await page.locator('#dialog tbody tr').count(),25);
            assert.equal(await page.locator('#dialog tbody .nat-flag').count(),25);
            assert.equal(await page.locator('#dialog tbody .nat-flag[aria-label="Dänemark"]').count(),13);
            assert.equal(await page.locator('#dialog tbody .nat-flag[aria-label="Schottland"]').count(),1);
            await page.evaluate(()=>document.querySelector('#dialog').close());
            const games=await call('football');
            assert(games.domestic&&games.leagues===37&&games.distinct===108&&games.xi===11&&games.bench===10&&games.national>0);
            assert.deepEqual(games.cups.sort(),['cl','ecl','el','national']);
            const play=await call('play');
            assert(play.played);
            const fresh=await call('create');
            assert(fresh.players>=23564&&fresh.world===211&&fresh.roster===25&&fresh.research===25);
            assert.deepEqual(await call('flags'),{withFlag:5122,assignedNat:0,nicaragua:'NIC',northIreland:'NI'});
            if(process.env.FCM_DB_FLAGS){
                const prior=await call('flagBackfillState');
                assert.equal(prior.codes,0);
                assert.equal((await call('database',fs.readFileSync(process.env.FCM_DB_FLAGS).toString('base64'))).players,23564);
                await call('reopen',prior.id);
                const after=await call('flagBackfillState');
                assert.deepEqual([after.flags,after.codes],[5165,43]);
                assert.deepEqual(after.squad,prior.squad);
                assert.deepEqual(after.schedule,prior.schedule);
                await call('reopen',prior.id);
                assert.deepEqual(await call('flagBackfillState'),after);
            }
            await page.evaluate(()=>location.hash='home');
            await page.locator('[data-route=home]').waitFor();
            assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
            console.log(JSON.stringify({engine,games,play,fresh}));
        });
    }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
