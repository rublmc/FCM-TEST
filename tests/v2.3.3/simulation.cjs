const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium } = require('playwright');
const base = process.env.FCM_URL || 'http://127.0.0.1:3000/test-v2303';
const scenarios = [
    ['Spitzenverein', 'fiction-bl1-1', 220001],
    ['Mittelfeld', 'fiction-bl1-10', 220002],
    ['Abstiegskandidat', 'fiction-bl1-18', 220003],
    ['Zweitligist', 'fiction-bl2-8', 220004],
    ['Unterklassig', 'fiction-de3-20', 220005],
];
const target = 'reports/v2.3.3/simulation.json';
const requestedSeasons = Number(process.env.FCM_SEASONS || 1);
const results = {scope:'Produktionslogik im Zeitraffer: Liga-Spieltage und Saisonabschluss, ohne tägliche UI, Audio und manuelle Spieltagsaktionen', requestedSeasons, careers:[]};

(async()=>{
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    async function career([name,club,seed],url) {
        const run={name,club,seed,seasons:[]};
        const context=await browser.newContext();
        results.careers.push(run);
        const page=await context.newPage();
        const errors=[];
        page.on('pageerror', e=>errors.push(e.message));
        page.on('dialog',d=>d.dismiss());
        try {
            await page.addInitScript(seed=>{
                Date.now=()=>Date.UTC(2026,6,6,12);
                Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
            },seed);
            await page.goto(url+'/start.html');
            await page.locator('#btn-new-game').click();
            await page.locator('[data-career-db="fictional"]').click();
            await page.evaluate(seed=>{Math.random=seededRng(seed);},seed);
            await page.locator('#input-manager-name').fill('Manager '+seed);
            await page.locator('#btn-step1-next').click();
            await page.locator('#btn-world-next').click();
            await page.locator('.country-select-btn[data-country="DE"]').click();
            await page.locator('.club-pick-btn[data-club="'+club+'"]').click();
            await page.waitForFunction(()=>window.FCM_APP_LOADED && GameState.activeClubId);
            await page.evaluate(seed=>{Math.random=seededRng(seed);setSetting('sound',false);},seed);
            run.version=await page.evaluate(()=>GAME_VERSION);
            run.training=await page.evaluate(()=>{
                const now=getCurrentGameDate();
                processTrainingDays(now,toISODate(addDaysDate(fromISODate(now),5)));
                const squad=getClubPlayers();
                return {fitness:getTeamFreshness(), attributes:squad.map(p=>[p.id,p.rating,p.motivation,getFitness(p),calculateTransferFee(p)]),
                   team:getTrainingTeam(),budget:getBoardBudgetStatus()?.left,fees:squad.map(p=>calculateMarketValue(p))};
            });
            for (let i=0;i<requestedSeasons;i++) {
                const row=await page.evaluate(()=>{
                    const time=performance.now();
                    const oldSeason=GameState.meta.season;
                    const clubs=Object.keys(GameState.clubs).sort().join(',');
                    const before=Object.fromEntries(Object.keys(GameState.leagues).map(id=>[id,0]));
                    for (const team of Object.values(GameState.clubs)) before[team.leagueId]++;
                    GameState.meta.phase='season';
                    ensureCareerSeasonExpectation();
                    ensureAllSchedulesInitialized();
                    flushRemainingLeagueMatchdays();
                    const allMatches=Object.values(GameState.schedule).flatMap(league=>league.matchdays.flatMap(day=>day.matches));
                    const uid=GameState.activeClubId;
                    const clientGames=allMatches.filter(m=>m.homeId===uid||m.awayId===uid);
                    for (const m of clientGames) {
                        const home=m.homeId===uid, gf=home?m.homeGoals:m.awayGoals, ga=home?m.awayGoals:m.homeGoals;
                        recordCareerMatch(gf,ga,gf>ga,gf===ga);
                    }
                    const competitive=allMatches.filter(m=>Number.isFinite(m.homeGoals)&&Number.isFinite(m.awayGoals));
                    GameState.meta.matchday=getLeagueTotalMatchdays(getUserLeagueId())+1;
                    finishSeasonAndAdvance();
                    const ps = GameState.players, ids=new Set(ps.map(p=>p.id));
                    const teams=Object.values(GameState.clubs);
                    const allSizes=Object.fromEntries(Object.keys(GameState.leagues).map(id=>[id,0]));
                    const roster=Object.fromEntries(teams.map(c=>[c.id,0]));
                    for (const team of teams) allSizes[team.leagueId]++;
                    for (const player of ps) if (Object.hasOwn(roster,player.clubId)) roster[player.clubId]++;
                    const archive=ensureStatistics().seasons[oldSeason]?.leagues || {};
                    const swaps=teams.filter(c=>c.prevLeagueId && c.prevLeagueId!==c.leagueId).length;
                    return {
                        fixtures:competitive.map(m=>[m.homeId,m.awayId,m.homeGoals,m.awayGoals]),
                        budgets:teams.map(c=>c.budget),
                        development:ps.map(p=>[p.age,p.rating,p.salary,p.contractUntil]),
                        season:oldSeason,newSeason:GameState.meta.season, clubs:teams.length, leagues:Object.keys(GameState.leagues).length,
                        teamsUnchanged:Object.keys(GameState.clubs).sort().join(',')===clubs,
                        leagueSizesUnchanged:JSON.stringify(allSizes)===JSON.stringify(before),
                        players:ps.length,duplicatePlayers:ps.length-ids.size,
                        invalidPlayerReferences:ps.filter(p=>p.clubId!=='free'&&!GameState.clubs[p.clubId]).length,
                        invalidPlayers:ps.filter(p=>!Number.isFinite(p.rating)||!Number.isFinite(p.age)||p.contractUntil!=null&&!Number.isFinite(p.contractUntil)).length,
                        invalidBudgets:teams.filter(c=>!Number.isFinite(c.budget)).length,
                        negativeBudgets:teams.filter(c=>c.budget<0).length,
                        budgetTotal:teams.reduce((s,c)=>s+c.budget,0),
                        averageSquad:ps.filter(p=>p.clubId!=='free').length/teams.length,
                        minSquad:Math.min(...Object.values(roster)),maxSquad:Math.max(...Object.values(roster)),
                        ageAverage:ps.reduce((s,p)=>s+p.age,0)/ps.length,
                        matches:competitive.length,
                        goals:competitive.reduce((s,m)=>s+m.homeGoals+m.awayGoals,0),
                        draws:competitive.filter(m=>m.homeGoals===m.awayGoals).length,
                        homeWins:competitive.filter(m=>m.homeGoals>m.awayGoals).length,
                        awayWins:competitive.filter(m=>m.homeGoals<m.awayGoals).length,
                        archived:Object.keys(archive).length, archiveRows:Object.values(archive).reduce((s,l)=>s+(l.rows?.length||0),0),
                        promotionRelegationWithKnownPreviousLeague:swaps,
                        transferNews:(GameState.transferNews||[]).length, lastTransferRecords:(GameState.transferRecords||[]).length ?? null,
                        savedCharacters:serializeGameState().length, elapsedMs:Math.round(performance.now()-time)
                    };
                });
                for(const key of ['fixtures','development']) {
                    const data=row[key];
                    row[key+'Count']=data.length;
                    row[key+'SHA256']=require('node:crypto').createHash('sha256').update(JSON.stringify(data)).digest('hex');
                    delete row[key];
                }
                run.seasons.push(row);
                console.log(name,row.season,row.newSeason,row.matches,row.elapsedMs+'ms');
                await fs.writeFile(target,JSON.stringify(results,null,2)+'\n');
                assert.equal(row.clubs,670);
                assert.equal(row.leagues,37);
                assert.notEqual(row.season,row.newSeason);
                assert.ok(row.teamsUnchanged && row.leagueSizesUnchanged);
                assert.equal(row.duplicatePlayers+row.invalidPlayerReferences+row.invalidPlayers+row.invalidBudgets,0);
                assert.equal(row.archiveRows,670);
                assert.ok(row.matches>5000);
            }
            assert.deepEqual(errors,[]);
            run.passed=true;
        } catch(error) {
            run.error=error.message;
            run.passed=false;
            console.error(name,error.message);
        } finally {
            await context.close();
            await fs.writeFile(target,JSON.stringify(results,null,2)+'\n');
        }
    }
    try {
        for (const url of [process.env.FCM_BEFORE || 'http://127.0.0.1:3000/test-v2302',base]) await career(scenarios[0],url);
        const [a,b]=results.careers;
        const values=s=>s.map(({elapsedMs,savedCharacters,...rest})=>rest);
        assert.equal(a.version,'2.3.2');assert.equal(b.version,'2.3.3');
        assert.deepEqual(b.training,a.training);
        assert.deepEqual(values(b.seasons),values(a.seasons));
        results.equivalent=true;
        await fs.writeFile(target,JSON.stringify(results,null,2));
        if (!results.careers.every(run=>run.passed)) process.exitCode=1;
    } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
