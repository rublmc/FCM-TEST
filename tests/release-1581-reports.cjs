const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium, webkit } = require('playwright');
const {comprehensive,legacy,ready,startCareer} = require('./release-1581-fixtures.cjs');

const base = process.env.FCM_URL || 'http://127.0.0.1:8765';
const engine = process.env.FCM_BROWSER==='webkit' ? webkit : chromium;
const report = 'reports/v1.58.1';
const forbidden = /\bxGA?\b|Chancenmodell|Expected Goals|Spieler und Rollen|Spielphasen in 15 Minuten/i;

async function main() {
    const browser = await engine.launch(engine===chromium ? {executablePath:process.env.CHROMIUM_PATH} : {});
    try {
        const page = await browser.newPage({locale:'de-DE',viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
        page.setDefaultTimeout(20000);
        const errors = [];
        page.on('pageerror',error=>errors.push(error.message));
        page.on('dialog',dialog=>dialog.accept());
        await startCareer(page,base);
        assert.equal(await page.evaluate(()=>GAME_VERSION),'1.58.1');
        assert.equal(await page.evaluate(()=>Object.keys(GameState.leagues).length),37);
        const card = page.locator('.match-report-card');
        const scores = card.locator('.match-scorers ol');
        const statRows = card.locator('.classic-match-stats tbody tr');
        const values = row=>row.evaluate(node=>[...node.cells].map(cell=>cell.textContent.trim()));
        const goal = row=>row.evaluate(node=>[...node.children].map(child=>child.textContent.trim()));
        async function render(rep) {
            await page.evaluate(rep=>{
                GameState.lastMatchReport=rep;
                UI.officeReportOpen=true;
                openOfficeTab('office');
            },rep);
            await card.waitFor();
            assert.doesNotMatch(await card.innerText(),forbidden);
            assert.equal(await card.locator('.ana-grid,.metric-phases,.match-metrics').count(),0);
        }
        await render(comprehensive);
        const cols = await scores.evaluateAll(lists=>lists.map(list=>[...list.querySelectorAll('li')].map(li=>[...li.children].map(c=>c.textContent.trim()).join(' '))));
        assert.deepEqual(cols,[['17′ Harry Kane','46′ Harry Kane (Elfm.)','90+4′ Michael Olise'],['45+3′ Serhou Guirassy','78′ Eigentor (ET)','112′ Serhou Guirassy']]);
        assert.equal(await card.locator('.match-decision').innerText(),'Elfmeterschießen 5:4');
        assert.equal(await card.locator('.match-report-result').innerText(),'3 : 3');
        assert.match(await card.locator('.finance-recap').innerText(),/Heimspiel/);
        assert.ok(await card.locator('.match-report-score + .match-scorers').count());
        assert.equal(await statRows.count(),9);
        assert.deepEqual(await values(statRows.filter({hasText:'Fouls'})),['–','Fouls','–']);
        assert.deepEqual(await values(statRows.filter({hasText:'Schüsse aufs Tor'})),['7','Schüsse aufs Tor','6']);
        assert.deepEqual(await values(statRows.filter({hasText:'Abseits'})),['2','Abseits','1']);
        const scoreNote = card.locator('.match-scorer-note');
        assert.equal(await scoreNote.count(),0);
        await render({...comprehensive,match:{...comprehensive.match,pens:null}});
        assert.equal(await card.locator('.match-decision').innerText(),'Nach Verlängerung');
        await render({...comprehensive,match:{...comprehensive.match,homeGoals:0,awayGoals:0,events:[],pens:null,et:false}});
        assert.equal(await scoreNote.innerText(),'Keine Tore.');
        await render(legacy);
        assert.match(await card.locator('.finance-recap').innerText(),/Auswärtsspiel/);
        assert.deepEqual(await goal(scores.nth(1).locator('li').first()),['13′','Harry Kane']);
        assert.deepEqual(await goal(scores.nth(1).locator('li').last()),['105′','Älterer Name <Test>']);
        assert.deepEqual(await goal(scores.nth(0).locator('li').first()),['–','–']);
        assert.match(await scoreNote.innerText(),/nicht erfasst/);
        assert.deepEqual(await values(statRows.filter({hasText:'Schüsse aufs Tor'})),['–','Schüsse aufs Tor','–']);
        assert.deepEqual(await values(statRows.filter({hasText:'Rote Karten'})),['0','Rote Karten','0']);
        const without = {...legacy,match:{...legacy.match,events:[]},stats:null,analysis:null};
        await render(without);
        assert.equal(await card.locator('.classic-match-stats, .match-scorers li').count(),0);
        assert.match(await scoreNote.innerText(),/nicht erfasst/);
        await render(comprehensive);
        await page.evaluate(async rep=>{
            GameState.matchReports=[rep];
            if (!(await saveGameNow())) throw Error('Speicherung fehlgeschlagen');
        },comprehensive);
        await page.reload();
        await ready(page);
        await page.evaluate(()=>{UI.officeReportOpen=true;openOfficeTab('office');});
        assert.equal(await scores.locator('li').count(),6);
        assert.deepEqual(await page.evaluate(()=>GameState.lastMatchReport.analysis.metrics),comprehensive.analysis.metrics);
        const linkedReport = await page.evaluate(key=>buildFinishedMatchDetailHtml({homeId:'fcb',awayId:'bvb'},'stest',key),comprehensive.key);
        assert.match(linkedReport,/Spielstatistik/);
        assert.doesNotMatch(linkedReport,forbidden);
        const fallback = await page.evaluate(match=>buildFinishedMatchDetailHtml(match,'stest','missing'),comprehensive.match);
        assert.match(fallback,/Eigentor \(ET\)/);
        assert.match(fallback,/Elfmeterschießen 5:4/);
        assert.doesNotMatch(fallback,/Schütze im Elfmeterschießen/);

        fs.mkdirSync(report+'/screenshots',{recursive:true});
        const geometry=[];
        for (const theme of ['win31','modern-dark']) {
            for (const density of ['normal','compact']) {
                await page.evaluate(theme=>{selectTheme(theme);openNavigationItem('settings');},theme);
                await page.locator('#fcm-layout-density').selectOption(density);
                for (const width of [320,390,768,1440]) {
                    await page.setViewportSize({width,height:width<500?844:900});
                    const long={...comprehensive,match:{...comprehensive.match,
                        awayName:'Borussia Dortmund – Internationaler Fußballverein', events:comprehensive.match.events.map((e,i)=>i===4?{...e,playerName:'María-Alexandra Von-Langenfeld-Hohenstein'}:e)}};
                    await render(long);
                    const measured=await card.evaluate(node=>{
                        const panel=document.querySelector('#main-viewport');
                        const luminance=color=>color.match(/[\d.]+/g).slice(0,3).map(Number)
                            .map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
                            .reduce((a,c,i)=>a+c*[.2126,.7152,.0722][i],0);
                        const contrast=(a,b)=>{const [fg,bg]=[a,b].map(luminance);return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05);};
                        const stats=node.querySelector('.classic-match-stats');
                        const scorers=node.querySelector('.match-scorers');
                        const container=getComputedStyle(scorers);
                        return {viewport:innerWidth,outer:document.documentElement.scrollWidth,panel:panel.clientWidth,panelContent:panel.scrollWidth,
                            overflows:[node,scorers,stats,...scorers.querySelectorAll('li')].filter(e=>e.scrollWidth>e.clientWidth+1).length,
                            contrast:Math.min(contrast(getComputedStyle(stats).color,getComputedStyle(stats).backgroundColor),
                                contrast(getComputedStyle(scorers.querySelector('.match-goal-minute')).color,container.backgroundColor))};
                    });
                    assert.ok(measured.outer<=width+1 && measured.panelContent<=measured.panel+1 && measured.overflows===0 && measured.contrast>=4.5,
                        JSON.stringify({theme,density,width,...measured}));
                    geometry.push({theme,density,width,...measured});
                    if (engine===chromium && width===390) {
                        await page.setViewportSize({width,height:1100});
                        await render(comprehensive);
                        await card.evaluate(node=>{
                            const panel=document.querySelector('#main-viewport');
                            panel.scrollTop+=node.getBoundingClientRect().top-panel.getBoundingClientRect().top-4;
                        });
                        await card.screenshot({path:`${report}/screenshots/spielbericht-${theme}-${density}-${width}.png`});
                    }
                }
            }
        }
        await page.evaluate(()=>{
            const archive=ensureStatistics().tactical ??= {};
            archive['2026/27']={[GameState.activeClubId]:{played:1,xg:1.55,xga:1.27,shots:13,gf:3,ga:3,poss:52,minutes:1,plans:{},formations:{}}};
            switchToView('statistics');
        });
        await page.locator('[data-stat-tab="tactics"]').click();
        const statsText=await page.locator('.statistics-center').innerText();
        assert.match(statsText,/Ballbesitz/);
        assert.doesNotMatch(statsText,forbidden);
        assert.equal(await page.evaluate(()=>ensureStatistics().tactical['2026/27'][GameState.activeClubId].xg),1.55);
        assert.deepEqual(errors,[]);
        fs.writeFileSync(`${report}/berichte-${engine.name()}.json`,JSON.stringify({passed:true,geometry,goalSummary:cols,
            archivedReload:true,classicRows:9,missingLegacyData:true,seasonDataRetained:true,shootoutSeparated:true},null,2));
    } finally { await browser.close(); }
}

main().catch(error=>{console.error(error);process.exitCode=1;});
