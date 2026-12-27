const assert = require('node:assert/strict');
const fs = require('node:fs');
const {chromium,webkit} = require('playwright');
const engine = process.argv[2] || 'chromium';
const base = process.env.BASE || 'http://127.0.0.1:4100/';
const root = new URL('../../', 'file://' + __filename);
const kernel = fs.readFileSync(new URL('candidates/v4.1.0/kernel.js', root), 'utf8');
const fixture = require('./neutral-row.cjs') + `
export const rowTest={
    async database(nativeBytes){
        const legacy=nativeBytes ? (await PackageStore.inspect(new File([new Uint8Array(nativeBytes)],'native.zip'),'database')).data : buildFictionalDatabase();
        const fixture=neutralRowDatabase(legacy);
        const row=Object.values(fixture.worldClubs);
        const archive=data=>PackageZip.createStored({
            'manifest.json':JSON.stringify({schemaVersion:1,packageType:'database',packageId:'qa-neutral-row',name:'TEST ROW',version:'1.0.0',
                compatibleGameVersions:'4.1.0',dependencies:[],entryPoint:'database.json'}),
            'database.json':JSON.stringify(data)
        });
        const first=fixture.worldRosters[row[0].id];
        const installStart=performance.now();
        const installed=await core.install(archive(fixture),'database');
        const importMs=Math.round(performance.now()-installStart);
        const id=first[1].id;
        first[1].id=first[0].id;
        let rejected=false;
        try{await core.install(archive(fixture),'database');}catch(error){rejected=error.message.includes('doppelter ROW-Spieler');}
        first[1].id=id;
        const d=core.prepare(1);
        const club=d.leagues('DE')[0].clubs[0].id;
        const poll=performance.now();
        await d.create('QA ROW',['DE'],'DE',club);
        const data=this.snapshot();
        return {...data,rejected,nativeClubs:Object.keys(legacy.clubs).length,nativePlayers:legacy.players.length,
            installedNativePlayers:installed.data.players.length,importMs,careerMs:Math.round(performance.now()-poll),
            saveBytes:new TextEncoder().encode(serializeGameState()).byteLength};
    },
    async background(){
        const from=GameState.meta.currentDate;
        const to=toISODate(addDaysDate(fromISODate(from),28));
        const start=performance.now();
        advanceRowClubs(from,to);
        const ms=Math.round(performance.now()-start);
        const first=JSON.stringify(GameState.rowSeason);
        advanceRowClubs(from,to);
        const idempotent=first===JSON.stringify(GameState.rowSeason);
        const rows=Object.values(GameState.rowSeason.table);
        settleRowSeasonFinances();
        const budgets=participatingRowClubs().map(c=>c.budget);
        settleRowSeasonFinances();
        const financeOnce=budgets.every((budget,i)=>budget===participatingRowClubs()[i].budget);
        const result={weeks:GameState.rowSeason.weeks,active:rows.filter(r=>r.played>0).length,
            injury:GameState.players.some(p=>p.rowOrigin&&p.injuredMatches>0),
            form:GameState.players.some(p=>p.rowOrigin&&p.form),
            allFinite:budgets.every(Number.isFinite),financeOnce,idempotent,ms};
        await saveGameNow();
        await flush();
        return result;
    },
    async national(){
        const roster=getClubPlayers(participatingRowClubs()[0].id);
        const eligible=roster.find(p=>p.rowNationalTeam==='DE');
        const control=roster.find(p=>p.rowOrigin&&!p.rowNationalTeam);
        eligible.fit=control.fit=100;
        eligible.form=control.form=0;
        const club=GameState.activeClubId;
        setBaseRating(eligible,9.95);
        setBaseRating(control,9.95);
        eligible.injuredMatches=1;
        const excludedWhileInjured=!natCandidates('DE').some(p=>p.id===eligible.id);
        eligible.injuredMatches=0;
        GameState.intl.offers=[{nat:'DE',until:toISODate(addDaysDate(fromISODate(GameState.meta.currentDate),30))}];
        const accepted=intlAcceptOffer('DE');
        const nominated=GameState.intl.userSquad.includes(eligible.id);
        const unproven=GameState.intl.userSquad.includes(control.id);
        await saveGameNow();
        return {accepted,nominated,unproven,excludedWhileInjured,club};
    },
    nationalState(){
        return [GameState.intl.user?.nat,GameState.activeClubId,GameState.intl.userSquad.length];
    },
    async transfers(){
        const [x,y]=participatingRowClubs();
        const native=Object.values(GameState.clubs).find(c=>c.id!==GameState.activeClubId&&getClubPlayers(c.id).length<29);
        const fee=50000;
        const deals=[];
        function deal(from,to,p,amount){
            const before=to.budget;
            const source=getTransferClub(from);
            const balance=source?.budget;
            const offer={clubId:to.id,fee:amount,salary:75000,years:2};
            if(!executeAiDeal(p,offer,from)||executeAiDeal(p,offer,from)||p.clubId!==to.id||
                to.budget!==before-amount||(source&&source.budget!==balance+amount))throw Error('Fehlgeschlagener Testtransfer '+from+' → '+to.id);
            deals.push([from,to.id,p.id]);
        }
        const original=getClubPlayers(native.id).find(p=>p.pos!=='TW');
        deal(native.id,x,original,fee);
        const row=getClubPlayers(x.id).find(p=>p.rowOrigin&&p.pos!=='TW');
        deal(x.id,native,row,fee);
        const xPlayer=getClubPlayers(x.id).find(p=>p.rowOrigin&&p.pos!=='TW');
        deal(x.id,y,xPlayer,fee);
        let free=getClubPlayers('free').find(p=>p.pos!=='TW');
        if(!free){
            free=createGeneratedPlayer('free','ZM',6,getCurrentSeasonEndYear());
            appendIndexedPlayer(free);
        }
        deal('free',x,free,0);
        const loanee=getClubPlayers(y.id).find(p=>p.pos!=='TW'&&p.id!==xPlayer.id);
        const xBefore=x.budget,yBefore=y.budget;
        const loaned=executeRivalLoan(loanee,{clubId:x.id,fee,share:0.5,salary:loanee.salary},y.id);
        const loan=loaned&&loanee.clubId===x.id&&loanee.loanFrom===y.id&&x.budget===xBefore-fee&&y.budget===yBefore+fee;
        returnLoanedPlayers();
        const returned=loanee.clubId===y.id&&!loanee.loanFrom;
        await saveGameNow();
        return {deals,loan,returned};
    },
    async calendarBoundary(){
        const previous=GameState.rowSeason;
        const season=GameState.meta.season;
        try{
            GameState.meta.season='2027/28';
            GameState.rowSeason=null;
            advanceRowClubs('2027-02-01','2027-07-12');
            const {weeks,lastDate}=GameState.rowSeason;
            return {weeks,lastDate};
        } finally {
            GameState.meta.season=season;
            GameState.rowSeason=previous;
        }
    },
    legacyAlias(){
        const alias='fr_celtic';
        GameState.friendlyExt??={};
        const original=GameState.friendlyExt[alias];
        GameState.friendlyExt[alias]={id:alias,name:'Celtic',country:'SC',ext:true};
        try{
            const canonical=getClubPlayers('row_sc_celtic');
            return canonical.length>0&&getClubPlayers(alias).every((p,i)=>p===canonical[i])&&getClubPlayers(alias).length===canonical.length&&
                !isExtClub(alias)&&Number.isFinite(getMatchStrength(alias,false,true));
        } finally {
            if(original)GameState.friendlyExt[alias]=original;
            else delete GameState.friendlyExt[alias];
        }
    },
    competitions(){
        const previous=GameState.cups;
        const season=GameState.meta.season;
        const originalWinner=GameState.rowSeason.liechtensteinWinner;
        try{
            GameState.meta.season='2027/28';
            if(GameState.clubs.ch1_fcvaduz)GameState.rowSeason.liechtensteinWinner='ch1_fcvaduz';
            setupSeasonCompetitions();
            const groups=Object.values(GameState.cups.comps).filter(c=>c.type==='euro');
            const euro=groups.flatMap(c=>c.teams);
            const row=euro.filter(isWorldClubId);
            const opponent=getFriendlyOptionsForClub()[2];
            return {sizes:groups.map(c=>c.teams.length),distinct:euro.length===new Set(euro).size,
                row:row.length,allUefa:row.every(id=>GameState.worldClubs[id].confederation==='UEFA'),
                vaduz:(!GameState.clubs.ch1_fcvaduz||GameState.cups.comps.ecl.teams.includes('ch1_fcvaduz')),
                friendly:isWorldClubId(opponent.oppClubId)&&ensureFriendlyOpponent(opponent)===opponent.oppClubId};
        } finally {
            GameState.meta.season=season;
            GameState.cups=previous;
            GameState.rowSeason.liechtensteinWinner=originalWinner;
        }
    },
    playerLocations(ids){
        return ids.map(id=>playerById(id)?.clubId);
    },
    snapshot(){
        const id=Object.keys(GameState.worldClubs)[0];
        const roster=getClubPlayers(id);
        const line=getAiLineup(id);
        const selected=new Set([...line.xi.map(x=>x.p?.id),...line.bench.map(p=>p.id)]);
        const eligible=natIndex(true).byNat.DE.map(p=>p.id);
        return {world:Object.keys(GameState.worldClubs).length,leagues:Object.keys(GameState.leagues).length,
            players:GameState.players.filter(p=>p.rowOrigin).length,roster:roster.length,
            eligible:eligible.includes(roster[0].id),unproven:eligible.includes(roster[1].id),
            starters:line.xi.filter(x=>x.p).length,bench:line.bench.length,distinct:selected.size,
            strength:getMatchStrength(id,false,true),slot:sessionSlot,backgroundWeeks:GameState.rowSeason?.weeks||0};
    }
};`;

(async()=>{
    const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
    try{
        const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
        await context.route('**/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:kernel+fixture}));
        const page=await context.newPage();
        const errors=[];
        page.on('pageerror',error=>errors.push(error.message));
        await page.goto(base);
        await page.waitForSelector('[data-action=career]');
        const call=(key,...args)=>page.evaluate(async({key,args})=>(await import('./kernel.js')).rowTest[key](...args),{key,args});
        const bytes=process.env.FCM_NATIVE_DB?[...fs.readFileSync(process.env.FCM_NATIVE_DB)]:null;
        const out=await call('database',bytes);
        assert.equal(out.world,211);
        assert.equal(out.players,5275);
        assert.equal(out.roster,25);
        assert.equal(out.starters,11);
        assert.equal(out.bench,10);
        assert.equal(out.distinct,21);
        assert(out.rejected&&out.eligible&&!out.unproven&&Number.isFinite(out.strength));
        assert.equal(out.nativePlayers,out.installedNativePlayers);
        if(bytes){
            const baseline=process.env.FCM_NATIVE_FIXTURE==='small'?[1,6,132]:[37,670,18396];
            assert.deepEqual([out.leagues,out.nativeClubs,out.nativePlayers],baseline);
        }
        const bg=await call('background');
        assert.deepEqual([bg.weeks,bg.active],[4,211]);
        assert(bg.form&&bg.injury&&bg.allFinite&&bg.financeOnce&&bg.idempotent);
        assert(await call('legacyAlias'));
        assert.deepEqual(await call('calendarBoundary'),{weeks:2,lastDate:'2027-07-10'});
        const cup=await call('competitions');
        assert.deepEqual(cup.sizes,[36,36,36]);
        assert(cup.distinct&&cup.row>0&&cup.allUefa&&cup.vaduz&&cup.friendly);
        const transfers=await call('transfers');
        assert.equal(transfers.deals.length,4);
        assert(transfers.loan&&transfers.returned);
        const national=await call('national');
        assert(national.accepted&&national.nominated&&!national.unproven&&national.excludedWhileInjured,JSON.stringify(national));
        await page.reload();
        await page.locator('[data-action=continue]').click();
        await page.waitForSelector('.club-hero');
        const restored=await call('snapshot');
        assert.equal(restored.slot,out.slot);
        assert.equal(restored.players,out.players);
        assert.equal(restored.backgroundWeeks,bg.weeks);
        assert.deepEqual(await call('nationalState'),['DE',national.club,23]);
        assert.deepEqual(await call('playerLocations',transfers.deals.map(d=>d[2])),transfers.deals.map(d=>d[1]));
        assert.deepEqual(errors,[]);
        console.log(JSON.stringify({engine,...out,background:bg,competitions:cup,national:'PASS',transfers:transfers.deals.length,loanReturn:'PASS',reload:'PASS'}));
    }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
