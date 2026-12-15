const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const output = process.env.FCM_REPORT || 'report';
const screenshots = path.join(output,'screenshots');
fs.mkdirSync(screenshots,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg'};
const report={passed:false,checks:[],measurements:[],screenshots:[]};
let root=path.resolve('baseline');

function geometry(view) {
    const panel=document.querySelector('#main-viewport,#setup-viewport');
    const hits=[];
    const visible = el => el.getClientRects().length && getComputedStyle(el).visibility!=='hidden';
    for (const el of document.querySelectorAll('.menu-tile,.nav-btn,.office-tab,.office-kpis .kpi-card,.theme-card,.sub-tab-btn,.stat-box,.inbox-title,.pc-name,.live-team-name')) {
        if (!visible(el)) continue;
        const bounds=el.getBoundingClientRect();
        const style=getComputedStyle(el);
        if (style.textOverflow==='ellipsis' || (style.webkitLineClamp && style.webkitLineClamp!=='none')) hits.push('Kürzung '+el.innerText);

        const range=document.createRange();
        range.selectNodeContents(el);
        for (const rect of range.getClientRects()) {
            if (rect.left<bounds.left-2.5||rect.right>bounds.right+2.5||rect.top<bounds.top-2.5||rect.bottom>bounds.bottom+2.5) {
                hits.push((el.innerText||el.className).trim().slice(0,80));
                break;
            }
        }
        if (el.matches('button') && bounds.height<43.5) hits.push('Touch '+el.innerText);
    }
    const gridRows=[...document.querySelectorAll('.manager-menu .menu-grid')].map(grid=>
        [...grid.children].map(c=>Math.round(c.getBoundingClientRect().height)));
    const main=panel?.getBoundingClientRect();
    const dock=document.querySelector('.bmh-bottom-dock')?.getBoundingClientRect();
    return {view,width:innerWidth,height:innerHeight,hits,gridRows,rootOverflow:document.documentElement.scrollWidth-innerWidth,
        panelOverflow:panel?panel.scrollWidth-panel.clientWidth:0,dockGap:main&&dock?Math.round(dock.top-main.bottom):null};
}

(async()=>{
    const server=http.createServer((req,res)=>{
        const u=new URL(req.url,'http://127.0.0.1');
        const file=path.resolve(root,'.'+decodeURIComponent(u.pathname==='/'?'/start.html':u.pathname));
        if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
        fs.readFile(file,(error,data)=>{
            if(error){res.writeHead(404);return res.end();}
            res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
            res.end(data);
        });
    });
    await new Promise(resolve=>server.listen(8769,'127.0.0.1',resolve));
    let browser;
    try {
        browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
        const context=await browser.newContext({...devices['iPhone 13'],locale:'de-DE',serviceWorkers:'block',deviceScaleFactor:1});
        const page=await context.newPage();
        const errors=[];
        page.on('pageerror',error=>{errors.push(error.message);console.error(error);});
        page.on('dialog',dialog=>dialog.dismiss());
        const url='http://127.0.0.1:8769';
        const start=Date.now();
        await page.goto(url+'/start.html');
        await page.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:120000});
        const packs=await page.evaluate(()=>[packSync.result.loaded,packSync.result.missing.length,Object.keys(GameState.leagues).length]);
        assert.deepEqual(packs,[20,0,37]);
        report.packLoadMs=Date.now()-start;
        await page.locator('#btn-new-game').click();
        await page.locator('#input-manager-name').fill('Manager Schmidt');
        await page.locator('#btn-step1-next').click();
        await page.locator('#btn-world-next').click();
        await page.locator('.country-select-btn[data-country="DE"]').click();
        await page.locator('.club-pick-btn[data-club="fcb"]').click();
        await page.waitForURL('**/index.html',{timeout:120000});
        await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:120000});
        assert.equal(await page.evaluate(()=>GAME_VERSION),'1.54.0');
        const snapshot=()=>page.evaluate(()=>({club:GameState.activeClubId,season:GameState.meta.season,
            players:GameState.players.length,budget:GameState.clubs[GameState.activeClubId].budget,
            academy:GameState.youthAcademy.players.map(p=>p.id),ledger:auditFinanceLedger().diff}));
        assert.ok(await page.evaluate(()=>saveGameNow()));
        const before=await snapshot();
        root=path.resolve('source');
        const load=Date.now();
        await page.reload();
        await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:120000});
        report.reloadMs=Date.now()-load;
        assert.deepEqual(await snapshot(),before);
        assert.equal(await page.evaluate(()=>GAME_VERSION),'1.55.0');
        assert.equal(await page.evaluate(()=>ASSET_VERSION),'58.0');
        assert.equal(await page.locator('html').getAttribute('data-theme'),'win31');

        const nav=()=>page.locator('.bmh-nav [data-view]').evaluateAll(nodes=>nodes.map(el=>el.dataset.view));
        const dock = id => page.locator(`.bmh-nav [data-view="${id}"]`).click();
        const office = id => page.locator(`[data-office-view="${id}"]`).click();
        const current=()=>page.locator('#app-container').getAttribute('data-view');
        const menu = id => page.locator(`[data-mview="${id}"]`).click();
        assert.deepEqual(await nav(),['menu','office','squad','tactics','calendar']);
        await dock('menu');
        assert.equal(await page.locator('[data-mview]').count(),16);
        assert.equal(await page.locator('.retro-more,[data-mview="statistics"],[data-mview="chronicle"]').count(),0);
        const squadTabs={market:'market',scout:'scout',youth:'youth'};
        for(const view of ['squad','tactics','training','market','scout','youth','office','finance','contracts','sponsors','stadium','trainer','league','cups','intl','calendar']){
            await menu(view);
            assert.equal(await current(),squadTabs[view]?'squad':view,view);
            if(squadTabs[view]) assert.equal(await page.evaluate(()=>UI.squadSubTab),view);
            await dock('menu');
        }
        const moduleTabs={training:'data-ttab',contracts:'data-ctab',league:'data-lsub',cups:'data-cupsub',
            intl:'data-itab',calendar:'data-calsub',trainer:'data-trtab'};
        for(const [view,attr] of Object.entries(moduleTabs)){
            await menu(view);
            const buttons=page.locator(`[${attr}]`);
            const values=await buttons.evaluateAll((elements,attr)=>elements.map(el=>el.getAttribute(attr)),attr);
            for(const value of values){
                await page.locator(`[${attr}="${value}"]`).click();
                assert.ok(await page.locator(`[${attr}="${value}"].active`).count(),view+'/'+value);
            }
            await dock('menu');
        }
        report.checks.push('Alle 16 Menüpunkte und direkte Kader-Unterbereiche');
        await dock('office');
        assert.equal(await page.locator('.office-kpis button').count(),6);
        for(const id of ['inbox','statistics','chronicle','office']){
            await office(id);
            assert.equal(await current(),id);
            assert.equal(await page.locator('#office-tabs button:visible').count(),4);
        }
        await office('inbox');
        const first=page.locator('.inbox-head').first();
        assert.ok(await first.count());
        await first.click();
        assert.ok(await page.locator('.inbox-item.open .inbox-text').count());
        await page.locator('[data-ifilter="all"]').click();
        await office('statistics');
        for(const tab of ['alltime','seasons','clubs','compare','career','intl']) {
            await page.locator(`[data-stat-tab="${tab}"]`).click();
            assert.equal(await page.locator(`[data-stat-tab="${tab}"]`).getAttribute('aria-pressed'),'true');
        }
        await page.evaluate(()=>{
            const buyer=Object.values(GameState.clubs).find(c=>c.id!==GameState.activeClubId&&c.budget>5000000);
            const p=getClubPlayers().find(p=>p.pos!=='TW');
            GameState.transferOffers.push({id:'navigation-offer',playerId:p.id,clubId:buyer.id,fee:1000000,maxFee:1200000,
                status:'open',createdTick:GameState.meta.tick,expiresTick:GameState.meta.tick+5});
            addInbox('💰','Angebot im Oberflächentest','Angebot für '+p.name,'transfer',null,{type:'transferOffer',offerId:'navigation-offer'});
            checkNewspaperTransfer({name:p.name,age:p.age,pos:p.pos,rating:p.rating,from:GameState.clubs[p.clubId].name,
                fromId:p.clubId,to:buyer.name,toId:buyer.id,fee:30000000});
        });
        await office('inbox');
        await page.getByText('Angebot im Oberflächentest',{exact:true}).click();
        await page.locator('.btn-offer-negotiate[data-oid="navigation-offer"]').click();
        await page.locator('.negotiation-box').waitFor();
        assert.equal(await current(),'inbox');
        await office('office');
        await page.locator('#btn-office-newspaper').click();
        assert.equal(await current(),'inbox');
        await page.locator('.inbox-item.open .newspaper').waitFor();
        report.checks.push('Büro-Reiter, Nachrichtenfilter und alle Statistikbereiche');
        await dock('menu');
        const scroll=await page.locator('#main-viewport').evaluate(el=>{el.scrollTop=370;return el.scrollTop;});
        await menu('calendar');
        await page.locator('#btn-navigation-back').click();
        assert.equal(await current(),'menu');
        // Clicking an off-screen tile scrolls it into view. Test restore with a dock action.
        const exactScroll=await page.locator('#main-viewport').evaluate(el=>{el.scrollTop=245;return el.scrollTop;});
        await dock('tactics');
        await page.locator('#btn-navigation-back').click();
        assert.equal(await page.locator('#main-viewport').evaluate(el=>el.scrollTop),exactScroll);
        assert.ok(scroll>0&&exactScroll>0);
        await page.locator('#header-date-box').click();
        assert.equal(await current(),'calendar');
        await page.locator('#header-budget-box').click();
        assert.equal(await current(),'finance');
        await page.locator('#btn-header-settings').click();
        await page.locator('[data-shortcut-position="0"]').selectOption('market');
        assert.deepEqual(await nav(),['menu','office','market','tactics','calendar']);
        await dock('market');
        assert.equal(await page.evaluate(()=>UI.squadSubTab),'market');
        await page.locator('[data-subtab="deals"]').click();
        await dock('menu');
        await menu('market');
        assert.equal(await page.evaluate(()=>UI.squadSubTab),'market');
        await page.locator('[data-subtab="deals"]').click();
        await page.reload();
        await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:120000});
        assert.deepEqual(await nav(),['menu','office','market','tactics','calendar']);
        assert.equal(await page.evaluate(()=>UI.squadSubTab),'deals');
        await page.locator('#btn-header-settings').click();
        await page.locator('#btn-shortcuts-reset').click();
        assert.deepEqual(await nav(),['menu','office','squad','tactics','calendar']);
        report.checks.push('Zurück, Scrollposition, Kopfverlinkungen, Schnellzugriffe und Reiter nach erneutem Laden');

        const checkGeometry=async view=>{
            const measured=await page.evaluate(geometry,view);
            report.measurements.push(measured);
            assert.deepEqual(measured.hits,[],JSON.stringify(measured));
            assert.ok(measured.panelOverflow<=1,JSON.stringify(measured));
            assert.ok(measured.rootOverflow<=1&&measured.dockGap>=-1,JSON.stringify(measured));
            assert.ok(measured.gridRows.every(row=>new Set(row).size===1),JSON.stringify(measured));
        };
        const screens=['menu','office','inbox','statistics','squad','profile','tactics','market','finance','admin'];
        const sizes=[[320,780],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1440,1000],[844,390]];
        const navigate=async view=>{
            await page.evaluate(id=>{
                if(id==='statistics') {
                    UI.statisticsStartTab='alltime';
                    if(UI.statisticsFilters) UI.statisticsFilters.tab='alltime';
                }
                switchToView(id==='market'||id==='profile'?'squad':id,
                    (id==='market'||id==='profile'||id==='squad')?{subTab:id==='market'?'market':'roster'}:{});
            },view);
            if(view==='profile') {
                await page.locator('.roster-row[data-pid]').first().click();
                await page.locator('.player-card').waitFor();
            }
        };
        for(const theme of ['win31','modern-dark']){
            await navigate('admin');
            await page.locator(`[data-theme-option="${theme}"]`).click();
            await page.reload();
            await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId,null,{timeout:120000});
            assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
            for(const [width,height] of sizes){
                await page.setViewportSize({width,height});
                for(const view of screens){
                    await navigate(view);
                    await checkGeometry(`${theme}/${view}`);
                    if(width===390||((width===320||width===768||width===1440)&&['menu','office'].includes(view))){
                        const file=`${theme}-${width}-${view}.png`;
                        await page.screenshot({path:path.join(screenshots,file),animations:'disabled'});
                        report.screenshots.push(file);
                    }
                }
            }
            await page.setViewportSize({width:320,height:780});
            const stress=await page.evaluate(()=>{
                const club=GameState.clubs[GameState.activeClubId];
                const original={name:club.name,budget:club.budget};
                club.name='Spielvereinigung Fußballgemeinschaft Oberammergau';
                club.budget=9988776600;
                document.documentElement.style.fontSize='23px';
                renderHeader();
                return original;
            });
            await navigate('menu');
            await checkGeometry(`${theme}/vergrößerte-schrift`);
            await page.evaluate(original=>{
                Object.assign(GameState.clubs[GameState.activeClubId],original);
                document.documentElement.style.removeProperty('font-size');
                renderHeader();
            },stress);
            await page.setViewportSize({width:390,height:844});
            const landing=await context.newPage();
            await landing.goto(url+'/start.html');
            await landing.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:120000});
            assert.equal(await landing.locator('html').getAttribute('data-theme'),theme);
            report.measurements.push(await landing.evaluate(geometry,`${theme}/start`));
            const layout=await landing.evaluate(()=>({font:getComputedStyle(document.querySelector('h1')).fontFamily,container:document.querySelector('#app-container').scrollWidth}));
            if(theme==='modern-dark') assert.ok(!/Courier/.test(layout.font),layout.font);
            assert.ok(layout.container<=391);
            const file=`${theme}-390-start.png`;
            await landing.screenshot({path:path.join(screenshots,file),animations:'disabled'});
            report.screenshots.push(file);
            await landing.close();
        }
        const startLive=await page.evaluate(()=>{
            Math.random=seededRng(154106);
            GameState.meta.phase='season';GameState.meta.matchday=1;
            autoPickBestLineup(false);ensureAllSchedulesInitialized();
            startLiveSession({mode:'league'});stopLiveTickerTimer();
            const st=liveMatchState;
            if(st.phase==='PREMATCH'){startMatchFromPrematch();stopLiveTickerTimer();}
            st.autoPause=false;st.activeSubTab='ticker';
            for(let i=0;i<20;i++){st.isPaused=false;st.inAppAlert=null;tickLiveMatchday(true);stopLiveTickerTimer();}
            st.isPaused=true;renderView('liveticker');renderHeader();
            return [st.minute,st.tickerLog.length];
        });
        assert.ok(startLive[0]>=18&&startLive[1]>0);
        for(const theme of ['win31','modern-dark']){
            await page.evaluate(theme=>selectTheme(theme),theme);
            for(const width of [320,390,768,1024]){
                await page.setViewportSize({width,height:844});
                const live=await page.evaluate(()=>({pitch:document.querySelectorAll('#live-pressure-slot svg,.mini-pitch').length,
                    pressure:Boolean(document.querySelector('#live-pressure-slot .mom-bar')),score:document.querySelector('.live-score-digits')?.textContent,
                    feed:document.querySelector('.ticker-feed-box')?.getBoundingClientRect().top,
                    locked:[...document.querySelectorAll('.nav-btn,#btn-navigation-back,#header-budget-box')].every(b=>b.disabled)}));
                assert.equal(live.pitch,0);assert.ok(live.pressure&&live.feed<660&&live.locked&&live.score);
                await checkGeometry(`${theme}/liveticker`);
                if(width===390||width===1024){
                    const file=`${theme}-${width}-liveticker.png`;
                    await page.screenshot({path:path.join(screenshots,file),animations:'disabled'});
                    report.screenshots.push(file);
                }
            }
        }
        assert.deepEqual(errors,[]);
        report.checks.push('Liveticker im laufenden Spiel mit Druckbalken, Spielstand und Navigationssperren');
        report.passed=true;
        console.log(JSON.stringify({passed:true,measurements:report.measurements.length,screenshots:report.screenshots.length}));
    } finally {
        fs.writeFileSync(path.join(output,'interface-154.json'),JSON.stringify(report,null,2));
        if(browser) await browser.close();
        await new Promise(resolve=>server.close(resolve));
    }
})().catch(error=>{console.error(error);process.exitCode=1;});
