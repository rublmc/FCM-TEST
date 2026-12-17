const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    const page = await browser.newPage({locale:'de-DE',viewport:{width:390,height:844},serviceWorkers:'block'});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', d=>d.accept());
    try {
        await page.goto('http://127.0.0.1:8765/start.html');
        await page.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:90000});
        await page.locator('#btn-new-game').click();
        await page.locator('#input-manager-name').fill('Taktiktest');
        await page.locator('#btn-step1-next').click();
        await page.locator('#btn-world-next').click();
        await page.locator('.country-select-btn[data-country="DE"]').click();
        await page.locator('.club-pick-btn[data-club="fcb"]').click();
        const ready = () => page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId&&document.querySelector('#main-viewport').childElementCount,null,{timeout:90000});
        await ready();
        await page.evaluate(()=>{ selectTheme('modern-dark'); switchToView('tactics'); });
        await page.locator('#tactical-philosophy').selectOption('gegenpress');
        await page.locator('#apply-tactical-philosophy').click();
        await page.locator('#tactical-mode').click();
        await page.locator('[data-tactical-field="width"]').selectOption('wide');
        await page.locator('#tactical-role-panel summary').click();
        await page.locator('#tactical-auto-roles').click();
        assert.equal(await page.locator('[data-tactical-role]').count(),11);
        const firstRole = page.locator('[data-tactical-role]').first();
        await firstRole.selectOption('sweeper');
        await page.locator('[data-tactical-duty="0"]').selectOption('hold');
        await page.locator('#tactical-preset-panel summary').click();
        await page.locator('#tactical-save').click();
        await page.locator('[data-tactical-field="line"]').selectOption('deep');
        await page.locator('#tactical-load').click();
        const saved = await page.evaluate(async () => {
            const t=GameState.tactics, club=t.lineup;
            const verification={line:t.instructions.line,width:t.instructions.width,press:t.pressing,role:t.roles[0],slot:!!t.presets[0],lineup:club.length,
                freshNat:!natDefaultTactics(t).instructions && !natDefaultTactics(t).presets};
            if (!await saveGameNow()) throw Error('Save failed');
            return verification;
        });
        assert.deepEqual(saved,{line:'high',width:'wide',press:'high',role:{id:'sweeper',position:'TW',duty:'hold'},slot:true,lineup:11,freshNat:true});
        await page.locator('#tactical-mode').click();
        assert.equal(await page.locator('[data-tactical-field]').count(),0);
        await page.reload(); await ready();
        assert.equal(await page.evaluate(()=>GameState.tactics.roles[0].id),'sweeper');
        const calibration = await page.evaluate(() => {
            const random = seededRng(156001), cases = {};
            for (const [tk,a,b] of [['balanced',.015,.013],['open',.038,.028],['defence',.007,.008]]) {
                let goals=0,xg=0,shots=0;
                for(let i=0;i<200000;i++){
                    const chance=resolveModelledChance(a,b,random(),'counter','cross');
                    if (!chance) continue;
                    if (!(chance.xg>0 && chance.xg<=1)) throw Error('Invalid conversion probability');
                    goals+=Number(chance.goal); xg+=chance.xg; shots++;
                }
                cases[tk]={goals,xg,shots};
            }
            const uid=GameState.activeClubId, opponent=GameState.schedule[GameState.clubs[uid].leagueId].matchdays[0].matches.find(m=>m.homeId===uid||m.awayId===uid);
            const modifiers=Object.keys(TACTICAL_PHILOSOPHIES).map(id=>{
                applyTacticalPhilosophy(id);
                const game=tacticalDuel(opponent.homeId,opponent.awayId);
                return {id,home:game.home,away:game.away,possession:game.possession};
            });
            return {cases,modifiers};
        });
        for (const {goals,xg} of Object.values(calibration.cases)) assert.ok(Math.abs(goals-xg)<xg*.045);
        assert.equal(calibration.modifiers.length,6);
        assert.ok(calibration.modifiers.every(r=>[r.home,r.away].every(x=>x>=.84 && x<=1.16)));
        await page.evaluate(() => {
            Math.random=seededRng(156033);
            GameState.meta.phase='season';
            autoPickBestLineup(false);
            applyTacticalPhilosophy('gegenpress');
            const cancel = shouldCancelMatch;
            try { shouldCancelMatch=()=>false; startLiveSession({mode:'league'}); }
            finally { shouldCancelMatch=cancel; }
            stopLiveTickerTimer();
            liveMatchState.isPaused=true;
            renderView('liveticker');
        });
        await page.evaluate(()=>{
            const st=liveMatchState;
            if (st.phase==='PREMATCH') { startMatchFromPrematch(); stopLiveTickerTimer(); }
            st.autoPause=false;
            for (let i=0;i<18;i++) { st.isPaused=false; st.inAppAlert=null; tickLiveMatchday(true); stopLiveTickerTimer(); }
            st.isPaused=true;
            renderHeader();
            renderView('liveticker');
        });
        fs.mkdirSync('reports/v1.58.0/screenshots',{recursive:true});
        assert.ok(await page.locator('.bmh-nav button').first().isDisabled());
        await page.screenshot({path:'reports/v1.58.0/screenshots/liveticker-dark-390.png'});
        await page.evaluate(()=>selectTheme('win31'));
        await page.screenshot({path:'reports/v1.58.0/screenshots/liveticker-retro-390.png'});
        await page.evaluate(()=>selectTheme('modern-dark'));
        const match = await page.evaluate(() => {
            const st=liveMatchState;
            if (st.phase==='PREMATCH') { startMatchFromPrematch(); stopLiveTickerTimer(); }
            st.autoPause=false;
            for (let ticks=0;st.phase!=='FULLTIME' && ticks<125;ticks++) {
                if (st.phase==='HALFTIME') { st.teamTalkApplied=true; startSecondHalf(); stopLiveTickerTimer(); }
                st.isPaused=false; st.inAppAlert=null;
                if (st.minute===60) setTacticalField('tempo','slow');
                tickLiveMatchday(true);
                stopLiveTickerTimer();
            }
            if (st.phase!=='FULLTIME') throw Error(st.phase);
            const m=st.userMatch, analysis=buildMatchAnalysis(st);
            const out={score:[m.homeGoals,m.awayGoals],shots:[st.stats.homeShots,st.stats.awayShots],metrics:analysis.metrics};
            renderHeader();
            renderView('liveticker');
            return out;
        });
        assert.ok(match.metrics.phases.length>=6);
        for (const [i,t] of match.metrics.teams.entries()) assert.ok(t.shots===match.shots[i] && t.onTarget>=match.score[i] && t.shots>=t.onTarget);
        assert.equal(await page.locator('.match-metrics').count(),1);
        const matchContrast = {};
        for (const [theme,label] of [['modern-dark','dark'],['win31','retro']]) {
            matchContrast[theme] = await page.evaluate(theme=>{
                selectTheme(theme);
                return Array.from(document.querySelectorAll('.match-metrics.bmh-box, .match-metrics .bmh-table td')).map(node=>{
                    const luminance = value=>value.match(/[0-9.]+/g).slice(0,3).map(Number)
                        .map(channel=>channel/255).map(channel=>channel<=.04045?channel/12.92:((channel+.055)/1.055)**2.4)
                        .reduce((total,channel,index)=>total+channel*[.2126,.7152,.0722][index],0);
                    const foreground=luminance(getComputedStyle(node).color);
                    let surface=node;
                    while (surface && getComputedStyle(surface).backgroundColor==='rgba(0, 0, 0, 0)') surface=surface.parentElement;
                    const background=luminance(getComputedStyle(surface).backgroundColor);
                    return (Math.max(foreground,background)+.05)/(Math.min(foreground,background)+.05);
                });
            },theme);
            assert.ok(matchContrast[theme].length>0 && matchContrast[theme].every(value=>value>=4.5),JSON.stringify(matchContrast));
            await page.screenshot({path:`reports/v1.58.0/screenshots/spielanalyse-${label}-390.png`});
        }
        await page.evaluate(()=>finalizeLiveMatchday());
        await page.evaluate(()=>{UI.statisticsStartTab='tactics'; UI.statisticsFilters=null; switchToView('statistics');});
        assert.match(await page.locator('#main-viewport').innerText(),/xGA/);
        const national = await page.evaluate(() => {
            const club = GameState.activeClubId;
            const clubState = JSON.stringify(GameState.tactics);
            GameState.intl.offers = [{nat:'DE',until:'2030-07-01',wage:0}];
            if (!intlAcceptOffer('DE')) throw Error('National offer could not be accepted');
            if (!natCtxEnter({kind:'window',h:'DE',a:'FR',date:'2027-01-05',label:'Test-Länderspiel',others:[]})) throw Error('National lineup not opened');
            applyTacticalPhilosophy('counter');
            assignTacticalRoles();
            natCtxKickoff();
            stopLiveTickerTimer();
            const match = liveMatchState;
            const opponent = ensureLiveAiTac();
            const before = new Set(getLiveSideXI(opponent.oppId).all.map(p=>p.id));
            match.minute=70;
            const substituted = liveAiSubstitute(opponent,'Frankreich',"70'",'fresh',null);
            const next = getLiveSideXI(opponent.oppId).all.map(p=>p.id);
            liveMatchState=null;
            natCtxExit();
            return {substituted, valid:next.some(id=>id && !before.has(id)), distinct:new Set(next).size===next.length,
                clubIntact:GameState.activeClubId===club && clubState===JSON.stringify(GameState.tactics),
                nationalPlan:GameState.intl.tactics.philosophy};
        });
        assert.deepEqual(national,{substituted:true,valid:true,distinct:true,clubIntact:true,nationalPlan:'counter'});
        assert.deepEqual(errors,[]);
        fs.writeFileSync('reports/v1.58.0/tactics-match.json',JSON.stringify({passed:true,saved,calibration,match,national,matchContrast},null,2));
    } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
