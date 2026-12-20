const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, webkit, devices } = require('playwright');
const which = process.env.FCM_BROWSER || 'chromium';
const base = process.env.FCM_URL || 'http://127.0.0.1:3000/test-v2303';
const target = 'reports/v2.3.3';
const fixture = process.env.FCM_FIXTURES || 'fixtures-neutral';

(async () => {
    const engine = which==='webkit' ? webkit : chromium;
    const browser = await engine.launch(engine===chromium ? {executablePath:process.env.CHROMIUM_PATH} : {});
    const checks = [];
    try {
        const page = await browser.newPage({...devices['iPhone 13'],acceptDownloads:true});
        const errors = [];
        page.on('pageerror',error=>errors.push(error.message));
        page.on('dialog',dialog=>dialog.accept());
        await page.goto(base+'/start.html');
        await page.locator('#btn-new-game').click();
        await page.locator('[data-career-db="fictional"]').click();
        await page.locator('#input-manager-name').fill('Layout und Grafik');
        await page.locator('#btn-step1-next').click();
        await page.locator('#btn-world-next').click();
        await page.locator('.country-select-btn[data-country="DE"]').click();
        await page.locator('.club-pick-btn[data-club="fiction-bl1-1"]').click();
        await page.waitForFunction(()=>window.FCM_APP_LOADED&&GameState.activeClubId&&!!document.querySelector('.ng-club-card'));
        assert.equal(await page.evaluate(()=>FCM_IDB_NAME),'fcm27-test-2303');
        await page.evaluate(()=>{autoPickBestLineup(false);openNavigationItem('tactics');});
        const lineup=()=>page.evaluate(()=>GameState.tactics.lineup.slice());
        const initial=await lineup();
        await page.locator('.ng-pitch .pitch-node[data-index="1"]').tap();
        await page.locator('.ng-pitch .pitch-node[data-index="2"]').tap();
        const swapped=await lineup();
        assert.equal(swapped[1],initial[2]);
        assert.equal(swapped[2],initial[1]);
        await page.locator('.ng-pitch .pitch-node[data-index="1"]').dragTo(page.locator('.ng-pitch .pitch-node[data-index="2"]'));
        assert.deepEqual(await lineup(),initial);
        assert.equal(await page.locator('.match-bench-grid [data-zone="bench"]').count(),10);
        assert.equal(await page.locator('[data-layout-section="lineup"] .ng-pitch').count(),1);
        assert.equal(await page.locator('[data-layout-section="lineup"] [data-zone="stands"]').count()>0,true);
        await page.locator('[data-layout-command="edit"]').click();
        await page.locator('[data-layout-section="lineup"] [data-layout-command="down"]').click();
        await page.locator('[data-layout-command="save"]').click();
        await page.evaluate(()=>{openNavigationItem('today');openNavigationItem('tactics');});
        assert.equal(await page.locator('[data-layout-region="tactics"] > [data-layout-section]').first().getAttribute('data-layout-section'),'formation');
        assert.equal(await page.locator('[data-layout-section="lineup"] .ng-pitch').count(),1);
        await page.locator('[data-layout-command="edit"]').click();
        await page.locator('[data-layout-command="reset"]').click();
        await page.locator('[data-layout-command="save"]').click();
        const textFit = await page.evaluate(()=>{
            const player = getClubPlayers().find(p=>p.id===GameState.tactics.lineup[1]);
            const old = player.name;
            player.name = 'Maximilian Alexander Lohmann-Silberberg';
            renderView('tactics');
            const node = document.querySelector('.ng-pitch [data-index="1"] .pitch-node-name');
            const result = Math.max(0,node.scrollWidth-node.clientWidth);
            player.name = old;
            renderView('tactics');
            return result;
        });
        assert.ok(textFit<=1);
        const kits = await page.evaluate(()=>{
            const club = GameState.clubs[GameState.activeClubId], squad = getClubPlayers();
            squad[0].shirtNumber=92;
            const registered=squadShirtNumbers(squad);
            return {
                number:registered.get(squad[0].id),unique:new Set(registered.values()).size,
                squad:squad.length,home:kitPalette(club).primary, keeper:kitPalette(club,{goalkeeper:true}).primary
            };
        });
        assert.equal(kits.number,92);
        assert.equal(kits.unique,kits.squad);
        assert.notEqual(kits.home,kits.keeper);
        checks.push('Touch- und Mauswechsel, 10 Bankplätze, Aufstellungsblock, Trikotnummern und Torwartfarbe');
        await page.evaluate(()=>openNavigationItem('squad'));
        await page.locator('#fresh-roster-group').selectOption('IV');
        assert.equal(await page.locator('.roster-row:not([hidden]):not([data-fresh-position="IV"])').count(),0);
        await page.locator('#fresh-roster-group').selectOption('ALL');
        await page.locator('#fresh-roster-query').fill('Unauffindbarer Spieler');
        assert.equal(await page.locator('.roster-row:not([hidden])').count(),0);
        await page.locator('#fresh-roster-query').fill('');
        await page.locator('.roster-row').first().click();
        assert.equal(await page.locator('.player-card').count()>0,true);
        checks.push('Positions- und Namensfilter, Spielerprofil');
        await page.evaluate(()=>openNavigationItem('settings'));
        await page.locator('[data-package-import="graphics"]').setInputFiles(fixture+'/neutral-graphics.zip');
        await page.locator('[data-package-export="graphics"]').waitFor();
        const packageChecks = await page.evaluate(async () => {
            const old = PackageStore.get('graphics');
            const preserved = Object.keys(old.data.clubs)[0];
            const active = GameState.activeClubId;
            const other = 'fiction-bl1-2';
            const image = old.files[old.data.clubs[preserved]].bytes;
            const stadium = 'graphics/stadiums/shared.png';
            const manifest = {schemaVersion:1,packageType:'graphics',packageId:'test-stadium',name:'Neutrales Stadion',version:'1',
                compatibleGameVersions:['2.2.x'],entryPoint:'graphicsmap.json'};
            const build = (map,bytes) => PackageZip.createStored({
                'manifest.json':JSON.stringify(manifest),'graphicsmap.json':JSON.stringify(map),[stadium]:bytes
            });
            const map = {stadiums:{[active]:stadium,[other]:stadium},
                clubColors:{[active]:{primary:'#C71932',secondary:'#FFFFFF',goalkeeper:'#F9CA48'}},
                sources:{[stadium]:{author:'Testfixture',license:'Test'}}};
            await PackageStore.install(build(map,image),'graphics');
            const installed = PackageStore.get('graphics');
            const a = PackageStore.image('stadiums',active), b = PackageStore.image('stadiums',other);
            const exportRoundtrip = await PackageStore.inspect(new File([installed.archive],'export.zip'),'graphics');
            const invalid = Uint8Array.from(image.slice(0,24));
            const problems = [];
            for (const [invalidMap,bytes] of [[map,invalid],[{...map,clubColors:{[active]:{primary:'red'}}},image]]) {
                try { await PackageStore.install(build(invalidMap,bytes),'graphics'); }
                catch (error) { problems.push(error.message); }
            }
            return {shared:a===b && a.startsWith('blob:'), retained:Boolean(exportRoundtrip.data.clubs[preserved]),
                actualKit:kitPalette(GameState.clubs[active]).primary, invalid:problems.length,
                unchanged:PackageStore.get('graphics')===installed};
        });
        assert.deepEqual(packageChecks,{shared:true,retained:true,actualKit:'#C71932',invalid:2,unchanged:true});
        for (const format of ['jpg','webp']) {
            const media = Array.from(await fs.readFile(require('node:path').join(__dirname,'neutral-stadium','test.'+format)));
            const decoded = await page.evaluate(async ({format,media})=>{
                const path='graphics/stadiums/neutral.'+format;
                const archive=PackageZip.createStored({
                    'manifest.json':JSON.stringify({schemaVersion:1,packageType:'graphics',packageId:'test-codec',name:'Test',version:'1',
                        compatibleGameVersions:['2.2.x'],entryPoint:'graphicsmap.json'}),
                    'graphicsmap.json':JSON.stringify({stadiums:{'fiction-bl1-1':path}}),
                    [path]:Uint8Array.from(media)
                });
                return (await PackageStore.inspect(archive,'graphics')).count;
            },{format,media});
            assert.equal(decoded,1,format);
        }
        await page.evaluate(()=>openNavigationItem('stadium'));
        const img = page.locator('.ng-stadium img');
        await img.evaluate(image=>image.decode());
        assert.match(await img.getAttribute('src'),/^blob:/);
        await page.evaluate(()=>openNavigationItem('today'));
        await assert.doesNotReject(()=>page.locator('.ng-stadium img').evaluate(image=>image.decode()));
        await page.locator('.ng-stadium img').evaluate(image=>image.src='blob:'+location.origin+'/missing');
        await page.waitForFunction(()=>document.querySelector('.ng-stadium img').src.endsWith('stadium-neutral.svg'));
        checks.push('Altpaket, gemeinsames Stadionbild, Offline-fähige lokale Ressource, Export, Wappenerhalt, defekte Bilder und Farben');
        await page.evaluate(()=>openNavigationItem('settings'));
        await page.locator('#fcm-layout-density').selectOption('compact');
        await page.locator('#fresh-color-mode').selectOption('dark');
        let downloads = 0;
        page.on('download',()=>downloads++);
        const pending = page.waitForEvent('download');
        await page.locator('#btn-admin-backup').click();
        const downloaded = await pending;
        assert.match(downloaded.suggestedFilename(),/^FCM27_Backup_.*\.json$/);
        const payload = await fs.readFile(await downloaded.path(),'utf8');
        assert.equal(JSON.parse(payload).version,'2.3.3');
        const restored=await page.evaluate(async backup=>{
            const active = getActiveSlotId();
            const copy = await importSlotBackup(backup);
            return {copied:Boolean(copy && storeGet(slotKey(copy))===JSON.parse(backup).save),
                active:getActiveSlotId()===active};
        },payload);
        assert.equal(downloads,1);
        assert.deepEqual(restored,{copied:true,active:true});
        checks.push('Kompakt und Dunkel, genau ein JSON-Download, Wiederherstellung in separaten Spielstand');
        await page.evaluate(()=>{
            setSetting('preTalk',false);setSetting('sound',false);
            GameState.meta.phase='season';ensureAllSchedulesInitialized();
            const opp=Object.values(GameState.clubs).find(c=>c.id!==GameState.activeClubId&&c.leagueId==='bl1');
            startLiveSession({mode:'friendly',booking:{venue:'home',oppClubId:opp.id},date:getCurrentGameDate(),breakKey:'pre',week:1});
            stopLiveTickerTimer();
            liveMatchState.autoPause=false;
            for(let attempt=0;attempt<8&&liveMatchState.phase==='FIRST_HALF';attempt++) skipLiveToNextBreak();
        });
        const second=page.locator('#btn-start-second-half');
        assert.equal(await second.count(),1);
        assert.equal(await second.isDisabled(),true);
        await page.locator('[data-talk="none"]').click();
        assert.equal(await second.isEnabled(),true);
        await second.click();
        await page.evaluate(()=>stopLiveTickerTimer());
        assert.equal(await page.evaluate(()=>liveMatchState.phase),'SECOND_HALF');
        await page.locator('[data-livetab="lineups"]').click();
        assert.equal(await page.locator('.ng-live-lineups section').count(),2);
        await page.locator('[data-livetab="stats"]').click();
        assert.equal(await page.locator('.classic-match-stats').count(),1);
        assert.doesNotMatch(await page.locator('#main-viewport').innerText(),/Expected Goals|\bxG\b/);
        checks.push('Tatsächliche Halbzeit, Auswahl ohne Sound, genau ein Anpfiff, Aufstellungen und klassische Statistik');
        assert.deepEqual(errors,[]);
        await fs.writeFile(`${target}/redesign-${which}.json`,JSON.stringify({browser:which,checks},null,2)+'\n');
        console.log(which,checks.length,'geprüfte Funktionsgruppen');
    } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
