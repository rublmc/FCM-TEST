const assert = require('node:assert/strict');
const fs = require('node:fs');
const {chromium,webkit} = require('playwright');
const engine = process.argv[2] || 'chromium';
const base = process.env.BASE || 'http://127.0.0.1:4100/';
const root = new URL('../../', 'file://' + __filename);
const kernel = fs.readFileSync(new URL('candidates/v4.1.0/kernel.js', root), 'utf8');
const fixture = `
export const rowTest={
    async database(nativeBytes){
        const legacy=nativeBytes ? (await PackageStore.inspect(new File([new Uint8Array(nativeBytes)],'native.zip'),'database')).data : buildFictionalDatabase();
        const state={clubs:legacy.clubs,leagues:legacy.leagues};
        migrateWorldClubs(state);
        const row=Object.values(state.worldClubs);
        const positions='TW TW IV IV LV RV DM ZM OM LM RM LA RA ST ST IV LV RV DM ZM OM LM RM LA RA'.split(' ');
        const fixture={...legacy,worldClubs:state.worldClubs,
            worldRosters:Object.fromEntries(row.map((club,i)=>[club.id,positions.map((pos,j)=>({
                id:'rowp_fixture_'+i+'_'+j,clubId:club.id,name:'TEST ROW '+i+' '+j,pos,age:19+j%12,
                rating:6+j%7/10,contractUntil:2027+j%4,salary:50000,nat:'DE',
                ...(j===0?{research:{nationalTeam:{code:'DE',source:'https://example.invalid/test-fixture'}}}:{})
            }))]))};
        const archive=data=>PackageZip.createStored({
            'manifest.json':JSON.stringify({schemaVersion:1,packageType:'database',packageId:'qa-neutral-row',name:'TEST ROW',version:'1.0.0',
                compatibleGameVersions:'4.1.0',dependencies:[],entryPoint:'database.json'}),
            'database.json':JSON.stringify(data)
        });
        const first=fixture.worldRosters[row[0].id];
        const installed=await core.install(archive(fixture),'database');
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
            installedNativePlayers:installed.data.players.length,careerMs:Math.round(performance.now()-poll)};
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
        if(bytes)assert.deepEqual([out.leagues,out.nativeClubs,out.nativePlayers],[37,670,18396]);
        const bg=await call('background');
        assert.deepEqual([bg.weeks,bg.active],[4,211]);
        assert(bg.form&&bg.injury&&bg.allFinite&&bg.financeOnce&&bg.idempotent);
        await page.reload();
        await page.locator('[data-action=continue]').click();
        await page.waitForSelector('.club-hero');
        const restored=await call('snapshot');
        assert.equal(restored.slot,out.slot);
        assert.equal(restored.players,out.players);
        assert.equal(restored.backgroundWeeks,bg.weeks);
        assert.deepEqual(errors,[]);
        console.log(JSON.stringify({engine,...out,background:bg,reload:'PASS'}));
    }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
