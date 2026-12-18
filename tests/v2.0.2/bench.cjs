const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, webkit } = require('playwright');
const { startCareer } = require('./fixtures.cjs');

const base = process.env.FCM_URL || 'http://127.0.0.1:3000/test-v2020';
const reportDir = 'reports/v2.0.2';
const browserName = process.env.FCM_BROWSER || 'chromium';

async function main() {
    const browser = await (browserName === 'webkit' ? webkit : chromium).launch(
        browserName === 'webkit' ? {} : { executablePath: process.env.CHROMIUM_PATH });
    const report = { browser: browserName, surfaces: [] };
    const errors = [];
    try {
        const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'de-DE' });
        page.on('pageerror', error => errors.push(error.message));
        page.on('dialog', dialog => dialog.dismiss());
        await page.route('**/Data/packs.json*', async route => {
            const response = await route.fetch();
            const manifest = await response.json();
            manifest.packs = manifest.packs.filter(p => p.file === 'update_de_bl1_bl2_bl3.json');
            await route.fulfill({ response, json: manifest });
        });
        await startCareer(page, base, 'Ersatzbankprüfung');
        report.selection = await page.evaluate(() => {
            const check = (v, m) => { if (!v) throw Error(m); };
            const club = GameState.clubs[GameState.activeClubId];
            const selected = () => [...GameState.tactics.lineup, ...getActiveBench()].filter(Boolean);
            const swaps = (zone, index, playerId) => ({ zone, index, playerId });
            autoPickBestLineup(false);
            check(GameState.tactics.lineup.filter(Boolean).length === 11, '11 Startspieler');
            check(getActiveBench().filter(Boolean).length === 10, '10 automatische Bankplätze');
            check(new Set(selected()).size === 21, '21 eindeutige Nominierungen');
            const original = [...GameState.tactics.bench];
            const reserve = getClubPlayers().find(p => !selected().includes(p.id));
            const stand = swaps('stands', 0, reserve.id);
            performPlayerSwap(stand, swaps('bench', 10, null));
            check(JSON.stringify(original) === JSON.stringify(GameState.tactics.bench), 'Elfter Platz muss gesperrt bleiben');
            performPlayerSwap(stand, swaps('bench', 9, original[9]));
            check(getActiveBench()[9] === reserve.id, 'Tribüne zur Bank');
            const starting = GameState.tactics.lineup[1];
            performPlayerSwap(swaps('bench', 9, reserve.id), swaps('pitch', 1, starting));
            check(GameState.tactics.lineup[1] === reserve.id && getActiveBench()[9] === starting, 'Bank zur Startelf');
            performPlayerSwap(swaps('bench', 9, starting), swaps('stands', 0, null));
            check(!getActiveBench()[9], 'Bank zur Tribüne und freie Plätze');
            const banned = getClubPlayers().find(p => p.id === starting);
            banned.suspendedMatches = 1;
            performPlayerSwap(swaps('stands', 0, starting), swaps('bench', 9, null));
            check(!getActiveBench()[9], 'Sperre bei Nominierung');
            banned.suspendedMatches = 0;
            coTrainerLineup();
            check(getActiveBench().filter(Boolean).length === 10, '10 Bankplätze beim Co-Trainer');

            const ai = Object.values(GameState.clubs).find(c => c.id !== club.id && c.leagueId === club.leagueId);
            const aiLeague = getAiLineup(ai.id);
            check(aiLeague.bench.length === 10, 'KI hat zehn Bankplätze');
            check(new Set(aiLeague.xi.flatMap(({p})=>p ? [p.id] : []).concat(aiLeague.bench.map(p=>p.id))).size === 21, 'KI-Kader eindeutig');
            const juniorRoster = Array.from({length:24},(_,i)=>({id:'j'+i,pos:i===0?'TW':'ST',rating:7,apps:0}));
            const youth = getYouthMatchSelection(juniorRoster);
            check(youth.starters.length===11 && youth.bench.length===10, 'Jugendspieltag hat elf plus zehn');
            const detail = buildMatchDetail(club.id,ai.id,'203-test',[]);
            check(detail.home.bench.length===10 && detail.away.bench.length===10, 'Konferenzdetails mit zehn Bankplätzen');
            switchToView('tactics');
            return { starters: 11, reserves: 10, unique: 21, aiLeague: aiLeague.bench.length, youth: youth.bench.length, conference: detail.away.bench.length };
        });
        const slot = index=>page.locator(`.match-bench-grid [data-zone="bench"][data-index="${index}"]`);
        const firstId = await slot(0).getAttribute('data-playerid');
        const tenthId = await slot(9).getAttribute('data-playerid');
        await slot(0).tap();
        await slot(9).tap();
        assert.equal(await slot(0).getAttribute('data-playerid'),tenthId);
        assert.equal(await slot(9).getAttribute('data-playerid'),firstId);
        report.touchSwap=true;
        await page.setViewportSize({width:1440,height:900});
        await slot(9).dragTo(slot(0));
        assert.equal(await slot(0).getAttribute('data-playerid'),firstId);
        assert.equal(await slot(9).getAttribute('data-playerid'),tenthId);
        report.mouseDrag=true;
        const lineupBlock = page.locator('[data-layout-section="lineup"]');
        assert.equal(await lineupBlock.locator('.bench-grid').count(), 2);
        assert.equal(await lineupBlock.locator('.pitch').count() + await lineupBlock.locator('.pitch-board').count() + await lineupBlock.locator('.pitch-node').count() > 0, true);
        await page.locator('[data-layout-command="edit"]').click();
        await lineupBlock.locator('[data-layout-command="down"]').click();
        await page.locator('[data-layout-command="save"]').click();
        assert.equal(await lineupBlock.locator('.match-bench-grid .swap-slot').count(), 10);
        await fs.mkdir(reportDir+'/screenshots',{recursive:true});
        for (const [width, mode, density] of [[320,'dark','compact'],[390,'light','normal'],[560,'light','normal'],[768,'dark','normal'],[1440,'light','compact']]) {
            await page.setViewportSize({width,height:900});
            await page.evaluate(mode=>{ setFreshMode(mode); openNavigationItem('settings'); },mode);
            await page.locator('#fcm-layout-density').selectOption(density);
            await page.evaluate(()=>switchToView('tactics'));
            const bank = page.locator('.match-bench-grid');
            const sizes = await bank.evaluate(element => ({
                cols: getComputedStyle(element).gridTemplateColumns.split(' ').length,
                wide: document.documentElement.scrollWidth > document.documentElement.clientWidth,
                chips: [...element.children].map(c=>({
                    overflow: c.scrollWidth > c.clientWidth + 1,
                    text: c.querySelector('.chip-name')?.textContent.trim(),
                    height: c.getBoundingClientRect().height,
                })),
            }));
            assert.equal(sizes.cols,width < 560 ? 3 : 5);
            assert.equal(sizes.wide,false);
            assert.equal(sizes.chips.length,10);
            assert.ok(sizes.chips.every(c=>!c.overflow && c.height>=44 && c.text),JSON.stringify(sizes));
            await bank.locator('..').screenshot({path:reportDir+`/screenshots/ersatzbank-${browserName}-${width}-${mode}.png`});
            report.surfaces.push({width,mode,density,rows:Math.ceil(sizes.chips.length/sizes.cols),columns:sizes.cols,overflow:false});
        }
        report.live = await page.evaluate(() => {
            const check = (v,m) => { if(!v) throw Error(m); };
            GameState.meta.phase = 'season';
            ensureAllSchedulesInitialized();
            ensureCompetitionsInitialized();
            autoPickBestLineup(false);
            const oldBench = [...GameState.tactics.bench];
            const old = shouldCancelMatch;
            shouldCancelMatch = () => false;
            try { startLiveSession({mode:'league'}); }
            finally { shouldCancelMatch = old; stopLiveTickerTimer(); }
            const st = liveMatchState, match = st.userMatch;
            check(getActiveBench().length===10 && st.maxSubs===5 && match, 'Liga-Live nominierte Bank und Wechsellimit');
            const opp = match.homeId === GameState.activeClubId ? match.awayId : match.homeId;
            getLiveSideXI(opp);
            const noms = [...st.oppBench[opp]];
            check(noms.length===10, 'Zehn reale KI-Nominierungen');
            if (st.phase==='PREMATCH') { startMatchFromPrematch(); stopLiveTickerTimer(); }
            performManualLiveSub(1,9);
            check(GameState.tactics.lineup[1]===oldBench[9] && st.subsUsed===1,'Letzter Bankplatz als Einwechselspieler');
            performManualLiveSub(2,10);
            check(st.subsUsed===1, 'Kein nicht nominierter Einwechselspieler');
            const t=ensureLiveAiTac();
            st.oppBench[opp] = [noms[9]];
            st.minute=70;
            const tenth = getClubPlayers(opp).find(p=>p.id===noms[9]);
            const outgoing = st.xiCache[opp].find(p=>(p.pos==='TW')===(tenth.pos==='TW'));
            check(liveAiSubstitute(t,GameState.clubs[opp].name,"70'",'injury',outgoing.name), 'KI muss letzten Bankplatz nutzen können');
            check(st.xiCache[opp].some(p=>p.id===noms[9] && p.subIn), 'KI hat zehnten Bankspieler eingewechselt');
            GameState.tactics.bench = oldBench.map((id,i)=>i===9 ? id : null);
            GameState.tactics.lineup = [...st.initialLineup];
            st.subsUsed = 0;
            const injured = getClubPlayers().find(p=>p.id===GameState.tactics.lineup[1]);
            const injury = performAutomaticInjurySub(1,injured);
            check(injury.success && injury.subIn.id===oldBench[9] && st.subsUsed===1,'Automatischer Verletzungswechsel über Bankplatz zehn');
            const saved = [...st.initialBench];
            restoreLineupAfterLive(st,getClubPlayers());
            check(JSON.stringify(GameState.tactics.bench)===JSON.stringify(saved), 'Nominierungen nach Spiel wiederhergestellt');
            liveMatchState = null;
            return {nominated:10,maxSubs:5,manualTenth:true,aiTenth:true,injuryTenth:true};
        });
        assert.deepEqual(errors,[]);
        report.passed = true;
        await fs.writeFile(reportDir+`/bench-${browserName}.json`, JSON.stringify(report,null,2)+'\n');
        console.log(JSON.stringify(report));
    } finally { await browser.close(); }
}

main().catch(error=>{console.error(error);process.exitCode=1;});
